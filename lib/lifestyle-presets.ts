import { blankFilters, searchHref, weightLimitKg, type VehicleFilters } from "@/lib/filters";

export const lifestyleTravelers = [
  { id: "paar", label: "Paar", hint: "Zu zweit unterwegs", sleepMin: 2 },
  { id: "familie", label: "Familie", hint: "Mit Kindern", sleepMin: 4 },
  { id: "solo", label: "Solo", hint: "Allein oder mit Hund", sleepMin: 2 },
  { id: "gruppe", label: "Gruppe", hint: "Freunde / Großfamilie", sleepMin: 5 },
] as const;

export const lifestyleBodies = [
  { id: "kastenwagen", label: "Kastenwagen", hint: "Kompakt & wendig", body: "Kastenwagen (Campervan)", type: "Wohnmobil" as const },
  { id: "teilintegriert", label: "Teilintegriert", hint: "Klassisches Wohnmobil", body: "Teilintegriert", type: "Wohnmobil" as const },
  { id: "alkoven", label: "Alkoven", hint: "Extra Schlafplatz oben", body: "Alkoven", type: "Wohnmobil" as const },
  { id: "wohnwagen", label: "Wohnwagen", hint: "Zugfahrzeug vorhanden", body: "", type: "Wohnwagen" as const },
  { id: "egal", label: "Egal / offen", hint: "Zeig mir alles Passende", body: "", type: "" as const },
] as const;

export const lifestyleWeights = [
  { id: "b35", label: "bis 3,5 t", hint: "Führerschein B / leichteres Zugfahrzeug", weightMax: weightLimitKg },
  { id: "over", label: "darüber ok", hint: "Gewicht ist zweitrangig", weightMax: null },
  { id: "egal", label: "Egal", hint: "Keine Vorgabe", weightMax: null },
] as const;

export const lifestyleUsages = [
  { id: "kurztrip", label: "Kurztrips", hint: "Wochenende & Urlaub" },
  { id: "langzeit", label: "Langzeit", hint: "Wochen bis Monate" },
  { id: "winter", label: "Winter", hint: "Heizung & Isolation" },
  { id: "autark", label: "Autark", hint: "Solar & Off-Grid" },
  { id: "alltag", label: "Alltag + Wochenende", hint: "Kompakt & alltagstauglich" },
] as const;

export const lifestyleBudgets = [
  { id: "bis25", label: "bis 25.000 €", priceMax: 25_000 },
  { id: "bis50", label: "bis 50.000 €", priceMax: 50_000 },
  { id: "bis80", label: "bis 80.000 €", priceMax: 80_000 },
  { id: "bis120", label: "bis 120.000 €", priceMax: 120_000 },
  { id: "offen", label: "Budget offen", priceMax: null },
] as const;

export const lifestyleExtras = [
  { id: "solar", label: "Solaranlage", filter: "solar" as const },
  { id: "inverter", label: "Wechselrichter", filter: "inverter" as const },
  { id: "awning", label: "Markise", filter: "awning" as const },
  { id: "heater", label: "Standheizung", filter: "heater" as const },
  { id: "hubbett", label: "Hubbett", filter: "bed" as const, bedValue: "Hubbett" },
  { id: "shower", label: "separate Dusche", filter: "shower" as const },
  { id: "toilet", label: "WC", filter: "toilet" as const },
  { id: "bike", label: "Fahrradträger", filter: "bike" as const },
] as const;

export type LifestyleTravelerId = (typeof lifestyleTravelers)[number]["id"];
export type LifestyleBodyId = (typeof lifestyleBodies)[number]["id"];
export type LifestyleWeightId = (typeof lifestyleWeights)[number]["id"];
export type LifestyleUsageId = (typeof lifestyleUsages)[number]["id"];
export type LifestyleBudgetId = (typeof lifestyleBudgets)[number]["id"];
export type LifestyleExtraId = (typeof lifestyleExtras)[number]["id"];

export type LifestyleAnswers = {
  traveler: LifestyleTravelerId | null;
  body: LifestyleBodyId | null;
  weight: LifestyleWeightId | null;
  usages: LifestyleUsageId[];
  budget: LifestyleBudgetId | null;
  extras: LifestyleExtraId[];
};

export const blankLifestyleAnswers = (): LifestyleAnswers => ({
  traveler: null,
  body: null,
  weight: null,
  usages: [],
  budget: null,
  extras: [],
});

