import "server-only";
import { createHash } from "node:crypto";
import { AwsClient } from "aws4fetch";

/** Cloudflare R2 über die S3-Schnittstelle. Uploads gehen direkt vom Browser in den Bucket. */
const account = process.env.R2_ACCOUNT_ID ?? "";
const bucket = process.env.R2_BUCKET ?? "";
export const storageReady = Boolean(account && bucket && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY);

const client = () => new AwsClient({ accessKeyId: process.env.R2_ACCESS_KEY_ID!, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!, service: "s3", region: "auto" });
/** R2_ENDPOINT nur setzen, wenn der Bucket in einer Jurisdiktion liegt, z. B. https://<konto>.eu.r2.cloudflarestorage.com */
const endpoint = (process.env.R2_ENDPOINT || `https://${account}.r2.cloudflarestorage.com`).replace(/\/$/, "");
const objectUrl = (key: string) => `${endpoint}/${bucket}/${key}`;

/** Typ und Größe sind mitsigniert: Eine andere Datei lässt sich mit dieser Adresse nicht hochladen. */
export async function presignPut(key: string, contentType: string, bytes: number) {
  const url = new URL(objectUrl(key));
  url.searchParams.set("X-Amz-Expires", "600");
  const signed = await client().sign(url.toString(), { method: "PUT", headers: { "content-type": contentType, "content-length": String(bytes) }, aws: { signQuery: true, allHeaders: true } });
  return signed.url;
}

export async function objectExists(key: string) {
  const res = await client().fetch(objectUrl(key), { method: "HEAD" });
  return res.ok;
}

export async function deleteObjects(keys: (string | null | undefined)[]) {
  if (!storageReady) return;
  await Promise.all(keys.filter((k): k is string => Boolean(k)).map(async (key) => {
    try { await client().fetch(objectUrl(key), { method: "DELETE" }); } catch (e) { console.error("R2-Löschung fehlgeschlagen", key, e); }
  }));
}

/** Bunny Stream: Der API-Schlüssel bleibt auf dem Server, der Browser bekommt nur eine befristete Signatur. */
const library = process.env.NEXT_PUBLIC_BUNNY_LIBRARY_ID ?? "";
const bunnyKey = process.env.BUNNY_STREAM_API_KEY ?? "";
export const videoReady = Boolean(library && bunnyKey);

export async function createVideo(title: string) {
  const res = await fetch(`https://video.bunnycdn.com/library/${library}/videos`, { method: "POST", headers: { AccessKey: bunnyKey, "Content-Type": "application/json" }, body: JSON.stringify({ title }) });
  if (!res.ok) throw new Error(`Bunny antwortet mit ${res.status}`);
  const { guid } = (await res.json()) as { guid: string };
  const expires = Math.floor(Date.now() / 1000) + 3 * 3600;
  return { videoId: guid, libraryId: library, expires, signature: createHash("sha256").update(library + bunnyKey + expires + guid).digest("hex") };
}

/** Der Titel enthält die Inserat-ID. So lässt sich prüfen, dass ein Video wirklich zu diesem Inserat hochgeladen wurde. */
export async function videoBelongsTo(videoId: string, listingId: string) {
  const res = await fetch(`https://video.bunnycdn.com/library/${library}/videos/${videoId}`, { headers: { AccessKey: bunnyKey } });
  return res.ok && ((await res.json()) as { title?: string }).title === listingId;
}

export async function deleteVideo(videoId: string) {
  if (!videoReady) return;
  try { await fetch(`https://video.bunnycdn.com/library/${library}/videos/${videoId}`, { method: "DELETE", headers: { AccessKey: bunnyKey } }); } catch (e) { console.error("Bunny-Löschung fehlgeschlagen", videoId, e); }
}
