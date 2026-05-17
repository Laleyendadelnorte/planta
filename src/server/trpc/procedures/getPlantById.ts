import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const getPlantById = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
      plantId: z.number(),
    })
  )
  .query(async ({ input }) => {
    const userId = verifyAuthToken(input.authToken);
    
    const plant = await db.plant.findUnique({
      where: {
        id: input.plantId,
      },
      include: {
        chats: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
        followUps: {
          where: {
            status: "pending",
          },
          orderBy: {
            dueDate: "asc",
          },
        },
      },
    });
    
    if (!plant) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Planta no encontrada",
      });
    }
    
    // Verify ownership
    if (!plant.userId || plant.userId !== userId) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "No tienes permiso para ver esta planta",
      });
    }
    
    return {
      plant,
    };
  });
