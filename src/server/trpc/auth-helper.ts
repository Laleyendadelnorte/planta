import jwt from "jsonwebtoken";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { env } from "~/server/env";

/**
 * Verifies an auth token and returns the userId.
 * Throws a TRPCError if the token is invalid or expired.
 */
export function verifyAuthToken(authToken: string): number {
  try {
    const verified = jwt.verify(authToken, env.JWT_SECRET);
    const parsed = z.object({ userId: z.number() }).parse(verified);
    return parsed.userId;
  } catch (error) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Invalid or expired authentication token",
    });
  }
}
