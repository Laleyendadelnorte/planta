import { z } from "zod";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const getFollowUps = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
      plantId: z.number().optional(),
      status: z.enum(["pending", "completed", "dismissed"]).optional(),
    })
  )
  .query(async ({ input }) => {
    const userId = verifyAuthToken(input.authToken);
    
    const followUps = await db.followUp.findMany({
      where: {
        plant: {
          userId, // Only show follow-ups for user's plants
        },
        ...(input.plantId ? { plantId: input.plantId } : {}),
        ...(input.status ? { status: input.status } : {}),
      },
      include: {
        plant: {
          select: {
            id: true,
            plantName: true,
            speciesCommon: true,
          },
        },
      },
      orderBy: {
        dueDate: "asc",
      },
    });
    
    return {
      followUps,
    };
  });
