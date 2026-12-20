export type LicenseClass = "B" | "B96" | "BE" | "C1" | "C" | "3";
export type Light = "green" | "yellow" | "red";

export type LicenseLight = {
  license: LicenseClass;
  light: Light;
  reason: string;
};

export type TowVehicle = {
  towCapacityBrakedKg: number | null;
  noseWeightKg: number | null;
  maxWeightKg: number | null;
  curbWeightKg: number | null;
  grossTrainWeightKg: number | null;
};

export function motorhomeLicenseLights(gvwKg: number | null): LicenseLight[] {
  const mass = gvwKg ?? Number.POSITIVE_INFINITY;
  return [
    {
      license: "B",
      light: mass <= 3500 ? "green" : "red",
      reason:
        mass <= 3500
          ? "Klasse B gilt in Deutschland bis 3.500 kg."
          : "Über 3.500 kg reicht Klasse B in Deutschland derzeit nicht.",
    },
    {
      license: "B96",
      light: "yellow",
      reason:
        "Code 96.02 / 4,25 t ist in Deutschland noch nicht umgesetzt. Aktuell gilt weiter 3.500 kg.",
    },
    {
      license: "BE",
      light: mass <= 3500 ? "green" : "red",
      reason: "BE erweitert die Anhängelast, nicht die zulässige Fahrzeugmasse.",
    },
    {
      license: "C1",
      light: mass <= 7500 ? "green" : "red",
      reason: "C1 gilt bis 7.500 kg.",
    },
    {
      license: "C",
      light: "green",
      reason: "Klasse C deckt Massen über 7.500 kg ab.",
    },
    {
      license: "3",
      light: mass <= 7500 ? "green" : "yellow",
      reason: "Die alte Klasse 3 ist kein Freibrief über 7.500 kg.",
    },
  ];
}

export function matchCaravanToTowVehicle(input: {
  caravanGvwKg: number | null;
  noseWeightKg: number | null;
  tow: TowVehicle;
}): {
  towOk: boolean;
  noseOk: boolean;
  trainOk: boolean;
  license: LicenseLight[];
} {
  const caravan = input.caravanGvwKg ?? 0;
  const towOk =
    input.tow.towCapacityBrakedKg != null &&
    caravan > 0 &&
    input.tow.towCapacityBrakedKg >= caravan;
  const noseOk =
    input.noseWeightKg == null ||
    input.tow.noseWeightKg == null ||
    input.tow.noseWeightKg >= input.noseWeightKg;
  const combination =
    (input.tow.curbWeightKg ?? input.tow.maxWeightKg ?? 0) + caravan;
  const trainOk =
    input.tow.grossTrainWeightKg == null ||
    combination <= input.tow.grossTrainWeightKg;
  const towMass = input.tow.maxWeightKg ?? input.tow.curbWeightKg ?? 0;
  const bLimit = towMass + caravan <= 3500;
  const b96Limit = towMass + caravan <= 4250;

  return {
    towOk,
    noseOk,
    trainOk,
    license: [
      {
        license: "B",
        light: towOk && noseOk && trainOk && bLimit ? "green" : "red",
        reason: bLimit
          ? "Gespann bleibt innerhalb der Klasse-B-Grenze von 3.500 kg."
          : "Gespann überschreitet 3.500 kg. Klasse B reicht nicht.",
      },
      {
        license: "B96",
        light: towOk && noseOk && trainOk && b96Limit ? "green" : "red",
        reason: "B96 erlaubt Gespanne bis 4.250 kg.",
      },
      {
        license: "BE",
        light: towOk && noseOk && trainOk ? "green" : "red",
        reason: towOk
          ? "BE ist möglich, wenn Anhängelast und Stützlast passen."
          : "Die Anhängelast des Zugfahrzeugs reicht nicht.",
      },
      {
        license: "C1",
        light: "yellow",
        reason: "C1 ist für Wohnwagen-Gespanne in der Regel nicht der passende Nachweis.",
      },
      {
        license: "C",
        light: "yellow",
        reason: "C ist für Wohnwagen-Gespanne in der Regel nicht der passende Nachweis.",
      },
      {
        license: "3",
        light: towOk && bLimit ? "green" : "yellow",
        reason: "Klasse 3 nur zusammen mit ausreichender Anhängelast bewerten.",
      },
    ],
  };
}
