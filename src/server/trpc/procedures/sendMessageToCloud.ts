import { z } from "zod";
import { TRPCError } from "@trpc/server";

import { db } from "~/server/db";
import { getEnvironmentalContext } from "~/server/planta-ai/climate";
import { buildPlantAiResponse } from "~/server/planta-ai/engine";
import { baseProcedure } from "~/server/trpc/main";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const sendMessageToCloud = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
      plantId: z.number(),
      messageText: z.string().min(1),
      imageKeys: z.array(z.string()).optional(),
    }),
  )
  .mutation(async ({ input }) => {
    const userId = verifyAuthToken(input.authToken);

    const plant = await db.plant.findUnique({
      where: { id: input.plantId },
      include: {
        user: true,
      },
    });

    if (!plant) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Planta no encontrada",
      });
    }

    if (!plant.userId || plant.userId !== userId) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "No tienes permiso para enviar mensajes a esta planta",
      });
    }

    const recentMessages = await db.plantMessage.findMany({
      where: { plantId: input.plantId },
      orderBy: { createdAt: "desc" },
      take: 12,
    });

    const userMessage = await db.plantMessage.create({
      data: {
        plantId: input.plantId,
        role: "user",
        text: input.messageText,
        imageKeys: input.imageKeys ? JSON.stringify(input.imageKeys) : null,
      },
    });

    const environmentalContext = await getEnvironmentalContext({
      userId,
      plantId: plant.id,
      latitude: plant.specificLocationLat ?? plant.user?.locationLatitude,
      longitude: plant.specificLocationLon ?? plant.user?.locationLongitude,
      city: plant.user?.locationCity,
      country: plant.user?.locationCountry,
    });

    const structuredResponse = buildPlantAiResponse({
      mode: "chat",
      userMessage: input.messageText,
      plant,
      history: recentMessages.reverse(),
      environmentalContext,
      imageKeys: input.imageKeys,
    });

    const assistantMessage = await db.plantMessage.create({
      data: {
        plantId: input.plantId,
        role: "assistant",
        text: structuredResponse.fullTextResponse,
        structuredData: JSON.stringify(structuredResponse),
      },
    });

    if (input.imageKeys?.length) {
      await Promise.all(
        input.imageKeys.map((imageKey) =>
          db.imageAnalysisResult.create({
            data: {
              plantId: input.plantId,
              imageKey,
              status: "pending",
              provider: "planta-ai",
              confidenceScore: structuredResponse.imageAnalysis.confidence,
              visibleSymptoms: JSON.stringify(structuredResponse.imageAnalysis.visibleSymptoms),
              notes: structuredResponse.imageAnalysis.notes,
            },
          }),
        ),
      );
    }

    await db.plant.update({
      where: { id: input.plantId },
      data: {
        currentHealthStatus: structuredResponse.healthAssessment.overallHealth,
        lastCheckupDate: new Date(),
        lastTempReadingC: environmentalContext.temperatureC ?? plant.lastTempReadingC,
        lastTempReadingAt: environmentalContext.temperatureC ? new Date() : plant.lastTempReadingAt,
        tempReadingSource:
          environmentalContext.source === "weather_api" ? "weather_api" : plant.tempReadingSource,
        lastHumidityPercent: environmentalContext.humidityPercent ?? plant.lastHumidityPercent,
        lastHumidityAt: environmentalContext.humidityPercent ? new Date() : plant.lastHumidityAt,
      },
    });

    await db.inferenceLog.create({
      data: {
        plantId: input.plantId,
        userMessageId: userMessage.id,
        assistantMessageId: assistantMessage.id,
        engineVersion: structuredResponse.engineVersion,
        primaryHypothesis: structuredResponse.mainDiagnosis.problem,
        confidenceScore: structuredResponse.confidenceScore,
        evidenceJson: JSON.stringify(structuredResponse.evidence),
        limitationsJson: JSON.stringify(structuredResponse.limitations),
        sourceReferencesJson: JSON.stringify(structuredResponse.sourceReferences),
        outputJson: JSON.stringify(structuredResponse),
      },
    });

    if (structuredResponse.followUpSchedule) {
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + structuredResponse.followUpSchedule.daysUntilFollowUp);

      await db.followUp.create({
        data: {
          plantId: input.plantId,
          dueDate,
          goal: structuredResponse.followUpSchedule.goal,
          status: "pending",
        },
      });
    }

    return {
      message: assistantMessage,
      structuredResponse,
    };
  });
