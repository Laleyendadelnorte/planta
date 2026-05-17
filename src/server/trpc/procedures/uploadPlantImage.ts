import { randomUUID } from "node:crypto";
import { z } from "zod";
import { minioClient } from "~/server/minio";
import { baseProcedure } from "~/server/trpc/main";

const maxImageSizeBytes = 8 * 1024 * 1024;

export const uploadPlantImage = baseProcedure
  .input(
    z.object({
      authToken: z.string().optional(),
      filename: z.string().min(1),
      contentType: z.string().min(1),
      fileBase64: z.string().min(1),
    })
  )
  .mutation(async ({ input }) => {
    const bucketName = "plant-images";
    const sanitizedFilename = input.filename.replace(/[^a-zA-Z0-9._-]/g, "-");
    const objectKey = `${Date.now()}-${randomUUID()}-${sanitizedFilename}`;
    const buffer = Buffer.from(input.fileBase64, "base64");

    if (buffer.byteLength > maxImageSizeBytes) {
      throw new Error("La imagen supera el tamaño máximo permitido de 8MB.");
    }

    await minioClient.putObject(bucketName, objectKey, buffer, buffer.byteLength, {
      "Content-Type": input.contentType,
    });

    return {
      key: objectKey,
      sizeBytes: buffer.byteLength,
    };
  });
