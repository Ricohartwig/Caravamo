"use client";

import { useId, useState } from "react";
import { Check } from "lucide-react";

export type FeatureTab = {
  id: string;
  label: string;
  items: string[];
};

export function ListingFeatureTabs({ tabs }: { tabs: FeatureTab[] }) {
  const groupId = useId();
  const available = tabs.filter((tab) => tab.items.length > 0);
  const [active, setActive] = useState(available[0]?.id ?? "");

  if (available.length === 0) {
    return null;
  }

  const current = available.find((tab) => tab.id === active) ?? available[0];

  return (
    <section aria-labelledby={`${groupId}-heading`} className="min-w-0">
      <h2 id={`${groupId}-heading`} className="font-display text-lg font-semibold tracking-tight">
        Ausstattung
      </h2>
      <div
        role="tablist"
        aria-label="Ausstattungsbereiche"
        className="mt-3 flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {available.map((tab) => {
          const selected = tab.id === current.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`${groupId}-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${groupId}-panel`}
              onClick={() => setActive(tab.id)}
              className={`relative shrink-0 px-3 py-2.5 text-sm font-semibold transition-colors ${
                selected ? "text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {tab.label}
              {selected ? (
                <span aria-hidden="true" className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-copper-dark" />
              ) : null}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`${groupId}-panel`}
        aria-labelledby={`${groupId}-${current.id}`}
        className="pt-4"
      >
        <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
          {current.items.map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm leading-6 text-ink">
              <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-pine" strokeWidth={2.4} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function buildFeatureTabs(values: Record<string, unknown>): FeatureTab[] {
  const highlights = collectHighlights(values);
  const technik = collectLabeled(values, [
    ["chassis", "Chassis"],
    ["power_ps", "Leistung", "PS"],
    ["fuel", "Kraftstoff"],
    ["transmission", "Getriebe"],
    ["drivetrain", "Antrieb"],
    ["emission_standard", "Abgasnorm"],
    ["emission_sticker", "Umweltplakette"],
    ["axle_count", "Achsen"],
    ["braked_tow_kg", "Anhängelast gebremst", "kg"],
    ["unbraked_tow_kg", "Anhängelast ungebremst", "kg"],
  ]);
  const komfort = collectLabeled(values, [
    ["sleeping_places", "Schlafplätze"],
    ["bed_types", "Bettentyp"],
    ["seating_group", "Sitzgruppe"],
    ["belted_seats", "Sitzplätze mit Gurt"],
    ["heating", "Heizung"],
    ["climate", "Klimatisierung"],
    ["fresh_water_l", "Frischwasser", "l"],
    ["waste_water_l", "Abwasser", "l"],
    ["toilet", "Toilette"],
    ["shower", "Dusche"],
    ["gas_capacity", "Gas-Kapazität"],
    ["gas_bottle_type", "Gasflaschenart"],
  ]);
  const sicherheit = [
    ...collectFlags(values, [
      ["has_crash_sensor", "Crash-Sensor"],
      ["service_record", "Scheckheftgepflegt"],
      ["speed_100", "100 km/h Zulassung"],
      ["waste_tank_heated", "Abwassertank isoliert/beheizt"],
    ]),
    ...collectLabeled(values, [
      ["brake_system", "Bremssystem"],
      ["next_inspection", "Nächste HU/AU"],
      ["next_gas_inspection", "Nächste Gasprüfung"],
    ]),
  ];
  const zubehoer = [
    ...collectFlags(values, [
      ["has_awning", "Markise"],
      ["has_bike_rack", "Fahrradträger"],
      ["has_tow_hitch", "Anhängerkupplung"],
      ["has_mover", "Mover"],
      ["has_air_suspension", "Luftfederung"],
      ["includes_porch", "Vorzelt inklusive"],
      ["has_solar", "Solaranlage"],
      ["has_inverter", "Wechselrichter"],
      ["has_dc_charger", "Ladebooster (DC-DC)"],
      ["has_kitchen_module", "Küchenmodul"],
      ["weight_adjusted", "Auf- oder abgelastet"],
    ]),
    ...collectLabeled(values, [
      ["jack_type", "Hubstützen"],
      ["battery_ah", "Aufbaubatterie", "Ah"],
      ["battery_type", "Batterietyp"],
      ["solar_wp", "Solarleistung", "Wp"],
      ["inverter_w", "Wechselrichter", "W"],
      ["connectivity", "Internet & Empfang"],
      ["tent_fabric", "Zeltstoff"],
      ["setup_minutes", "Aufbauzeit", "Min."],
    ]),
  ];

  return [
    { id: "highlights", label: "Highlights", items: highlights },
    { id: "technik", label: "Technik", items: technik },
    { id: "komfort", label: "Komfort", items: komfort },
    { id: "sicherheit", label: "Sicherheit", items: sicherheit },
    { id: "zubehoer", label: "Zubehör", items: zubehoer },
  ];
}

function collectHighlights(values: Record<string, unknown>): string[] {
  const items = [
    ...collectFlags(values, [
      ["has_awning", "Markise"],
      ["has_solar", "Solaranlage"],
      ["has_inverter", "Wechselrichter"],
      ["has_dc_charger", "Ladebooster"],
      ["has_bike_rack", "Fahrradträger"],
      ["has_tow_hitch", "Anhängerkupplung"],
      ["has_mover", "Mover"],
      ["has_air_suspension", "Luftfederung"],
      ["has_crash_sensor", "Crash-Sensor"],
      ["service_record", "Scheckheftgepflegt"],
      ["speed_100", "100 km/h Zulassung"],
      ["includes_porch", "Vorzelt inklusive"],
      ["waste_tank_heated", "Beheizter Abwassertank"],
      ["has_kitchen_module", "Küchenmodul"],
    ]),
  ];

  const body = readText(values.body_type);
  if (body) {
    items.unshift(body);
  }
  const beds = formatList(values.bed_types);
  if (beds) {
    items.push(`Bett: ${beds}`);
  }
  const heating = readText(values.heating);
  if (heating) {
    items.push(`Heizung: ${heating}`);
  }
  const climate = formatList(values.climate);
  if (climate) {
    items.push(`Klima: ${climate}`);
  }
  const connectivity = formatList(values.connectivity);
  if (connectivity) {
    items.push(connectivity);
  }

  return unique(items).slice(0, 16);
}

function collectFlags(values: Record<string, unknown>, fields: Array<[string, string]>): string[] {
  return fields.flatMap(([key, label]) => (values[key] === true ? [label] : []));
}

function collectLabeled(
  values: Record<string, unknown>,
  fields: Array<[string, string, string?]>,
): string[] {
  return fields.flatMap(([key, label, unit]) => {
    const formatted = formatValue(values[key], unit);
    return formatted ? [`${label}: ${formatted}`] : [];
  });
}

function formatValue(value: unknown, unit?: string): string | null {
  if (typeof value === "boolean") {
    return value ? "Ja" : null;
  }
  if (Array.isArray(value)) {
    return formatList(value);
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    const number = new Intl.NumberFormat("de-DE").format(value);
    return unit ? `${number} ${unit}` : number;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
      const [, y, m, d] = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed) ?? [];
      return d && m && y ? `${d}.${m}.${y}` : trimmed;
    }
    return unit ? `${trimmed} ${unit}` : trimmed;
  }
  return null;
}

function formatList(value: unknown): string | null {
  if (!Array.isArray(value)) {
    return null;
  }
  const items = value.filter((item): item is string => typeof item === "string" && item.trim() !== "");
  return items.length > 0 ? items.join(", ") : null;
}

function readText(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
}

function unique(items: string[]): string[] {
  return [...new Set(items)];
}
