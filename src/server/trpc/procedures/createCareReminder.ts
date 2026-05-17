import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const createCareReminder = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
      plantId: z.number(),
      taskType: z.enum(["watering", "fertilizing", "pruning", "repotting", "pest_check", "custom"]),
      title: z.string(),
      description: z.string().optional(),
      frequencyDays: z.number().min(1),
      startDate: z.string().optional(), // ISO date string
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
        message: "No tienes permiso para crear recordatorios para esta planta",
      });
    }
    
    // Calculate next due date
    const nextDueDate = input.startDate 
      ? new Date(input.startDate)
      : new Date();
    
    const careReminder = await db.careReminder.create({
      data: {
        plantId: input.plantId,
        taskType: input.taskType,
        title: input.title,
        description: input.description,
        frequencyDays: input.frequencyDays,
        nextDueDate,
        isActive: true,
      },
    });
    
    return {
      careReminder,
    };
  });
