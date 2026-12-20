import { describe, expect, it } from "vitest";
import { getMediaUrl } from "@/lib/media-url";

describe("getMediaUrl", () => {
  it("setzt CDN-Basis und Schlüssel zusammen", () => {
    expect(
      getMediaUrl("vehicles/abc/thumb.webp", "https://cdn.caravamo.example/"),
    ).toBe("https://cdn.caravamo.example/vehicles/abc/thumb.webp");
  });

  it("lässt absolute und Blob-URLs unverändert", () => {
    expect(getMediaUrl("https://cdn.example/x.webp", "https://ignored")).toBe(
      "https://cdn.example/x.webp",
    );
    expect(getMediaUrl("blob:http://localhost/1")).toBe(
      "blob:http://localhost/1",
    );
  });

  it("wirft ohne CDN-URL", () => {
    expect(() => getMediaUrl("vehicles/abc/card.webp", "")).toThrow(
      /NEXT_PUBLIC_R2_PUBLIC_CDN_URL/,
    );
  });
});