export const lifestyleSteps = [
  { id: "traveler", title: "Wer reist?", subtitle: "Damit wir Schlafplätze und Aufbau besser einschätzen." },
  { id: "body", title: "Welcher Aufbau?", subtitle: "Nur eine Tendenz – du kannst später alles verfeinern." },
  { id: "weight", title: "Gewicht & Führerschein", subtitle: "3,5 t entscheiden oft über Führerschein und Zugfahrzeug." },
  { id: "usage", title: "Wie nutzt du ihn?", subtitle: "Mehrere Antworten möglich – Winter, Autarkie und Alltag." },
  { id: "budget", title: "Budget grob", subtitle: "Ein Rahmen hilft, ohne dich festzulegen." },
  { id: "extras", title: "Wichtige Ausstattung?", subtitle: "Optional – nur was dir wirklich wichtig ist." },
  { id: "result", title: "Dein Such-Preset", subtitle: "Wir haben Filter aus deinen Antworten gebaut." },
] as const;

export type LifestyleStepId = (typeof lifestyleSteps)[number]["id"];

export const namedLifestylePresets = [
  {
    id: "paar-van",
    label: "Paar · Van · 3,5 t",
    summary: "Kompakter Kastenwagen für zwei, Führerschein B.",
    answers: {
      traveler: "paar",
      body: "kastenwagen",
      weight: "b35",
      usages: ["kurztrip", "alltag"],
      budget: "bis80",
      extras: ["solar", "awning"],
    } satisfies LifestyleAnswers,
  },
  {
    id: "familie-alkoven",
    label: "Familie · Alkoven",
    summary: "Schlafplätze ab 4, Alkoven und Familien-tauglich.",
    answers: {
      traveler: "familie",
      body: "alkoven",
      weight: "egal",
      usages: ["kurztrip"],
      budget: "bis120",
      extras: ["shower", "toilet", "bike"],
    } satisfies LifestyleAnswers,
  },
  {
    id: "winter-autark",
    label: "Winter · Autark",
    summary: "Heizung, Solar und Wechselrichter für Off-Grid.",
    answers: {
      traveler: "paar",
      body: "egal",
      weight: "egal",
      usages: ["winter", "autark", "langzeit"],
      budget: "offen",
      extras: ["solar", "inverter", "heater"],
    } satisfies LifestyleAnswers,
  },
  {
    id: "b35-alltag",
    label: "Alltag · bis 3,5 t",
    summary: "Wochentags parkbar, am Wochenende raus.",
    answers: {
      traveler: "paar",
      body: "kastenwagen",
      weight: "b35",
      usages: ["alltag", "kurztrip"],
      budget: "bis50",
      extras: ["awning"],
    } satisfies LifestyleAnswers,
  },
] as const;

export type NamedLifestylePresetId = (typeof namedLifestylePresets)[number]["id"];

export function answersFromNamedPreset(id: NamedLifestylePresetId): LifestyleAnswers {
  const preset = namedLifestylePresets.find((entry) => entry.id === id);
  return preset
    ? { ...preset.answers, usages: [...preset.answers.usages], extras: [...preset.answers.extras] }
    : blankLifestyleAnswers();
}

export function filtersFromLifestyle(answers: LifestyleAnswers): VehicleFilters {
  const filters = blankFilters();
  const traveler = lifestyleTravelers.find((entry) => entry.id === answers.traveler);
  const body = lifestyleBodies.find((entry) => entry.id === answers.body);
  const weight = lifestyleWeights.find((entry) => entry.id === answers.weight);
  const budget = lifestyleBudgets.find((entry) => entry.id === answers.budget);

  if (traveler) filters.sleepMin = traveler.sleepMin;
  if (body) {
    filters.type = body.type;
    filters.body = body.body;
  }
  if (weight?.weightMax != null) filters.weightMax = weight.weightMax;
  if (budget?.priceMax != null) filters.priceMax = budget.priceMax;

  applyUsages(filters, answers);
  applyExtras(filters, answers);
  applySmartDefaults(filters, answers);
  return filters;
}

export function lifestyleSearchHref(answers: LifestyleAnswers, expand = true): string {
  const href = searchHref(filtersFromLifestyle(answers));
  if (!expand) return href;
  const joiner = href.includes("?") ? "&" : "?";
  return `${href}${joiner}erweitert=1&wizard=1`;
}

