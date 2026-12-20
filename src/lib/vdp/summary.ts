import { categoryLabel } from "@/lib/format";

export function fivePointSummary(vehicle: {
  category: string | null;
  condition: string | null;
  sleeps: number | null;
  gvwKg: number | null;
  lengthCm: number | null;
  priceLabel: string;
  city: string | null;
}): string[] {
  return [
    `${categoryLabel(vehicle.category)} in ${vehicle.condition === "new" ? "neuem" : "gebrauchtem"} Zustand.`,
    `${vehicle.sleeps ?? "–"} Schlafplätze, Länge ${vehicle.lengthCm ?? "–"} cm.`,
    `Zulässige Gesamtmasse ${vehicle.gvwKg ?? "–"} kg.`,
    `Angebotspreis ${vehicle.priceLabel}.`,
    vehicle.city ? `Standort ${vehicle.city}.` : "Standort auf Anfrage.",
  ];
}
