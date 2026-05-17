import { z } from "zod";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const requestLocation = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
      latitude: z.number().optional(),
      longitude: z.number().optional(),
      city: z.string().optional(),
      country: z.string().optional(),
    })
  )
  .mutation(async ({ input }) => {
    const userId = verifyAuthToken(input.authToken);
    
    // Update user location
    const updateData: any = {
      locationLastUpdated: new Date(),
    };
    
    if (input.latitude && input.longitude) {
      updateData.locationLatitude = input.latitude;
      updateData.locationLongitude = input.longitude;
    }
    
    if (input.city) {
      updateData.locationCity = input.city;
    }
    
    if (input.country) {
      updateData.locationCountry = input.country;
    }
    
    const user = await db.user.update({
      where: { id: userId },
      data: updateData,
    });
    
    return {
      success: true,
      location: {
        latitude: user.locationLatitude,
        longitude: user.locationLongitude,
        city: user.locationCity,
        country: user.locationCountry,
      },
    };
  });
