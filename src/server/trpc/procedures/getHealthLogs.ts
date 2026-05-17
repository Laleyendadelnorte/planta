import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const getHealthLogs = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
      plantId: z.number(),
      limit: z.number().default(20),
    })
  )
  .query(async ({ input }) => {
    const userId = verifyAuthToken(input.authToken);
    
    // Verify plant ownership
    const plant = await db.plant.findUnique({
      where: { id: input.plantId },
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
        message: "No tienes permiso para ver los registros de esta planta",
      });
    }
    
    const healthLogs = await db.healthLog.findMany({
      where: {
        plantId: input.plantId,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: input.limit,
    });
    
    return {
      healthLogs,
    };
  });
