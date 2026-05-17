import { z } from "zod";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const getSavedPlants = baseProcedure
  .input(
    z.object({
      authToken: z.string().optional(),
      diagnosisIds: z.array(z.number()),
    })
  )
  .query(async ({ input }) => {
    if (input.diagnosisIds.length === 0) {
      return { plants: [] };
    }
    
    // If no auth token provided, return empty array
    if (!input.authToken || input.authToken.length === 0) {
      return { plants: [] };
    }
    
    // Try to verify auth token
    let userId: number;
    try {
      userId = verifyAuthToken(input.authToken);
    } catch (error) {
      // Invalid token, return empty array
      return { plants: [] };
    }
    
    const diagnoses = await db.plantDiagnosis.findMany({
      where: {
        id: {
          in: input.diagnosisIds,
        },
        userId, // Only return diagnoses belonging to this user
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    
    return {
      plants: diagnoses.map((d) => ({
        id: d.id,
        createdAt: d.createdAt,
        imageKey: d.imageKey,
        userDescription: d.userDescription,
        plantIdentification: JSON.parse(d.plantIdentification),
        mainDiagnosis: JSON.parse(d.mainDiagnosis),
        severity: d.severity,
        isContagious: d.isContagious,
        wateringRecommendation: JSON.parse(d.wateringRecommendation),
        lightRecommendation: JSON.parse(d.lightRecommendation),
        ongoingCare: JSON.parse(d.ongoingCare),
        actionToday: JSON.parse(d.actionToday),
      })),
    };
  });
