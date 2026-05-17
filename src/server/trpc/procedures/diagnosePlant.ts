import { z } from "zod";

import { db } from "~/server/db";
import { buildPlantAiResponse } from "~/server/planta-ai/engine";
import { baseProcedure } from "~/server/trpc/main";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const diagnosePlant = baseProcedure
  .input(
    z.object({
      authToken: z.string().optional(),
      imageKey: z.string(),
      userDescription: z.string(),
      potSize: z.string().optional(),
      substrate: z.string().optional(),
      location: z.string().optional(),
      climate: z.string().optional(),
    }),
  )
  .mutation(async ({ input }) => {
    let userId: number | undefined;
    if (input.authToken && input.authToken.length > 0) {
      try {
        userId = verifyAuthToken(input.authToken);
      } catch (error) {
        console.warn("Invalid auth token provided for diagnosis, proceeding anonymously");
      }
    }

    const user = userId
      ? await db.user.findUnique({
          where: { id: userId },
        })
      : null;

    const structuredResponse = buildPlantAiResponse({
      mode: "diagnosis",
      userMessage: input.userDescription,
      environmentalContext: {
        source: user?.avgTemperatureC || user?.avgHumidityPercent ? "user_cache" : "none",
        summary:
          user?.locationCity || user?.locationCountry
            ? `Ubicación guardada: ${[user.locationCity, user.locationCountry].filter(Boolean).join(", ")}`
            : "Sin clima confirmado en tiempo real.",
        temperatureC: user?.avgTemperatureC ?? undefined,
        humidityPercent: user?.avgHumidityPercent ?? undefined,
        locationLabel: [user?.locationCity, user?.locationCountry].filter(Boolean).join(", ") || undefined,
      },
      imageKeys: [input.imageKey],
      anonymousContext: {
        potSize: input.potSize,
        substrate: input.substrate,
        location: input.location,
        climate: input.climate,
      },
    });

    const diagnosisData: Record<string, unknown> = {
      imageKey: input.imageKey,
      userDescription: input.userDescription,
      potSize: input.potSize,
      substrate: input.substrate,
      location: input.location,
      climate: input.climate,
      plantIdentification: JSON.stringify(structuredResponse.plantIdentification),
      mainDiagnosis: JSON.stringify(structuredResponse.mainDiagnosis),
      alternatives: JSON.stringify(structuredResponse.alternatives),
      severity: structuredResponse.severity,
      isContagious: structuredResponse.isContagious,
      actionToday: JSON.stringify(structuredResponse.actionToday),
      actionWeek: JSON.stringify(structuredResponse.actionWeek),
      actionMonth: JSON.stringify(structuredResponse.actionMonth),
      wateringRecommendation: JSON.stringify(structuredResponse.wateringRecommendation),
      lightRecommendation: JSON.stringify(structuredResponse.lightRecommendation),
      ongoingCare: JSON.stringify(structuredResponse.ongoingCare),
      toxicityWarning: structuredResponse.toxicityWarning,
      organicTreatment: structuredResponse.organicTreatment,
      chemicalTreatment: structuredResponse.chemicalTreatment,
      preventionTips: JSON.stringify(structuredResponse.preventionTips),
      followUpQuestions: JSON.stringify(structuredResponse.followUpQuestions),
      fullResponse: structuredResponse.fullTextResponse,
      potMeasurements: structuredResponse.potMeasurements
        ? JSON.stringify(structuredResponse.potMeasurements)
        : null,
      canopyMeasurements: structuredResponse.canopyMeasurements
        ? JSON.stringify(structuredResponse.canopyMeasurements)
        : null,
      healthAssessment: JSON.stringify(structuredResponse.healthAssessment),
      needsMoreInfo: JSON.stringify(structuredResponse.needsMoreInfo),
    };

    if (userId) {
      diagnosisData.userId = userId;
    }

    const diagnosis = await db.plantDiagnosis.create({
      data: diagnosisData,
    });

    await db.imageAnalysisResult.create({
      data: {
        diagnosisId: diagnosis.id,
        imageKey: input.imageKey,
        status: "pending",
        provider: "planta-ai",
        confidenceScore: structuredResponse.imageAnalysis.confidence,
        speciesCandidates: JSON.stringify(structuredResponse.plantIdentification.alternativeSpecies),
        visibleSymptoms: JSON.stringify(structuredResponse.imageAnalysis.visibleSymptoms),
        notes: structuredResponse.imageAnalysis.notes,
      },
    });

    return {
      diagnosisId: diagnosis.id,
      result: structuredResponse,
    };
  });
