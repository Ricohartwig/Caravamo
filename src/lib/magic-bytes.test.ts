import { describe, expect, it } from "vitest";
import { detectMimeFromBytes, isAllowedImageMime } from "@/lib/magic-bytes";

function bytes(...values: number[]) {
  return Uint8Array.from(values);
}

describe("detectMimeFromBytes", () => {
  it("erkennt JPEG, PNG, WebP, AVIF und PDF an Magic Bytes", () => {
    expect(detectMimeFromBytes(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe(
      "image/jpeg",
    );
    expect(
      detectMimeFromBytes(
        bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00),
      ),
    ).toBe("image/png");
    expect(
      detectMimeFromBytes(
        Uint8Array.from([
          0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
        ]),
      ),
    ).toBe("image/webp");
    expect(
      detectMimeFromBytes(
        Uint8Array.from([
          0, 0, 0, 0, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66,
        ]),
      ),
    ).toBe("image/avif");
    expect(detectMimeFromBytes(bytes(0x25, 0x50, 0x44, 0x46, 0x2d))).toBe(
      "application/pdf",
    );
  });

  it("lehnt unbekannte oder zu kurze Puffer ab", () => {
    expect(detectMimeFromBytes(bytes(0x00, 0x01, 0x02))).toBeNull();
    expect(
      detectMimeFromBytes(new TextEncoder().encode("not-a-file")),
    ).toBeNull();
  });

  it("erlaubt PDF nicht als Fahrzeugbild", () => {
    expect(isAllowedImageMime("application/pdf")).toBe(false);
    expect(isAllowedImageMime("image/jpeg")).toBe(true);
  });
});
