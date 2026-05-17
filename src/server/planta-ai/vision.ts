import { z } from "zod";

import { env } from "~/server/env";
import { minioClient } from "~/server/minio";
import type { VisualAnalysisResult } from "~/server/planta-ai/types";

const visualSpeciesCandidateSchema = z.object({
  common_name: z.string(),
  scientific_name: z.string(),
  confidence: z.number(),
});

const visualSymptomSchema = z.object({
  slug: z.string(),
  label: z.string(),
  confidence: z.number(),
  evidence: z.array(z.string()),
});

const visualAnalysisSchema = z.object({
  provider: z.string(),
  status: z.enum(["completed", "not_available", "failed"]),
  probable_group: z.string(),
  species_candidates: z.array(visualSpeciesCandidateSchema),
  visible_symptoms: z.array(visualSymptomSchema),
  overall_state: z.object({
    label: z.enum(["saludable", "bajo estrés", "signos visibles de problema", "no concluyente"]),
    confidence: z.number(),
    summary: z.string(),
  }),
  confidence_score: z.number(),
  quality_score: z.number(),
  evidence: z.array(z.string()),
  limitations: z.array(z.string()),
  needs_confirmation: z.boolean(),
  request_more_photos: z.boolean(),
  photo_requests: z.array(z.string()),
  metrics: z.record(z.number()),
});

type AnalyzePlantImageInput = {
  imageKey: string;
  speciesHint?: string | null;
  plantNameHint?: string | null;
  userDescription?: string | null;
};

export async function analyzePlantImage(
  input: AnalyzePlantImageInput,
): Promise<VisualAnalysisResult> {
  const imageStream = await minioClient.getObject("plant-images", input.imageKey);
  const chunks: Buffer[] = [];
  for await (const chunk of imageStream) {
    chunks.push(Buffer.from(chunk));
  }
  const imageBuffer = Buffer.concat(chunks);

  const extension = input.imageKey.split(".").pop()?.toLowerCase();
  const mimeType =
    extension === "png"
      ? "image/png"
      : extension === "webp"
        ? "image/webp"
        : "image/jpeg";

  const formData = new FormData();
  formData.append("file", new Blob([imageBuffer], { type: mimeType }), input.imageKey);
  if (input.speciesHint) {
    formData.append("species_hint", input.speciesHint);
  }
  if (input.plantNameHint) {
    formData.append("plant_name_hint", input.plantNameHint);
  }
  if (input.userDescription) {
    formData.append("user_description", input.userDescription);
  }

  const response = await fetch(`${env.PLANTA_VISION_URL}/analyze`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Vision service failed with status ${response.status}`);
  }

  const payload = await response.json();
  return visualAnalysisSchema.parse(payload);
}
