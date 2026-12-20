export type DetectedImageType = "jpeg" | "png" | "webp" | "avif";
export type DetectedDocumentType = "pdf";

export type MagicByteResult =
  | { kind: "image"; type: DetectedImageType; mime: string }
  | { kind: "pdf"; type: "pdf"; mime: "application/pdf" }
  | { kind: "unknown"; type: null; mime: null };

const JPEG_MIME = "image/jpeg";
const PNG_MIME = "image/png";
const WEBP_MIME = "image/webp";
const AVIF_MIME = "image/avif";

function startsWith(bytes: Uint8Array, signature: number[]): boolean {
  if (bytes.length < signature.length) {
    return false;
  }
  return signature.every((value, index) => bytes[index] === value);
}

function asciiAt(bytes: Uint8Array, offset: number, length: number): string {
  if (bytes.length < offset + length) {
    return "";
  }
  return String.fromCharCode(...bytes.subarray(offset, offset + length));
}

function isAvif(bytes: Uint8Array): boolean {
  if (asciiAt(bytes, 4, 4) !== "ftyp") {
    return false;
  }
  const brand = asciiAt(bytes, 8, 4);
  if (brand === "avif" || brand === "avis") {
    return true;
  }
  const compatible = asciiAt(
    bytes,
    16,
    Math.min(32, Math.max(0, bytes.length - 16)),
  );
  return compatible.includes("avif") || compatible.includes("avis");
}

export function detectMagicBytes(input: Uint8Array | Buffer): MagicByteResult {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);

  if (startsWith(bytes, [0xff, 0xd8, 0xff])) {
    return { kind: "image", type: "jpeg", mime: JPEG_MIME };
  }
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { kind: "image", type: "png", mime: PNG_MIME };
  }
  if (asciiAt(bytes, 0, 4) === "RIFF" && asciiAt(bytes, 8, 4) === "WEBP") {
    return { kind: "image", type: "webp", mime: WEBP_MIME };
  }
  if (isAvif(bytes)) {
    return { kind: "image", type: "avif", mime: AVIF_MIME };
  }
  if (asciiAt(bytes, 0, 4) === "%PDF") {
    return { kind: "pdf", type: "pdf", mime: "application/pdf" };
  }

  return { kind: "unknown", type: null, mime: null };
}

export function isAllowedImage(result: MagicByteResult): result is {
  kind: "image";
  type: DetectedImageType;
  mime: string;
} {
  return result.kind === "image";
}

export function isPdf(result: MagicByteResult): result is {
  kind: "pdf";
  type: "pdf";
  mime: "application/pdf";
} {
  return result.kind === "pdf";
}
