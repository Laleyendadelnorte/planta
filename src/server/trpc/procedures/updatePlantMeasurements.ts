import { z } from "zod";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const updatePlantMeasurements = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
      plantId: z.number(),
      potDiameterCm: z.number().optional(),
      potHeightCm: z.number().optional(),
      potVolumeLiters: z.number().optional(),
      potMeasurementConfidence: z.number().min(0).max(100).optional(),
      potMeasurementMethod: z.enum(["vision", "calibration", "manual", "estimated"]).optional(),
      potCalibrationObject: z.string().optional(),
      canopyAreaCm2: z.number().optional(),
      groundAreaM2: z.number().optional(),
      areaMeasurementMethod: z.enum(["vision", "ar", "manual"]).optional(),
      areaMeasurementConfidence: z.number().min(0).max(100).optional(),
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
    
    // Calculate volume if we have diameter and height
    let volume = input.potVolumeLiters;
    if (!volume && input.potDiameterCm && input.potHeightCm) {
      const radiusCm = input.potDiameterCm / 2;
      const volumeCm3 = Math.PI * radiusCm * radiusCm * input.potHeightCm;
      volume = volumeCm3 / 1000; // Convert to liters
    }
    
    const updateData: any = {};
    
    if (input.potDiameterCm !== undefined) updateData.potDiameterCm = input.potDiameterCm;
    if (input.potHeightCm !== undefined) updateData.potHeightCm = input.potHeightCm;
    if (volume !== undefined) updateData.potVolumeLiters = volume;
    if (input.potMeasurementConfidence !== undefined) updateData.potMeasurementConfidence = input.potMeasurementConfidence;
    if (input.potMeasurementMethod !== undefined) updateData.potMeasurementMethod = input.potMeasurementMethod;
    if (input.potCalibrationObject !== undefined) updateData.potCalibrationObject = input.potCalibrationObject;
    if (input.canopyAreaCm2 !== undefined) updateData.canopyAreaCm2 = input.canopyAreaCm2;
    if (input.groundAreaM2 !== undefined) updateData.groundAreaM2 = input.groundAreaM2;
    if (input.areaMeasurementMethod !== undefined) updateData.areaMeasurementMethod = input.areaMeasurementMethod;
    if (input.areaMeasurementConfidence !== undefined) updateData.areaMeasurementConfidence = input.areaMeasurementConfidence;
    
    const updatedPlant = await db.plant.update({
      where: { id: input.plantId },
      data: updateData,
    });
    
    return {
      plant: updatedPlant,
    };
  });
