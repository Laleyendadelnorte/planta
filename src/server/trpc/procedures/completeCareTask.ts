import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const completeCareTask = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
      reminderId: z.number(),
      notes: z.string().optional(),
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
        message: "No tienes permiso para completar este recordatorio",
      });
    }
    
    // Calculate next due date
    const now = new Date();
    const nextDueDate = new Date(now);
    nextDueDate.setDate(nextDueDate.getDate() + reminder.frequencyDays);
    
    // Update reminder
    const updatedReminder = await db.careReminder.update({
      where: { id: input.reminderId },
      data: {
        lastCompletedAt: now,
        completionCount: reminder.completionCount + 1,
        nextDueDate,
      },
    });
    
    // Optionally create a health log entry if notes were provided
    if (input.notes) {
      await db.healthLog.create({
        data: {
          plantId: reminder.plantId,
          healthStatus: reminder.plant.currentHealthStatus,
          notes: `${reminder.title}: ${input.notes}`,
        },
      });
    }
    
    return {
      careReminder: updatedReminder,
    };
  });
