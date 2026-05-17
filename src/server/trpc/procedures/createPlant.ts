import { z } from "zod";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const createPlant = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
      plantName: z.string().min(1, "El nombre es requerido"),
      locationType: z.enum(["interior", "exterior"]).optional(),
      potSize: z.string().optional(),
      substrateType: z.string().optional(),
      lightCondition: z.string().optional(),
      wateringFrequency: z.string().optional(),
      notes: z.string().optional(),
      initialImageKey: z.string().optional(),
      // Automatic identification fields
      speciesCommon: z.string().optional(),
      speciesScientific: z.string().optional(),
      identificationConfidence: z.number().optional(),
      plantType: z.string().optional(),
      // Pot measurement fields
      potDiameterCm: z.number().optional(),
      potHeightCm: z.number().optional(),
      potMeasurementConfidence: z.number().optional(),
      potMeasurementMethod: z.string().optional(),
    })
  )
  .mutation(async ({ input }) => {
    const userId = verifyAuthToken(input.authToken);
    
    // Calculate pot volume if we have dimensions
    let potVolumeLiters: number | undefined;
    if (input.potDiameterCm && input.potHeightCm) {
      const radiusCm = input.potDiameterCm / 2;
      const volumeCm3 = Math.PI * radiusCm * radiusCm * input.potHeightCm;
      potVolumeLiters = volumeCm3 / 1000; // Convert to liters
    }
    
    // Create the plant
    const plant = await db.plant.create({
      data: {
        userId,
        plantName: input.plantName,
        locationType: input.locationType,
        potSize: input.potSize,
        substrateType: input.substrateType,
        lightCondition: input.lightCondition,
        wateringFrequency: input.wateringFrequency,
        notes: input.notes,
        initialImageKey: input.initialImageKey,
        currentHealthStatus: "unknown",
        // Identification data
        speciesCommon: input.speciesCommon,
        speciesScientific: input.speciesScientific,
        identificationConfidence: input.identificationConfidence,
        plantType: input.plantType,
        // Pot measurements
        potDiameterCm: input.potDiameterCm,
        potHeightCm: input.potHeightCm,
        potVolumeLiters,
        potMeasurementConfidence: input.potMeasurementConfidence,
        potMeasurementMethod: input.potMeasurementMethod,
      },
    });
    
    // Create the first chat for this plant
    const chat = await db.plantChat.create({
      data: {
        plantId: plant.id,
        title: "Conversación principal",
      },
    });
    
    return {
      plant,
      chatId: chat.id,
    };
  });
