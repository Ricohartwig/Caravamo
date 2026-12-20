import { describe, expect, it } from "vitest";
import { detectMagicBytes, isAllowedImage, isPdf } from "@/lib/media-validate";

function bytes(values: number[]): Uint8Array {
  return Uint8Array.from(values);
}

describe("detectMagicBytes", () => {
  it("erkennt JPEG, PNG, WebP und AVIF", () => {
    expect(detectMagicBytes(bytes([0xff, 0xd8, 0xff, 0xe0])).type).toBe("jpeg");
    expect(
      detectMagicBytes(
        bytes([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]),
      ).type,
    ).toBe("png");

    const webp = new Uint8Array(12);
    webp.set([0x52, 0x49, 0x46, 0x46], 0);
    webp.set([0x57, 0x45, 0x42, 0x50], 8);
    expect(detectMagicBytes(webp).type).toBe("webp");

    const avif = new Uint8Array(16);
    avif.set([0x00, 0x00, 0x00, 0x1c], 0);
    avif.set([0x66, 0x74, 0x79, 0x70], 4);
    avif.set([0x61, 0x76, 0x69, 0x66], 8);
    expect(detectMagicBytes(avif).type).toBe("avif");
  });

  it("erkennt PDF und lehnt unbekannte Bytes ab", () => {
    const pdf = detectMagicBytes(new TextEncoder().encode("%PDF-1.7"));
    expect(isPdf(pdf)).toBe(true);
    expect(
      isAllowedImage(detectMagicBytes(new TextEncoder().encode("MZ"))),
    ).toBe(false);
  });
});
