import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production"]),
  BASE_URL: z.string().optional(),
  BASE_URL_OTHER_PORT: z.string().optional(),
  ADMIN_PASSWORD: z.string(),
  OPENAI_API_KEY: z.string().optional(),
  JWT_SECRET: z.string(),
  MINIO_ENDPOINT: z.string().default("minio"),
  MINIO_PORT: z.coerce.number().default(9000),
  MINIO_PUBLIC_BASE_URL: z.string().optional(),
  PLANTA_VISION_URL: z.string().default("http://vision:8010"),
});

export const env = envSchema.parse(process.env);
