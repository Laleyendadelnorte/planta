import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const getDiagnosisById = baseProcedure
  .input(
    z.object({
      authToken: z.string().optional(),
      diagnosisId: z.number(),
    })
  )
  .query(async ({ input }) => {
    const diagnosis = await db.plantDiagnosis.findUnique({
      where: {
        id: input.diagnosisId,
      },
    });
    
    if (!diagnosis) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Diagnosis not found",
      });
    }
    
    // If diagnosis has a userId, verify ownership
    if (diagnosis.userId) {
      // If no auth token provided, deny access
      if (!input.authToken || input.authToken.length === 0) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Debes iniciar sesión para ver este diagnóstico",
        });
      }
      
      // Verify auth token
      let userId: number;
      try {
        userId = verifyAuthToken(input.authToken);
      } catch (error) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Token de autenticación inválido",
        });
      }
      
      // Verify ownership
      if (diagnosis.userId !== userId) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "No tienes permiso para ver este diagnóstico",
        });
      }
    }
    // If diagnosis has no userId, it's anonymous and anyone can view it
    
    return {
      id: diagnosis.id,
      createdAt: diagnosis.createdAt,
      imageKey: diagnosis.imageKey,
      userDescription: diagnosis.userDescription,
      potSize: diagnosis.potSize,
      substrate: diagnosis.substrate,
      location: diagnosis.location,
      climate: diagnosis.climate,
      plantIdentification: JSON.parse(diagnosis.plantIdentification),
      mainDiagnosis: JSON.parse(diagnosis.mainDiagnosis),
      alternatives: JSON.parse(diagnosis.alternatives),
      severity: diagnosis.severity,
      isContagious: diagnosis.isContagious,
      actionToday: JSON.parse(diagnosis.actionToday),
      actionWeek: JSON.parse(diagnosis.actionWeek),
      actionMonth: JSON.parse(diagnosis.actionMonth),
      wateringRecommendation: JSON.parse(diagnosis.wateringRecommendation),
      lightRecommendation: JSON.parse(diagnosis.lightRecommendation),
      ongoingCare: JSON.parse(diagnosis.ongoingCare),
      toxicityWarning: diagnosis.toxicityWarning,
      organicTreatment: diagnosis.organicTreatment,
      chemicalTreatment: diagnosis.chemicalTreatment,
      preventionTips: JSON.parse(diagnosis.preventionTips),
      followUpQuestions: JSON.parse(diagnosis.followUpQuestions),
      fullResponse: diagnosis.fullResponse,
    };
  });
