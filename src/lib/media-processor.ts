import sharp from "sharp";
import { MEDIA_VARIANT_WIDTH, type MediaVariant } from "@/lib/media-url";

export const GVA_MIN_WIDTH = 800;
export const GVA_MIN_HEIGHT = 600;
export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
export const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024;

export type ProcessedVariant = {
  variant: MediaVariant;
  webp: Buffer;
  avif: Buffer;
  width: number;
  height: number;
};

export type ProcessedVehicleImage = {
  width: number;
  height: number;
  gvaCompliant: boolean;
  gvaWarning: string | null;
  phash: string;
  variants: ProcessedVariant[];
};

export type SuspiciousImageTextResult = {
  implemented: false;
  flags: string[];
  note: string;
};

export async function detectSuspiciousImageText(): Promise<SuspiciousImageTextResult> {
  return {
    implemented: false,
    flags: [],
    note: "OCR-, Wasserzeichen- und IBAN-Prüfung folgt in einer späteren Stufe.",
  };
}

export function isGvaCompliant(width: number, height: number): boolean {
  return width >= GVA_MIN_WIDTH && height >= GVA_MIN_HEIGHT;
}

export function hammingDistance(hashA: string, hashB: string): number {
  const a = BigInt(`0x${hashA}`);
  const b = BigInt(`0x${hashB}`);
  let xor = a ^ b;
  let distance = 0;
  const zero = BigInt(0);
  const one = BigInt(1);
  while (xor > zero) {
    distance += Number(xor & one);
    xor >>= one;
  }
  return distance;
}

export async function computeDHash(input: Buffer): Promise<string> {
  const { data, info } = await sharp(input)
    .rotate()
    .grayscale()
    .resize(9, 8, { fit: "fill" })
    .raw()
    .toBuffer({ resolveWithObject: true });

  if (info.width !== 9 || info.height !== 8) {
    throw new Error("dHash-Thumb hat nicht die erwartete Größe 9×8.");
  }

  let hash = BigInt(0);
  const one = BigInt(1);
  for (let y = 0; y < 8; y += 1) {
    for (let x = 0; x < 8; x += 1) {
      const left = data[y * 9 + x] ?? 0;
      const right = data[y * 9 + x + 1] ?? 0;
      hash = (hash << one) | (left > right ? one : BigInt(0));
    }
  }

  return hash.toString(16).padStart(16, "0");
}

export async function processVehicleImage(
  input: Buffer,
): Promise<ProcessedVehicleImage> {
  const rotated = await sharp(input, { failOn: "none" })
    .rotate()
    .toBuffer({ resolveWithObject: true });
  const width = rotated.info.width;
  const height = rotated.info.height;

  if (width < 1 || height < 1) {
    throw new Error("Bildauflösung konnte nicht gelesen werden.");
  }

  const gvaCompliant = isGvaCompliant(width, height);
  const phash = await computeDHash(input);
  const variants: ProcessedVariant[] = [];

  for (const variant of ["thumb", "card", "full"] as MediaVariant[]) {
    const maxWidth = MEDIA_VARIANT_WIDTH[variant];
    const resized = sharp(rotated.data, { failOn: "none" }).resize({
      width: maxWidth,
      withoutEnlargement: true,
    });

    const webp = await resized
      .clone()
      .webp({ quality: variant === "thumb" ? 72 : 80 })
      .toBuffer();
    const avif = await resized
      .clone()
      .avif({ quality: variant === "thumb" ? 45 : 50 })
      .toBuffer();
    const outMeta = await sharp(webp).metadata();

    variants.push({
      variant,
      webp,
      avif,
      width: outMeta.width ?? Math.min(width, maxWidth),
      height: outMeta.height ?? height,
    });
  }

  return {
    width,
    height,
    gvaCompliant,
    gvaWarning: gvaCompliant
      ? null
      : `Auflösung ${width}×${height} px liegt unter der Google-Vehicle-Ads-Vorgabe von 800×600 px.`,
    phash,
    variants,
  };
}
