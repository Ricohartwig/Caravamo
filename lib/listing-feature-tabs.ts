export type FeatureTab = {
  id: string;
  label: string;
  items: string[];
};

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
