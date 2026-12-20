export type DetectedMime =
  "image/jpeg" | "image/png" | "image/webp" | "image/avif" | "application/pdf";

const JPEG = [0xff, 0xd8, 0xff];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const PDF = [0x25, 0x50, 0x44, 0x46];

function startsWith(bytes: Uint8Array, signature: number[]): boolean {
  if (bytes.length < signature.length) {
    return false;
  }
  return signature.every((value, index) => bytes[index] === value);
}

function ascii(bytes: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...bytes.slice(start, start + length));
}

export function detectMimeFromBytes(bytes: Uint8Array): DetectedMime | null {
  if (startsWith(bytes, JPEG)) {
    return "image/jpeg";
  }
  if (startsWith(bytes, PNG)) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    ascii(bytes, 0, 4) === "RIFF" &&
    ascii(bytes, 8, 4) === "WEBP"
  ) {
    return "image/webp";
  }
  if (bytes.length >= 12 && ascii(bytes, 4, 4) === "ftyp") {
    const brand = ascii(bytes, 8, 4);
    if (brand === "avif" || brand === "avis" || brand === "mif1") {
      return "image/avif";
    }
  }
  if (startsWith(bytes, PDF)) {
    return "application/pdf";
  }
  return null;
}

export const IMAGE_MIME_TYPES: DetectedMime[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

export function isAllowedImageMime(
  mime: DetectedMime | null,
): mime is Exclude<DetectedMime, "application/pdf"> {
  return mime !== null && IMAGE_MIME_TYPES.includes(mime);
}
