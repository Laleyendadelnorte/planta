import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const addHealthLog = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
      plantId: z.number(),
      healthStatus: z.enum(["healthy", "needs_attention", "critical", "improving", "declining"]),
      notes: z.string().optional(),
      imageKeys: z.array(z.string()).optional(),
      height: z.number().optional(),
      leafCount: z.number().optional(),
      newGrowth: z.boolean().optional(),
    })
  )
  .mutation(async ({ input }) => {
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
        message: "No tienes permiso para agregar registros a esta planta",
      });
    }
    
    // Create health log
    const healthLog = await db.healthLog.create({
      data: {
        plantId: input.plantId,
        healthStatus: input.healthStatus,
        notes: input.notes,
        imageKeys: input.imageKeys ? JSON.stringify(input.imageKeys) : null,
        height: input.height,
        leafCount: input.leafCount,
        newGrowth: input.newGrowth || false,
      },
    });
    
    // Update plant's current health status
    await db.plant.update({
      where: { id: input.plantId },
      data: {
        currentHealthStatus: input.healthStatus,
        lastCheckupDate: new Date(),
      },
    });
    
    return {
      healthLog,
    };
  });
