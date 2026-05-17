import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const updateCareReminder = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
      reminderId: z.number(),
      title: z.string().optional(),
      description: z.string().optional(),
      frequencyDays: z.number().min(1).optional(),
      isActive: z.boolean().optional(),
    })
  )
  .mutation(async ({ input }) => {
    const userId = verifyAuthToken(input.authToken);
    
    // Fetch reminder and verify ownership
    const reminder = await db.careReminder.findUnique({
      where: { id: input.reminderId },
      include: {
        plant: true,
      },
    });
    
    if (!reminder) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Recordatorio no encontrado",
      });
    }
    
    if (!reminder.plant.userId || reminder.plant.userId !== userId) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "No tienes permiso para actualizar este recordatorio",
      });
    }
    
    // Build update data
    const updateData: any = {};
    if (input.title !== undefined) updateData.title = input.title;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.frequencyDays !== undefined) updateData.frequencyDays = input.frequencyDays;
    if (input.isActive !== undefined) updateData.isActive = input.isActive;
    
    const updatedReminder = await db.careReminder.update({
      where: { id: input.reminderId },
      data: updateData,
    });
    
    return {
      careReminder: updatedReminder,
    };
  });
