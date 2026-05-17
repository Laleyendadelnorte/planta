import { Client } from "minio";
import { env } from "./env";
import { getBaseUrl } from "./utils/base-url";

export const minioBaseUrl =
  env.MINIO_PUBLIC_BASE_URL ?? getBaseUrl({ port: env.MINIO_PORT });
const minioPublicUrl = new URL(minioBaseUrl);
const minioPublicPort = minioPublicUrl.port
  ? Number(minioPublicUrl.port)
  : minioPublicUrl.protocol === "https:"
    ? 443
    : 80;

export const minioClient = new Client({
  endPoint: env.MINIO_ENDPOINT,
  port: env.MINIO_PORT,
  useSSL: false,
  accessKey: "admin",
  secretKey: env.ADMIN_PASSWORD,
});

export const minioPublicClient = new Client({
  endPoint: minioPublicUrl.hostname,
  port: minioPublicPort,
  useSSL: minioPublicUrl.protocol === "https:",
  accessKey: "admin",
  secretKey: env.ADMIN_PASSWORD,
  pathStyle: true,
});
