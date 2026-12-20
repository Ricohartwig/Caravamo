import sharp from "sharp";
import { describe, expect, it } from "vitest";
import {
  computeDHash,
  hammingDistance,
  isGvaCompliant,
  processVehicleImage,
} from "@/lib/media-processor";

async function solidImage(
  width: number,
  height: number,
  color: { r: number; g: number; b: number },
) {
  return sharp({
    create: {
      width,
      height,
      channels: 3,
      background: color,
    },
  })
    .jpeg({ quality: 90 })
    .toBuffer();
}

async function gradientImage(width: number, height: number, quality: number) {
  const pixels = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 3;
      pixels[offset] = Math.round((x / width) * 255);
      pixels[offset + 1] = Math.round((y / height) * 255);
      pixels[offset + 2] = 80;
    }
  }
  return sharp(pixels, { raw: { width, height, channels: 3 } })
    .jpeg({ quality })
    .toBuffer();
}

describe("GVA-Auflösung", () => {
  it("setzt gva_compliant nur ab 800×600", async () => {
    expect(isGvaCompliant(800, 600)).toBe(true);
    expect(isGvaCompliant(799, 600)).toBe(false);
    expect(isGvaCompliant(800, 599)).toBe(false);

    const ok = await processVehicleImage(
      await solidImage(800, 600, { r: 20, g: 80, b: 40 }),
    );
    const tooSmall = await processVehicleImage(
      await solidImage(640, 480, { r: 20, g: 80, b: 40 }),
    );

    expect(ok.gvaCompliant).toBe(true);
    expect(ok.gvaWarning).toBeNull();
    expect(tooSmall.gvaCompliant).toBe(false);
    expect(tooSmall.gvaWarning).toMatch(/800×600/);
  });
});

describe("dHash", () => {
  it("liefert für identische Bilder denselben Hash", async () => {
    const image = await gradientImage(320, 240, 90);
    const first = await computeDHash(image);
    const second = await computeDHash(image);
    expect(first).toBe(second);
    expect(first).toHaveLength(16);
  });

  it("bleibt bei leichter JPEG-Kompression nah am Original", async () => {
    const original = await gradientImage(400, 300, 92);
    const compressed = await sharp(original).jpeg({ quality: 70 }).toBuffer();
    const distance = hammingDistance(
      await computeDHash(original),
      await computeDHash(compressed),
    );
    expect(distance).toBeLessThanOrEqual(8);
  });
});

describe("EXIF-Strip", () => {
  it("entfernt Metadaten aus den WebP-Derivaten", async () => {
    const withExif = await sharp({
      create: {
        width: 900,
        height: 700,
        channels: 3,
        background: { r: 10, g: 20, b: 30 },
      },
    })
      .jpeg()
      .withMetadata({
        exif: {
          IFD0: {
            Copyright: "Caravamo-Test",
            ImageDescription: "GPS sollte entfernt werden",
          },
        },
      })
      .toBuffer();

    const processed = await processVehicleImage(withExif);
    const webpMeta = await sharp(processed.variants[2]?.webp).metadata();
    expect(webpMeta.exif).toBeUndefined();
    expect(processed.variants).toHaveLength(3);
    expect(processed.variants[0]?.width).toBeLessThanOrEqual(400);
    expect(processed.variants[1]?.width).toBeLessThanOrEqual(800);
    expect(processed.variants[2]?.width).toBeLessThanOrEqual(1600);
  });
});
