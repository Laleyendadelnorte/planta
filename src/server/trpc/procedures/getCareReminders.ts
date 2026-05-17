import { z } from "zod";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const getCareReminders = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
      plantId: z.number().optional(),
      isActive: z.boolean().optional(),
    })
  )
  .query(async ({ input }) => {
    const userId = verifyAuthToken(input.authToken);
    
    const careReminders = await db.careReminder.findMany({
      where: {
        plant: {
          userId,
        },
        ...(input.plantId ? { plantId: input.plantId } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
      include: {
        plant: {
          select: {
            id: true,
            plantName: true,
            speciesCommon: true,
            initialImageKey: true,
          },
        },
      },
      orderBy: {
        nextDueDate: "asc",
      },
    });
    
    return {
      careReminders,
    };
  });
