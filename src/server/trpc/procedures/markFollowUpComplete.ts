import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const markFollowUpComplete = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
      followUpId: z.number(),
      status: z.enum(["completed", "dismissed"]),
      completionNotes: z.string().optional(),
    })
  )
  .mutation(async ({ input }) => {
    const userId = verifyAuthToken(input.authToken);
    
    // Verify the follow-up belongs to user's plant
    const existingFollowUp = await db.followUp.findUnique({
      where: { id: input.followUpId },
      include: {
        plant: {
          select: { userId: true },
        },
      },
    });
    
    if (!existingFollowUp) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Seguimiento no encontrado",
      });
    }
    
    if (!existingFollowUp.plant.userId || existingFollowUp.plant.userId !== userId) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "No tienes permiso para modificar este seguimiento",
      });
    }
    
    const followUp = await db.followUp.update({
      where: {
        id: input.followUpId,
      },
      data: {
        status: input.status,
        completedAt: new Date(),
        completionNotes: input.completionNotes,
      },
    });
    
    return {
      followUp,
    };
  });
