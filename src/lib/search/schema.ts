import { z } from "zod";

export const MOTOR_FILTER_KEYS = [
  "body",
  "drivetrain",
  "chassis",
  "fuel",
  "emission",
  "badge",
  "transmission",
  "minKw",
  "maxKw",
  "minPs",
  "maxPs",
  "minCcm",
  "maxCcm",
  "timing",
  "maxKm",
  "minKm",
] as const;

export const CARAVAN_FILTER_KEYS = [
  "caravanType",
  "axles",
  "tempo100",
  "aks",
  "atc",
  "mover",
  "grpRoof",
  "grpWalls",
  "awning",
  "minAwning",
  "maxNose",
  "minBodyLength",
  "maxTotalLength",
] as const;

export const SORT_KEYS = [
  "relevance",
  "price_asc",
  "price_desc",
  "newest",
  "km_asc",
  "year_desc",
  "distance_asc",
  "length_asc",
  "payload_desc",
  "sleeps_desc",
  "gvw_asc",
  "discount_desc",
] as const;

export type SortKey = (typeof SORT_KEYS)[number];

const optionalText = z.string().trim().min(1).optional();
const optionalNumber = z.coerce.number().finite().optional();
const optionalFlag = z
  .union([z.literal("1"), z.literal("true"), z.literal("on"), z.boolean()])
  .optional()
  .transform((value) => value === true || value === "1" || value === "true" || value === "on");

const listParam = z
  .union([z.string(), z.array(z.string())])
  .optional()
  .transform((value) => {
    if (!value) return [] as string[];
    const raw = Array.isArray(value) ? value.join(",") : value;
    return raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  });

export const searchFilterSchema = z.object({
  offer: optionalText,
  category: optionalText,
  body: optionalText,
  caravanType: optionalText,
  profil: optionalText,
  available: optionalFlag,
  minPrice: optionalNumber,
  maxPrice: optionalNumber,
  maxRate: optionalNumber,
  reduced: optionalFlag,
  minDiscount: optionalNumber,
  vat: optionalText,
  condition: optionalText,
  maxAge: optionalNumber,
  max15: optionalFlag,
  yearFrom: optionalNumber,
  yearTo: optionalNumber,
  modelYear: optionalNumber,
  minKm: optionalNumber,
  maxKm: optionalNumber,
  maxOwners: optionalNumber,
  serviceBook: optionalFlag,
  accidentFree: optionalFlag,
  noHail: optionalFlag,
  noMoisture: optionalFlag,
  country: optionalText,
  zip: optionalText,
  radius: optionalNumber,
  state: optionalText,
  city: optionalText,
  routeFrom: optionalText,
  routeTo: optionalText,
  corridor: optionalNumber,
  make: optionalText,
  series: optionalText,
  maxLength: optionalNumber,
  maxWidth: optionalNumber,
  maxHeight: optionalNumber,
  minInterior: optionalNumber,
  maxGvw: optionalNumber,
  minPayload: optionalNumber,
  weighed: optionalFlag,
  uprating: optionalFlag,
  downrating: optionalFlag,
  license: optionalText,
  minTow: optionalNumber,
  maxNose: optionalNumber,
  minBelts: optionalNumber,
  sleeps: optionalNumber,
  maxSleeps: optionalNumber,
  isofix: optionalFlag,
  noConversion: optionalFlag,
  beds: optionalText,
  minBedLength: optionalNumber,
  bath: optionalText,
  wc: optionalText,
  fridge: optionalText,
  minFridge: optionalNumber,
  chassis: optionalText,
  drivetrain: optionalText,
  fuel: optionalText,
  emission: optionalText,
  badge: optionalText,
  transmission: optionalText,
  minKw: optionalNumber,
  maxKw: optionalNumber,
  minPs: optionalNumber,
  maxPs: optionalNumber,
  minCcm: optionalNumber,
  maxCcm: optionalNumber,
  timing: optionalText,
  axles: optionalNumber,
  tempo100: optionalFlag,
  aks: optionalFlag,
  atc: optionalFlag,
  mover: optionalFlag,
  grpRoof: optionalFlag,
  grpWalls: optionalFlag,
  awning: optionalFlag,
  minAwning: optionalNumber,
  minBodyLength: optionalNumber,
  maxTotalLength: optionalNumber,
  inverter: optionalFlag,
  dealerContract: optionalFlag,
  service: optionalText,
  features: listParam,
  exclude: listParam,
  solarMin: optionalNumber,
  batteryMin: optionalNumber,
  heating: optionalText,
  g607: optionalFlag,
  dampTest: optionalFlag,
  winter: optionalFlag,
  equipment: listParam,
  dealerTrust: optionalFlag,
  minRating: optionalNumber,
  warranty: optionalFlag,
  rentFrom: optionalText,
  rentTo: optionalText,
  sort: z.enum(SORT_KEYS).optional(),
  page: optionalNumber,
  view: optionalText,
  slug: optionalText,
});

