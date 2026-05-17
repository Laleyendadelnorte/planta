import { z } from "zod";

import { db } from "~/server/db";
import { getEnvironmentalContext } from "~/server/planta-ai/climate";
import { baseProcedure } from "~/server/trpc/main";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const getWeatherData = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
    }),
  )
  .query(async ({ input }) => {
    const userId = verifyAuthToken(input.authToken);

    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error("Usuario no encontrado");
    }

    const environmentalContext = await getEnvironmentalContext({
      userId,
      latitude: user.locationLatitude,
      longitude: user.locationLongitude,
      city: user.locationCity,
      country: user.locationCountry,
    });

    const hasLiveWeather = environmentalContext.source === "weather_api";

    return {
      hasLocation: !!(user.locationLatitude && user.locationLongitude),
      weather: hasLiveWeather
        ? {
            current: {
              temperature: environmentalContext.temperatureC,
              humidity: environmentalContext.humidityPercent,
              conditions: environmentalContext.summary,
            },
            forecast: [],
            location: {
              city: user.locationCity || "Tu ciudad",
              country: user.locationCountry || "Tu país",
              latitude: user.locationLatitude,
              longitude: user.locationLongitude,
            },
          }
        : null,
      userLocation: {
        city: user.locationCity,
        country: user.locationCountry,
        latitude: user.locationLatitude,
        longitude: user.locationLongitude,
      },
      note: hasLiveWeather
        ? "Clima actualizado desde Open-Meteo."
        : "No fue posible obtener clima en tiempo real; se mantienen recomendaciones conservadoras.",
    };
  });
