import { z } from "zod";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const getDiagnosisHistory = baseProcedure
  .input(
    z.object({
      authToken: z.string().optional(),
    })
  )
  .query(async ({ input }) => {
    // If no auth token provided, return empty array
    if (!input.authToken || input.authToken.length === 0) {
      return { diagnoses: [] };
    }
    
    // Try to verify auth token
    let userId: number;
    try {
      userId = verifyAuthToken(input.authToken);
    } catch (error) {
      // Invalid token, return empty array
      return { diagnoses: [] };
    }
    
    const diagnoses = await db.plantDiagnosis.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 20, // Limit to most recent 20
    });
    
    return {
      diagnoses: diagnoses.map((d) => ({
        id: d.id,
        createdAt: d.createdAt,
        imageKey: d.imageKey,
        plantIdentification: JSON.parse(d.plantIdentification),
        mainDiagnosis: JSON.parse(d.mainDiagnosis),
        severity: d.severity,
      })),
    };
  });
