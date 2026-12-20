import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getServerEnv } from "@/lib/env";
import { HttpError } from "@/lib/http";

export { getMediaUrl } from "@/lib/media-url";

export const PRIVATE_URL_TTL_SECONDS = 5 * 60;

type R2Config = {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  endpoint: string;
  publicBucket: string;
  privateBucket: string;
  publicCdnUrl: string;
};

let cachedClient: S3Client | null = null;

function readR2Config(): R2Config {
  const env = getServerEnv();
  const accountId = env.R2_ACCOUNT_ID;
  const accessKeyId = env.R2_ACCESS_KEY_ID;
  const secretAccessKey = env.R2_SECRET_ACCESS_KEY;
  const publicBucket = env.R2_PUBLIC_BUCKET;
  const privateBucket = env.R2_PRIVATE_BUCKET;
  const publicCdnUrl = env.NEXT_PUBLIC_R2_PUBLIC_CDN_URL;
  const endpoint =
    env.R2_ENDPOINT ??
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : undefined);

  if (
    !accountId ||
    !accessKeyId ||
    !secretAccessKey ||
    !publicBucket ||
    !privateBucket ||
    !endpoint ||
    !publicCdnUrl
  ) {
    throw new HttpError(
      503,
      "Cloudflare R2 ist nicht konfiguriert. R2-Zugangsdaten und CDN-URL setzen.",
    );
  }

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    endpoint,
    publicBucket,
    privateBucket,
    publicCdnUrl,
  };
}

function getR2Client(): { client: S3Client; config: R2Config } {
  const config = readR2Config();
  if (!cachedClient) {
    cachedClient = new S3Client({
      region: "auto",
      endpoint: config.endpoint,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
      forcePathStyle: true,
    });
  }
  return { client: cachedClient, config };
}

export async function putPublicObject(input: {
  key: string;
  body: Buffer;
  contentType: string;
}): Promise<void> {
  const { client, config } = getR2Client();
  await client.send(
    new PutObjectCommand({
      Bucket: config.publicBucket,
      Key: input.key,
      Body: input.body,
      ContentType: input.contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
}

export async function putPrivateObject(input: {
  key: string;
  body: Buffer;
  contentType: string;
}): Promise<void> {
  const { client, config } = getR2Client();
  await client.send(
    new PutObjectCommand({
      Bucket: config.privateBucket,
      Key: input.key,
      Body: input.body,
      ContentType: input.contentType,
      CacheControl: "private, no-store",
    }),
  );
}

export async function deletePublicObjects(keys: string[]): Promise<void> {
  const { client, config } = getR2Client();
  await Promise.all(
    keys
      .filter((key) => key.length > 0)
      .map((key) =>
        client.send(
          new DeleteObjectCommand({
            Bucket: config.publicBucket,
            Key: key,
          }),
        ),
      ),
  );
}

export async function deletePrivateObject(key: string): Promise<void> {
  const { client, config } = getR2Client();
  await client.send(
    new DeleteObjectCommand({
      Bucket: config.privateBucket,
      Key: key,
    }),
  );
}

export async function createPrivateDownloadUrl(input: {
  key: string;
  fileName?: string;
}): Promise<string> {
  const { client, config } = getR2Client();
  const command = new GetObjectCommand({
    Bucket: config.privateBucket,
    Key: input.key,
    ResponseContentDisposition: input.fileName
      ? `attachment; filename="${input.fileName.replace(/"/g, "")}"`
      : undefined,
  });
  return getSignedUrl(client, command, { expiresIn: PRIVATE_URL_TTL_SECONDS });
}
