import { describe, expect, it } from "vitest";
import { envkvMode } from "@/lib/vdp/envkv";
import { findGvwPlausibilityWarnings } from "@/lib/vdp/plausibility";

describe("plausibility and envkv", () => {
  it("warnt wenn die Beschreibung 4 t nennt und das Datenfeld 3500 kg sagt", () => {
    const warnings = findGvwPlausibilityWarnings(
      "Zulässige Masse 4 t, gepflegter Zustand.",
      3500,
    );
    expect(warnings).toHaveLength(1);
    expect(warnings[0]?.message).toContain("3.500");
  });

  it("trennt M1_PKW-Neuwagen von M1_SA", () => {
    expect(envkvMode("M1_PKW", "new")).toBe("wltp");
    expect(envkvMode("M1_PKW", "used")).toBe("none");
    expect(envkvMode("M1_SA", "used")).toBe("exception");
    expect(envkvMode("SE", "used")).toBe("exception");
  });
});
