import sharp from "sharp";
import {
  evaluateGvaCompliance,
  MEDIA_VARIANTS,
  type MediaVariant,
} from "@/lib/media-constants";
import { computeDHash } from "@/lib/media-hash";
import { detectMagicBytes, isAllowedImage } from "@/lib/media-validate";
import { HttpError } from "@/lib/http";

export type SuspiciousImageTextResult = {
  suspicious: boolean;
  reasons: string[];
};

export type ProcessedVariant = {
  variant: MediaVariant;
  webp: Buffer;
  avif: Buffer;
  width: number;
  height: number;
};

export type ProcessedVehicleImage = {
  originalWidth: number;
  originalHeight: number;
  gvaCompliant: boolean;
  gvaWarning: string | null;
  phash: string;
  variants: ProcessedVariant[];
  suspiciousText: SuspiciousImageTextResult;
};

export async function detectSuspiciousImageText(
  image: Buffer,
): Promise<SuspiciousImageTextResult> {
  void image;
  // Platzhalter für spätere OCR-, Wasserzeichen- und IBAN-Prüfungen.
  return { suspicious: false, reasons: [] };
}

export async function processVehicleImage(
  raw: Buffer,
): Promise<ProcessedVehicleImage> {
  const detected = detectMagicBytes(raw);
  if (!isAllowedImage(detected)) {
    throw new HttpError(
      415,
      "Nur JPEG, PNG, WebP und AVIF sind als Fahrzeugfoto erlaubt.",
    );
  }

  const metadata = await sharp(raw, { failOn: "error" }).rotate().metadata();
  const originalWidth = metadata.width ?? 0;
  const originalHeight = metadata.height ?? 0;
  if (originalWidth < 1 || originalHeight < 1) {
    throw new HttpError(400, "Bildabmessungen konnten nicht gelesen werden.");
  }

  const { gvaCompliant, warning } = evaluateGvaCompliance(
    originalWidth,
    originalHeight,
  );

  const variants: ProcessedVariant[] = [];
  for (const [variant, spec] of Object.entries(MEDIA_VARIANTS) as Array<
    [MediaVariant, { maxWidth: number }]
  >) {
    const pipeline = sharp(raw, { failOn: "error" }).rotate().resize({
      width: spec.maxWidth,
      withoutEnlargement: true,
    });

    const webp = await pipeline
      .clone()
      .webp({ quality: 82, effort: 4 })
      .toBuffer({ resolveWithObject: true });
    const avif = await pipeline
      .clone()
      .avif({ quality: 50, effort: 4 })
      .toBuffer({ resolveWithObject: true });

    variants.push({
      variant,
      webp: webp.data,
      avif: avif.data,
      width: webp.info.width,
      height: webp.info.height,
    });
  }

  const phash = await computeDHash(raw);
  const suspiciousText = await detectSuspiciousImageText(raw);

  return {
    originalWidth,
    originalHeight,
    gvaCompliant,
    gvaWarning: warning,
    phash,
    variants,
    suspiciousText,
  };
}

export function mediaObjectKey(input: {
  vehicleId: string;
  mediaId: string;
  variant: MediaVariant;
  format: "webp" | "avif";
}): string {
  return `vehicles/${input.vehicleId}/${input.mediaId}/${input.variant}.${input.format}`;
}
