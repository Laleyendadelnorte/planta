import { db } from "~/server/db";
import type { EnvironmentalContext } from "~/server/planta-ai/types";

type ClimateFetchInput = {
  userId?: number;
  plantId?: number;
  latitude?: number | null;
  longitude?: number | null;
  city?: string | null;
  country?: string | null;
};

export async function getEnvironmentalContext(
  input: ClimateFetchInput,
): Promise<EnvironmentalContext> {
  if (typeof input.latitude !== "number" || typeof input.longitude !== "number") {
    return {
      source: "none",
      summary: "Sin ubicación precisa; usaré recomendaciones conservadoras.",
      locationLabel: [input.city, input.country].filter(Boolean).join(", ") || undefined,
    };
  }

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", input.latitude.toString());
  url.searchParams.set("longitude", input.longitude.toString());
  url.searchParams.set("current", "temperature_2m,relative_humidity_2m,weather_code");
  url.searchParams.set("timezone", "auto");

  try {
    const response = await fetch(url.toString(), {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      throw new Error(`Open-Meteo status ${response.status}`);
    }

    const payload = await response.json();
    const current = payload?.current;
    const temperatureC = typeof current?.temperature_2m === "number" ? current.temperature_2m : undefined;
    const humidityPercent =
      typeof current?.relative_humidity_2m === "number" ? current.relative_humidity_2m : undefined;
    const conditionSummary = describeWeatherCode(current?.weather_code);
    const locationLabel = [input.city, input.country].filter(Boolean).join(", ") || "ubicación guardada";

    if (input.userId || input.plantId) {
      await db.climateSnapshot.create({
        data: {
          userId: input.userId,
          plantId: input.plantId,
          source: "open-meteo",
          temperatureC,
          humidityPercent,
          conditionSummary,
          rawPayload: JSON.stringify(payload),
        },
      });
    }

    if (input.userId) {
      await db.user.update({
        where: { id: input.userId },
        data: {
          avgTemperatureC: temperatureC,
          avgHumidityPercent: humidityPercent,
          locationLastUpdated: new Date(),
        },
      });
    }

    return {
      source: "weather_api",
      summary: `${conditionSummary} en ${locationLabel}`,
      temperatureC,
      humidityPercent,
      locationLabel,
    };
  } catch (error) {
    console.error("Error fetching weather data from Open-Meteo:", error);
    return {
      source: "none",
      summary: "No pude actualizar clima en tiempo real; responderé con márgenes de seguridad.",
      locationLabel: [input.city, input.country].filter(Boolean).join(", ") || undefined,
    };
  }
}

function describeWeatherCode(code: unknown): string {
  const map: Record<number, string> = {
    0: "cielo despejado",
    1: "mayormente despejado",
    2: "parcialmente nublado",
    3: "nublado",
    45: "niebla",
    48: "niebla con escarcha",
    51: "llovizna ligera",
    53: "llovizna",
    55: "llovizna intensa",
    61: "lluvia ligera",
    63: "lluvia",
    65: "lluvia intensa",
    71: "nieve ligera",
    80: "chubascos ligeros",
    81: "chubascos",
    82: "chubascos intensos",
    95: "tormenta",
  };

  return typeof code === "number" && map[code] ? map[code] : "condiciones variables";
}
