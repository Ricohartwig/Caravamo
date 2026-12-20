import { getMediaUrl } from "@/lib/media-url";
import { cn } from "cn";

export type VehicleImageKeys = {
  thumb?: string | null;
  card?: string | null;
  full?: string | null;
};

type VehicleImageProps = {
  keys: VehicleImageKeys;
  alt: string;
  variant?: "thumb" | "card" | "full";
  width?: number;
  height?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

function urlFor(key: string | null | undefined): string | null {
  if (!key) {
    return null;
  }
  return getMediaUrl(key);
}

export function VehicleImage({
  keys,
  alt,
  variant = "card",
  width,
  height,
  className,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 800px",
  priority = false,
}: VehicleImageProps) {
  const thumb = urlFor(keys.thumb);
  const card = urlFor(keys.card);
  const full = urlFor(keys.full);
  const src = urlFor(keys[variant]) ?? card ?? full ?? thumb;

  if (!src) {
    return null;
  }

  const candidates = [thumb, card, full].filter((entry): entry is string =>
    Boolean(entry),
  );
  const srcSetSafe = candidates.every(
    (entry) => !entry.startsWith("data:") && !entry.includes(","),
  );
  const srcSet = srcSetSafe
    ? [
        thumb ? `${thumb} 400w` : null,
        card ? `${card} 800w` : null,
        full ? `${full} 1600w` : null,
      ]
        .filter((entry): entry is string => Boolean(entry))
        .join(", ")
    : "";

  return (
    // Voroptimierte R2-Derivate; Vercel Image Optimization bleibt aus (unoptimized).
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      srcSet={srcSet || undefined}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      data-unoptimized="true"
      className={cn("h-auto w-full max-w-full", className)}
    />
  );
}
