import { publicEnv } from "@/lib/env";

export function getMediaUrl(
  key: string,
  cdnBaseUrl = publicEnv.NEXT_PUBLIC_R2_PUBLIC_CDN_URL,
): string {
  if (!key) {
    throw new Error("Medien-Schlüssel fehlt.");
  }
  if (
    key.startsWith("https://") ||
    key.startsWith("http://") ||
    key.startsWith("blob:") ||
    key.startsWith("data:")
  ) {
    return key;
  }
  if (!cdnBaseUrl) {
    throw new Error(
      "NEXT_PUBLIC_R2_PUBLIC_CDN_URL fehlt. Öffentliche Medien werden über das R2-CDN ausgeliefert.",
    );
  }

  const base = cdnBaseUrl.replace(/\/+$/, "");
  const path = key.replace(/^\/+/, "");
  return `${base}/${path}`;
}
