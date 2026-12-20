import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getMediaUrl } from "@/lib/media-url";

describe("getMediaUrl", () => {
  it("setzt den CDN-Host vor den Objekt-Key", () => {
    expect(
      getMediaUrl("vehicles/abc/thumb.webp", "https://cdn.caravamo.example/"),
    ).toBe("https://cdn.caravamo.example/vehicles/abc/thumb.webp");
  });

  it("lässt absolute URLs unverändert", () => {
    expect(
      getMediaUrl("https://cdn.caravamo.example/logo.webp", "https://ignored"),
    ).toBe("https://cdn.caravamo.example/logo.webp");
  });

  it("wirft ohne Key", () => {
    expect(() => getMediaUrl("", "https://cdn.caravamo.example")).toThrow(
      /Key fehlt/,
    );
  });
});

describe("Architekturvorgaben", () => {
  it("behält images.unoptimized und nutzt kein Supabase Storage", () => {
    const nextConfig = readFileSync(
      path.resolve(__dirname, "../../next.config.ts"),
      "utf8",
    );
    expect(nextConfig).toMatch(/unoptimized:\s*true/);

    const files = [
      "src/lib/r2.ts",
      "src/app/api/media/upload/route.ts",
      "src/app/api/documents/upload/route.ts",
    ];
    for (const file of files) {
      const source = readFileSync(
        path.resolve(__dirname, "../..", file),
        "utf8",
      );
      expect(source).not.toMatch(/supabase\.storage/);
    }
  });
});
