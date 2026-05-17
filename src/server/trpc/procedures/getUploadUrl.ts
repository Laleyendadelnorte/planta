import { z } from "zod";
import { baseProcedure } from "~/server/trpc/main";
import { minioPublicClient } from "~/server/minio";

export const getUploadUrl = baseProcedure
  .input(
    z.object({
      authToken: z.string().optional(),
      filename: z.string(),
      contentType: z.string().optional(),
    })
  )
  .mutation(async ({ input }) => {
    const bucketName = "plant-images";
    const timestamp = Date.now();
    const objectKey = `${timestamp}-${input.filename}`;
    
    // Generate presigned URL valid for 10 minutes
    const uploadUrl = await minioPublicClient.presignedPutObject(
      bucketName,
      objectKey,
      10 * 60
    );
    
    return {
      uploadUrl,
      key: objectKey,
    };
  });
