import {
  getMediaUrl,
  MEDIA_VARIANT_WIDTH,
  type MediaVariant,
} from "@/lib/media-url";

type VehicleImageProps = {
  thumbKey: string;
  cardKey: string;
  fullKey: string;
  alt: string;
  variant?: MediaVariant;
  className?: string;
  sizes?: string;
};

export function VehicleImage({
  thumbKey,
  cardKey,
  fullKey,
  alt,
  variant = "card",
  className,
  sizes = "(max-width: 640px) 100vw, 800px",
}: VehicleImageProps) {
  const src =
    variant === "thumb"
      ? getMediaUrl(thumbKey)
      : variant === "full"
        ? getMediaUrl(fullKey)
        : getMediaUrl(cardKey);

  const srcSet = [
    `${getMediaUrl(thumbKey)} ${MEDIA_VARIANT_WIDTH.thumb}w`,
    `${getMediaUrl(cardKey)} ${MEDIA_VARIANT_WIDTH.card}w`,
    `${getMediaUrl(fullKey)} ${MEDIA_VARIANT_WIDTH.full}w`,
  ].join(", ");

  return (
    // R2 liefert bereits thumb/card/full. next/image bleibt unoptimized.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      className={className}
      decoding="async"
      loading={variant === "thumb" ? "lazy" : "eager"}
    />
  );
}
