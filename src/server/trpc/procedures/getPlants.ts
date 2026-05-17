import { z } from "zod";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const getPlants = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
    })
  )
  .query(async ({ input }) => {
    const userId = verifyAuthToken(input.authToken);
    
    const plants = await db.plant.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        _count: {
          select: {
            messages: true,
            followUps: {
              where: {
                status: "pending",
              },
            },
          },
        },
      },
    });
    
    return {
      plants: plants.map((plant) => ({
        id: plant.id,
        plantName: plant.plantName,
        speciesCommon: plant.speciesCommon,
        speciesScientific: plant.speciesScientific,
        locationType: plant.locationType,
        potSize: plant.potSize,
        currentHealthStatus: plant.currentHealthStatus,
        initialImageKey: plant.initialImageKey,
        createdAt: plant.createdAt,
        messageCount: plant._count.messages,
        pendingFollowUps: plant._count.followUps,
      })),
    };
  });
