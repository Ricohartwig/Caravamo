import { describe, expect, it } from "vitest";
import {
  matchCaravanToTowVehicle,
  motorhomeLicenseLights,
} from "@/lib/vdp/license";

describe("license lights", () => {
  it("setzt Klasse B bei 3.500 kg auf grün und darüber auf rot", () => {
    expect(motorhomeLicenseLights(3500).find((item) => item.license === "B")?.light).toBe(
      "green",
    );
    expect(motorhomeLicenseLights(3850).find((item) => item.license === "B")?.light).toBe(
      "red",
    );
    expect(motorhomeLicenseLights(3850).find((item) => item.license === "B96")?.light).toBe(
      "yellow",
    );
  });

  it("gleicht einen Wohnwagen mit dem gespeicherten Zugfahrzeug ab", () => {
    const match = matchCaravanToTowVehicle({
      caravanGvwKg: 1500,
      noseWeightKg: 100,
      tow: {
        towCapacityBrakedKg: 2000,
        noseWeightKg: 90,
        maxWeightKg: 2200,
        curbWeightKg: 1580,
        grossTrainWeightKg: 4200,
      },
    });
    expect(match.towOk).toBe(true);
    expect(match.noseOk).toBe(false);
    expect(match.license.find((item) => item.license === "BE")?.light).toBe("red");
  });
});
