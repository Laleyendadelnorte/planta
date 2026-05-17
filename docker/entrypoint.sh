#!/usr/bin/env bash
set -euo pipefail

cd /app

: "${DATABASE_URL:=postgresql://postgres:postgres@postgres:5432/app}"
: "${MINIO_ENDPOINT:=minio}"
: "${MINIO_PORT:=9000}"
: "${PLANTA_VISION_URL:=http://vision:8010}"

echo "Waiting for postgres..."
until nc -z postgres 5432; do
  sleep 1
done

echo "Waiting for minio..."
until curl -fsS "http://${MINIO_ENDPOINT}:${MINIO_PORT}/minio/health/ready" >/dev/null; do
  sleep 1
done

echo "Waiting for planta vision..."
until curl -fsS "${PLANTA_VISION_URL}/health" >/dev/null; do
  sleep 1
done

echo "Installing dependencies..."
pnpm install --no-frozen-lockfile

echo "Generating Prisma client and TanStack route tree..."
pnpm exec prisma generate
pnpm exec tsr generate

echo "Applying Prisma schema..."
if ! pnpm exec prisma db push; then
  echo "Prisma db push failed; resetting local Docker database to match schema..."
  pnpm exec prisma db push --force-reset --accept-data-loss
fi

echo "Running application setup..."
pnpm exec tsx src/server/scripts/setup.ts

if [ "${NODE_ENV:-development}" = "production" ]; then
  echo "Building and starting production server..."
  pnpm build
  exec /usr/bin/tini -- env PORT=3000 node .output/server/index.mjs
else
  echo "Starting development server..."
  exec /usr/bin/tini -- pnpm dev --host 0.0.0.0
fi
