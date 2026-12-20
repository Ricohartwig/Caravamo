import { publicEnv } from "@/lib/env";

export type MediaVariant = "thumb" | "card" | "full";

export const MEDIA_VARIANT_WIDTH: Record<MediaVariant, number> = {
  thumb: 400,
  card: 800,
  full: 1600,
};

export function getMediaUrl(
  key: string,
  cdnBase = publicEnv.NEXT_PUBLIC_R2_PUBLIC_CDN_URL,
): string {
  if (!key) {
    throw new Error("Medien-Key fehlt.");
  }
  if (/^https?:\/\//i.test(key)) {
    return key;
  }
  if (!cdnBase) {
    throw new Error("NEXT_PUBLIC_R2_PUBLIC_CDN_URL ist nicht gesetzt.");
  }
  const base = cdnBase.replace(/\/+$/, "");
  const path = key.replace(/^\/+/, "");
  return `${base}/${path}`;
}
