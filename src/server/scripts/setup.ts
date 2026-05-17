import { minioClient } from "~/server/minio";
import { db } from "~/server/db";

async function setup() {
  // Clean up orphaned plants (plants without a userId)
  const orphanedPlants = await db.plant.findMany({
    where: {
      userId: null,
    },
  });
  
  if (orphanedPlants.length > 0) {
    console.log(`Found ${orphanedPlants.length} orphaned plant(s) without userId`);
    await db.plant.deleteMany({
      where: {
        userId: null,
      },
    });
    console.log(`Deleted ${orphanedPlants.length} orphaned plant(s)`);
  }

  // Create plant-images bucket if it doesn't exist
  const bucketName = "plant-images";
  const bucketExists = await minioClient.bucketExists(bucketName);
  
  if (!bucketExists) {
    await minioClient.makeBucket(bucketName, "us-east-1");
    console.log(`Created bucket: ${bucketName}`);
    
    // Set policy to allow public read access for files with 'public/' prefix
    const policy = {
      Version: "2012-10-17",
      Statement: [
        {
          Effect: "Allow",
          Principal: { AWS: ["*"] },
          Action: ["s3:GetObject"],
          Resource: [`arn:aws:s3:::${bucketName}/public/*`],
        },
      ],
    };
    
    await minioClient.setBucketPolicy(bucketName, JSON.stringify(policy));
    console.log(`Set public access policy for ${bucketName}/public/*`);
  } else {
    console.log(`Bucket ${bucketName} already exists`);
  }
}

setup()
  .then(() => {
    console.log("setup.ts complete");
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