export type SearchFilters = z.infer<typeof searchFilterSchema>;

export type RawSearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function parseSearchParams(params: RawSearchParams): SearchFilters {
  const flat: Record<string, string | string[] | undefined> = {};
  for (const [key, value] of Object.entries(params)) {
    if (key === "features" || key === "exclude" || key === "equipment") {
      flat[key] = value;
    } else {
      flat[key] = firstValue(value);
    }
  }
  const parsed = searchFilterSchema.safeParse(flat);
  const filters = parsed.success ? parsed.data : searchFilterSchema.parse({});
  return sanitizeSearchFilters(filters);
}

export function sanitizeSearchFilters(filters: SearchFilters): SearchFilters {
  const next: SearchFilters = { ...filters, features: [...filters.features], exclude: [...filters.exclude], equipment: [...filters.equipment] };

  if (next.radius != null) {
    next.radius = Math.min(500, Math.max(10, next.radius));
  }
  if (next.corridor != null) {
    next.corridor = Math.min(500, Math.max(10, next.corridor));
  }
  if (next.page != null) {
    next.page = Math.max(1, Math.floor(next.page));
  }

  if (next.category === "faltcaravan") {
    next.category = "caravan";
    next.caravanType = next.caravanType ?? "faltcaravan";
  }

  if (next.category === "caravan") {
    for (const key of MOTOR_FILTER_KEYS) {
      delete next[key];
    }
    if (next.sort === "km_asc") {
      next.sort = "relevance";
    }
  }

  if (next.category === "motorhome") {
    for (const key of CARAVAN_FILTER_KEYS) {
      delete next[key];
    }
  }

  if (next.category !== "caravan") {
    next.exclude = next.exclude.filter((item) => item !== "keine_einzelachse");
  }

  return next;
}

export function serializeSearchFilters(filters: SearchFilters): URLSearchParams {
  const clean = sanitizeSearchFilters(filters);
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(clean)) {
    if (value == null || value === "" || value === false) continue;
    if (Array.isArray(value)) {
      if (value.length > 0) params.set(key, value.join(","));
      continue;
    }
    if (value === true) {
      params.set(key, "1");
      continue;
    }
    params.set(key, String(value));
  }
  return params;
}

export function activeFilterEntries(filters: SearchFilters) {
  const params = serializeSearchFilters(filters);
  params.delete("sort");
  params.delete("page");
  params.delete("view");
  return [...params.entries()];
}

const CURATED_KEYS = new Set(["category", "make", "city", "body", "caravanType"]);

export function searchSeo(filters: SearchFilters) {
  const entries = activeFilterEntries(filters);
  const keys = entries.map(([key]) => key);
  const curated =
    keys.length === 0 ||
    (keys.length === 1 && CURATED_KEYS.has(keys[0] ?? ""));
  const canonicalParams = new URLSearchParams();
  if (curated && entries[0]) {
    canonicalParams.set(entries[0][0], entries[0][1]);
  } else {
    const category = entries.find(([key]) => key === "category");
    if (category) canonicalParams.set(category[0], category[1]);
  }
  const query = canonicalParams.toString();
  return {
    index: curated,
    robots: curated ? "index, follow" : "noindex, follow",
    canonicalPath: query ? `/suche?${query}` : "/suche",
  };
}

export function filtersToJson(filters: SearchFilters) {
  const clean = sanitizeSearchFilters(filters);
  return JSON.parse(JSON.stringify(clean)) as Record<string, unknown>;
}
