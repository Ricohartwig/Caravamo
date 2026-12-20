import { describe, expect, it } from "vitest";
import sharp from "sharp";
import { evaluateGvaCompliance } from "@/lib/media-constants";
import { computeDHash, hammingDistance } from "@/lib/media-hash";
import { processVehicleImage } from "@/lib/media-processor";

async function sampleJpeg(width: number, height: number, quality = 90) {
  return sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r: 27, g: 67, b: 50 },
    },
  })
    .jpeg({ quality })
    .toBuffer();
}

describe("GVA-Flag", () => {
  it("markiert 800x600 als tauglich und kleinere Bilder als unzureichend", () => {
    expect(evaluateGvaCompliance(800, 600).gvaCompliant).toBe(true);
    expect(evaluateGvaCompliance(799, 600).gvaCompliant).toBe(false);
    expect(evaluateGvaCompliance(800, 599).warning).toMatch(
      /Auflösung zu gering/,
    );
  });

  it("setzt gva_compliant beim Verarbeiten", async () => {
    const large = await processVehicleImage(await sampleJpeg(800, 600));
    const small = await processVehicleImage(await sampleJpeg(640, 480));
    expect(large.gvaCompliant).toBe(true);
    expect(small.gvaCompliant).toBe(false);
    expect(small.gvaWarning).toMatch(/800×600/);
  });
});

describe("dHash", () => {
  it("liefert für identische Bilder denselben Hash", async () => {
    const image = await sampleJpeg(900, 700);
    const first = await computeDHash(image);
    const second = await computeDHash(image);
    expect(first).toBe(second);
    expect(first).toHaveLength(16);
  });

  it("bleibt bei leichter Kompression nah am Original", async () => {
    const original = await sampleJpeg(900, 700, 92);
    const compressed = await sharp(original).jpeg({ quality: 70 }).toBuffer();
    const distance = hammingDistance(
      await computeDHash(original),
      await computeDHash(compressed),
    );
    expect(distance).toBeLessThanOrEqual(8);
  });
});
