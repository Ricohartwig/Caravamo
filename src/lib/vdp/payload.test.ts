import { describe, expect, it } from "vitest";
import { calculatePayload } from "@/lib/vdp/payload";

describe("payload calculator", () => {
  it("bevorzugt das gewogene Ist-Gewicht", () => {
    const result = calculatePayload({
      gvwKg: 3500,
      weighedActualKg: 3000,
      massInRunningOrderKg: 2900,
      adults: 2,
      children: 0,
      waterMode: "drive",
      waterFullLiters: 100,
      bikes: 0,
      awningOrSolarKg: 0,
      luggageKg: 50,
    });
    expect(result.baseSource).toBe("weighed");
    expect(result.remainingKg).toBe(3500 - 3000 - 150 - 20 - 50);
    expect(result.overloaded).toBe(false);
  });

  it("warnt bei Überladung", () => {
    const result = calculatePayload({
      gvwKg: 3500,
      weighedActualKg: null,
      massInRunningOrderKg: 3300,
      adults: 4,
      children: 2,
      waterMode: "full",
      waterFullLiters: 100,
      bikes: 2,
      awningOrSolarKg: 40,
      luggageKg: 80,
    });
    expect(result.baseSource).toBe("running_order");
    expect(result.overloaded).toBe(true);
  });
});
