import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const getPlantChatHistory = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
      plantId: z.number(),
      limit: z.number().min(1).max(100).default(50),
      cursor: z.number().optional(), // Message ID for pagination
    })
  )
  .query(async ({ input }) => {
    const userId = verifyAuthToken(input.authToken);
    
    // Verify plant ownership
    const plant = await db.plant.findUnique({
      where: { id: input.plantId },
      select: { userId: true },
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
        message: "No tienes permiso para ver esta planta",
      });
    }
    
    const messages = await db.plantMessage.findMany({
      where: {
        plantId: input.plantId,
        ...(input.cursor ? { id: { lt: input.cursor } } : {}),
      },
      orderBy: {
        createdAt: "desc",
      },
      take: input.limit + 1,
    });
    
    let nextCursor: number | undefined = undefined;
    if (messages.length > input.limit) {
      const nextItem = messages.pop();
      nextCursor = nextItem?.id;
    }
    
    return {
      messages: messages.reverse(), // Return in chronological order
      nextCursor,
    };
  });
