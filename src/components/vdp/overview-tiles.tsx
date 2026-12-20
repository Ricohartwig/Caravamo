import { formatKm, formatKw } from "@/lib/format";
import { labelForValue } from "@/lib/search/labels";
import { displayValue } from "@/lib/vdp/labels";
import type { VehicleDetail } from "@/lib/vehicle-detail";

export function overviewTiles(detail: VehicleDetail) {
  const vehicle = detail.vehicle;
  if (vehicle.category === "caravan") {
    return [
      ["Typ", displayValue(detail.caravan?.caravan_type ?? "wohnwagen")],
      ["Achsen", detail.caravan?.axles === 1 ? "1 Achse" : `${detail.caravan?.axles ?? "–"} Achsen`],
      ["zGG", `${vehicle.gvw_kg ?? "–"} kg`],
      ["Leergewicht", `${vehicle.mass_in_running_order_kg ?? "–"} kg`],
      ["Länge", `${vehicle.length_cm ?? "–"} cm`],
      ["Umlaufmaß", `${detail.caravan?.awning_length_cm ?? "–"} cm`],
      ["Schlafplätze", String(vehicle.sleeps ?? "–")],
      ["100 km/h", detail.caravan?.tempo_100 ? "ja" : "nein"],
    ] as const;
  }
  return [
    ["Aufbau", detail.motorhome?.body_type ? labelForValue(detail.motorhome.body_type) : "–"],
    ["Kilometer", formatKm(detail.motorhome?.mileage_km) ?? "–"],
    ["Leistung", formatKw(detail.motorhome?.engine_power_kw) ?? "–"],
    ["zGG", `${vehicle.gvw_kg ?? "–"} kg`],
    ["Länge", `${vehicle.length_cm ?? "–"} cm`],
    ["Schlafplätze", String(vehicle.sleeps ?? "–")],
    ["Gurtplätze", String(detail.motorhome?.belt_seats ?? "–")],
    ["Getriebe", displayValue(detail.motorhome?.transmission)],
  ] as const;
}

export function OverviewTiles({ detail }: { detail: VehicleDetail }) {
  return (
    <section className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Schnellüberblick">
      {overviewTiles(detail).map(([label, value]) => (
        <div key={label} className="border-border rounded-xl border p-3">
          <p className="text-muted-foreground text-sm">{label}</p>
          <p className="font-medium tabular-nums" data-numeric>
            {value}
          </p>
        </div>
      ))}
    </section>
  );
}
