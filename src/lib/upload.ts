"use client";
import type { Media } from "@/lib/types";

/** Verkleinert im Browser auf zwei Größen. Das entfernt nebenbei Metadaten wie den Aufnahmeort. */
async function resize(source: ImageBitmap, maxEdge: number, quality: number): Promise<Blob> {
  const scale = Math.min(1, maxEdge / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(source.width * scale);
  canvas.height = Math.round(source.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const encode = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, quality));
  // Safari kann kein WebP erzeugen und liefert dann PNG. In dem Fall JPEG verwenden.
  const webp = await encode("image/webp");
  const blob = webp?.type === "image/webp" ? webp : await encode("image/jpeg");
  if (!blob) throw new Error("Dieses Bild kann nicht verarbeitet werden.");
  return blob;
}

export async function compress(file: File) {
  let bitmap: ImageBitmap;
  try { bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }); }
  catch { throw new Error(/\.(heic|heif)$/i.test(file.name) ? `${file.name}: Dieser Browser kann HEIC-Bilder nicht öffnen. Bitte als JPEG speichern.` : `${file.name}: Diese Datei ist kein lesbares Bild.`); }
  try { return { large: await resize(bitmap, 1920, 0.82), thumb: await resize(bitmap, 720, 0.76) }; }
  finally { bitmap.close(); }
}

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Der Upload hat nicht geklappt.");
  return data as T;
}

async function put(url: string, blob: Blob) {
  const res = await fetch(url, { method: "PUT", body: blob, headers: { "Content-Type": blob.type } });
  if (!res.ok) throw new Error("Der Upload wurde unterbrochen. Bitte versuch es noch einmal.");
}

type Target = { listingId: string } | { dealer: "logo" | "cover" };

export async function uploadImage<T = { media: Media }>(file: File, target: Target): Promise<T> {
  const { large, thumb } = await compress(file);
  const s = await post<{ key: string; thumbKey: string; largeUrl: string; thumbUrl: string }>("/api/media/presign", { target, type: large.type, large: large.size, thumb: thumb.size });
  await Promise.all([put(s.largeUrl, large), put(s.thumbUrl, thumb)]);
  return post<T>("/api/media/complete", { ...target, key: s.key, thumbKey: s.thumbKey });
}

/** Fortsetzbarer Upload direkt zu Bunny Stream. */
export async function uploadVideo(file: File, listingId: string, onProgress: (percent: number) => void): Promise<Media> {
  const s = await post<{ videoId: string; libraryId: string; expires: number; signature: string }>("/api/media/video", { listingId });
  const { Upload } = await import("tus-js-client");
  await new Promise<void>((resolve, reject) => {
    new Upload(file, {
      endpoint: "https://video.bunnycdn.com/tusupload", retryDelays: [0, 3000, 5000, 10000, 20000],
      headers: { AuthorizationSignature: s.signature, AuthorizationExpire: String(s.expires), VideoId: s.videoId, LibraryId: s.libraryId },
      metadata: { filetype: file.type, title: listingId },
      onError: () => reject(new Error("Der Video-Upload wurde unterbrochen. Bitte versuch es noch einmal.")),
      onProgress: (sent, total) => onProgress(Math.round((sent / total) * 100)), onSuccess: () => resolve(),
    }).start();
  });
  return (await post<{ media: Media }>("/api/media/complete", { listingId, videoId: s.videoId })).media;
}
