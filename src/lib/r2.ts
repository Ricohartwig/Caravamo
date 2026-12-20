import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getServerEnv } from "@/lib/env";
import {
  getMediaUrl,
  MEDIA_VARIANT_WIDTH,
  type MediaVariant,
} from "@/lib/media-url";

export { getMediaUrl, MEDIA_VARIANT_WIDTH, type MediaVariant };

function requireR2Config() {
  const env = getServerEnv();
  if (
    !env.R2_ACCOUNT_ID ||
    !env.R2_ACCESS_KEY_ID ||
    !env.R2_SECRET_ACCESS_KEY ||
    !env.R2_PUBLIC_BUCKET ||
    !env.R2_PRIVATE_BUCKET ||
    !env.R2_ENDPOINT
  ) {
    throw new Error("R2 ist nicht vollständig konfiguriert.");
  }
  return env;
}

let cachedClient: S3Client | null = null;

export function getR2Client(): S3Client {
  if (cachedClient) {
    return cachedClient;
  }
  const env = requireR2Config();
  cachedClient = new S3Client({
    region: "auto",
    endpoint: env.R2_ENDPOINT,
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY_ID!,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY!,
    },
  });
  return cachedClient;
}

export function getPublicBucket(): string {
  return requireR2Config().R2_PUBLIC_BUCKET!;
}

export function getPrivateBucket(): string {
  return requireR2Config().R2_PRIVATE_BUCKET!;
}

export async function putPublicObject(
  key: string,
  body: Buffer,
  contentType: string,
): Promise<void> {
  await getR2Client().send(
    new PutObjectCommand({
      Bucket: getPublicBucket(),
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
}

export async function putPrivateObject(
  key: string,
  body: Buffer,
  contentType: string,
): Promise<void> {
  await getR2Client().send(
    new PutObjectCommand({
      Bucket: getPrivateBucket(),
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "private, no-store",
    }),
  );
}

export async function deletePublicObjects(keys: string[]): Promise<void> {
  const client = getR2Client();
  const bucket = getPublicBucket();
  await Promise.all(
    keys
      .filter(Boolean)
      .map((key) =>
        client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key })),
      ),
  );
}

export async function deletePrivateObject(key: string): Promise<void> {
  await getR2Client().send(
    new DeleteObjectCommand({
      Bucket: getPrivateBucket(),
      Key: key,
    }),
  );
}

export async function createPrivateDownloadUrl(
  key: string,
  expiresInSeconds = 300,
): Promise<string> {
  return getSignedUrl(
    getR2Client(),
    new GetObjectCommand({
      Bucket: getPrivateBucket(),
      Key: key,
    }),
    { expiresIn: expiresInSeconds },
  );
}
