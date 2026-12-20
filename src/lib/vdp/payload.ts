export type PayloadInput = {
  gvwKg: number | null;
  weighedActualKg: number | null;
  massInRunningOrderKg: number | null;
  adults: number;
  children: number;
  waterMode: "drive" | "full";
  waterFullLiters: number;
  bikes: number;
  awningOrSolarKg: number;
  luggageKg: number;
};

export type PayloadResult = {
  baseKg: number | null;
  baseSource: "weighed" | "running_order" | null;
  loadKg: number;
  remainingKg: number | null;
  overloaded: boolean;
};

const ADULT_KG = 75;
const CHILD_KG = 40;
const BIKE_KG = 15;
const DRIVE_WATER_LITERS = 20;

export function calculatePayload(input: PayloadInput): PayloadResult {
  const baseKg = input.weighedActualKg ?? input.massInRunningOrderKg;
  const baseSource =
    input.weighedActualKg != null
      ? "weighed"
      : input.massInRunningOrderKg != null
        ? "running_order"
        : null;
  const waterLiters =
    input.waterMode === "full" ? input.waterFullLiters : DRIVE_WATER_LITERS;
  const loadKg =
    input.adults * ADULT_KG +
    input.children * CHILD_KG +
    waterLiters +
    input.bikes * BIKE_KG +
    input.awningOrSolarKg +
    input.luggageKg;
  const remainingKg =
    input.gvwKg == null || baseKg == null ? null : input.gvwKg - baseKg - loadKg;

  return {
    baseKg,
    baseSource,
    loadKg,
    remainingKg,
    overloaded: remainingKg != null && remainingKg < 0,
  };
}