export function lifestyleSummaryLabels(answers: LifestyleAnswers): string[] {
  const labels: string[] = [];
  const traveler = lifestyleTravelers.find((entry) => entry.id === answers.traveler);
  const body = lifestyleBodies.find((entry) => entry.id === answers.body);
  const weight = lifestyleWeights.find((entry) => entry.id === answers.weight);
  const budget = lifestyleBudgets.find((entry) => entry.id === answers.budget);
  if (traveler) labels.push(traveler.label);
  if (body && body.id !== "egal") labels.push(body.label);
  if (weight && weight.id !== "egal") labels.push(weight.label);
  for (const usageId of answers.usages) {
    const usage = lifestyleUsages.find((entry) => entry.id === usageId);
    if (usage) labels.push(usage.label);
  }
  if (budget && budget.id !== "offen") labels.push(budget.label);
  for (const extraId of answers.extras) {
    const extra = lifestyleExtras.find((entry) => entry.id === extraId);
    if (extra) labels.push(extra.label);
  }
  return labels;
}

export function lifestylePresetId(answers: LifestyleAnswers): string {
  return [
    answers.traveler ?? "x",
    answers.body ?? "x",
    answers.weight ?? "x",
    answers.usages.slice().sort().join("+") || "x",
    answers.budget ?? "x",
    answers.extras.slice().sort().join("+") || "x",
  ].join("_").slice(0, 80);
}

function applyUsages(filters: VehicleFilters, answers: LifestyleAnswers): void {
  const usages = new Set(answers.usages);
  if (usages.has("winter")) filters.heater = true;
  if (usages.has("autark")) {
    filters.solar = true;
    filters.inverter = true;
  }
  if (usages.has("langzeit")) {
    filters.solar = true;
    filters.shower = true;
    filters.toilet = true;
  }
  if (usages.has("alltag") && filters.weightMax === null && answers.weight !== "over") {
    filters.weightMax = weightLimitKg;
  }
  if (usages.has("alltag") && answers.body === "kastenwagen" && filters.lengthMax === null) {
    filters.lengthMax = 650;
  }
}

function applyExtras(filters: VehicleFilters, answers: LifestyleAnswers): void {
  for (const extraId of answers.extras) {
    const extra = lifestyleExtras.find((entry) => entry.id === extraId);
    if (!extra) continue;
    if (extra.filter === "bed" && "bedValue" in extra) {
      filters.bed = extra.bedValue;
      continue;
    }
    if (extra.filter === "solar") filters.solar = true;
    if (extra.filter === "inverter") filters.inverter = true;
    if (extra.filter === "awning") filters.awning = true;
    if (extra.filter === "heater") filters.heater = true;
    if (extra.filter === "shower") filters.shower = true;
    if (extra.filter === "toilet") filters.toilet = true;
    if (extra.filter === "bike") filters.bike = true;
  }
}

function applySmartDefaults(filters: VehicleFilters, answers: LifestyleAnswers): void {
  if (answers.traveler === "familie" && !filters.body && answers.body === "egal") {
    filters.sleepMin = Math.max(filters.sleepMin ?? 0, 4);
  }
  if (answers.traveler === "solo" && answers.body === null) {
    filters.body = "Kastenwagen (Campervan)";
    filters.type = "Wohnmobil";
  }
  if (answers.traveler === "familie" && answers.body === "alkoven" && !filters.bed) {
    filters.bed = "Alkoven";
  }
}

export const listingSuitabilityChips = [
  {
    id: "paar",
    label: "Paar",
    descriptionHint: "Ideal für Paare – kompakte Grundrisse und zwei Schlafplätze.",
    recommend: ["sleeping_places", "bed_types", "gross_weight_kg"] as const,
    suggest: { sleeping_places: "2" },
  },
  {
    id: "familie",
    label: "Familie",
    descriptionHint: "Familiengeeignet – ausreichend Schlaf- und Sitzplätze.",
    recommend: ["sleeping_places", "bed_types", "belted_seats", "seating_group"] as const,
    suggest: { sleeping_places: "4" },
  },
  {
    id: "winter",
    label: "Winter",
    descriptionHint: "Wintertauglich – Heizung und isolierter Abwassertank.",
    recommend: ["heating", "waste_tank_heated", "climate"] as const,
    suggest: { waste_tank_heated: true },
  },
  {
    id: "autark",
    label: "Autark",
    descriptionHint: "Autarkie-Ausstattung mit Solar und Wechselrichter.",
    recommend: ["has_solar", "solar_wp", "has_inverter", "battery_ah", "battery_type"] as const,
    suggest: { has_solar: true, has_inverter: true },
  },
  {
    id: "b35",
    label: "bis 3,5 t",
    descriptionHint: "Unter 3,5 t zulässigem Gesamtgewicht – Führerschein B.",
    recommend: ["gross_weight_kg", "curb_weight_kg", "weight_adjusted"] as const,
    suggest: {} as Record<string, never>,
  },
] as const;

export type ListingSuitabilityId = (typeof listingSuitabilityChips)[number]["id"];
