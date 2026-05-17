import { z } from "zod";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const updatePlantEnvironment = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
      plantId: z.number(),
      temperatureC: z.number().optional(),
      tempReadingSource: z.enum(["device_sensor", "weather_api", "user_input", "estimated"]).optional(),
      humidityPercent: z.number().optional(),
      indoorRoom: z.string().optional(),
      nearWindow: z.boolean().optional(),
      sunExposureHours: z.number().optional(),
      specificLocationLat: z.number().optional(),
      specificLocationLon: z.number().optional(),
    })
  )
  .mutation(async ({ input }) => {
    const userId = verifyAuthToken(input.authToken);
    
    // Verify plant ownership
    const plant = await db.plant.findUnique({
      where: { id: input.plantId },
    });
    
    if (!plant || plant.userId !== userId) {
      throw new Error("No tienes permiso para actualizar esta planta");
    }
    
    const updateData: any = {};
    
    if (input.temperatureC !== undefined) {
      updateData.lastTempReadingC = input.temperatureC;
      updateData.lastTempReadingAt = new Date();
    }
    
    if (input.tempReadingSource !== undefined) {
      updateData.tempReadingSource = input.tempReadingSource;
    }
    
    if (input.humidityPercent !== undefined) {
      updateData.lastHumidityPercent = input.humidityPercent;
      updateData.lastHumidityAt = new Date();
    }
    
    if (input.indoorRoom !== undefined) updateData.indoorRoom = input.indoorRoom;
    if (input.nearWindow !== undefined) updateData.nearWindow = input.nearWindow;
    if (input.sunExposureHours !== undefined) updateData.sunExposureHours = input.sunExposureHours;
    if (input.specificLocationLat !== undefined) updateData.specificLocationLat = input.specificLocationLat;
    if (input.specificLocationLon !== undefined) updateData.specificLocationLon = input.specificLocationLon;
    
    const updatedPlant = await db.plant.update({
      where: { id: input.plantId },
      data: updateData,
    });
    
    return {
      plant: updatedPlant,
    };
  });
