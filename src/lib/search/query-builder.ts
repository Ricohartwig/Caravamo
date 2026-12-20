import { connection } from "next/server";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import {
  filtersToJson,
  sanitizeSearchFilters,
  type SearchFilters,
} from "@/lib/search/schema";
import type { Json } from "@/types/database";

export type SearchMedia = {
  thumb: string | null;
  card: string | null;
  full: string | null;
  alt: string | null;
  floorplan: boolean;
};

export type SearchHit = {
  id: string;
  slug: string;
  category: "motorhome" | "caravan" | "cabin" | "mobile_home";
  offerType: string | null;
  status: string | null;
  condition: string | null;
  make: string | null;
  series: string | null;
  model: string | null;
  title: string;
  priceCents: number | null;
  previousPriceCents: number | null;
  discountPercent: number | null;
  monthlyRateCents: number | null;
  vatMode: string | null;
  firstRegistration: string | null;
  modelYear: number | null;
  mileageKm: number | null;
  enginePowerKw: number | null;
  gvwKg: number | null;
  massKg: number | null;
  payloadKg: number | null;
  lengthCm: number | null;
  widthCm: number | null;
  heightCm: number | null;
  sleeps: number | null;
  beltSeats: number | null;
  bodyType: string | null;
  caravanType: string | null;
  axles: number | null;
  awningLengthCm: number | null;
  tempo100: boolean | null;
  hailDamage: boolean;
  accidentStatus: string | null;
  isExRental: boolean;
  availableFrom: string | null;
  bathType: string | null;
  bedTypes: string[];
  licenseHint: string | null;
  city: string | null;
  postalCode: string | null;
  distanceKm: number | null;
  dealerName: string | null;
  dealerSlug: string | null;
  trustBadge: string | null;
  ratingAvg: number | null;
  ratingCount: number | null;
  lat: number | null;
  lng: number | null;
  media: SearchMedia[];
  featureCodes: string[];
  qualityScore: number | null;
  hasRoundSeating: boolean;
  marketDeltaCents: number | null;
};

export type SearchResult = {
  total: number;
  page: number;
  pageSize: number;
  items: SearchHit[];
  facets: Record<string, Record<string, number>>;
  route: {
    from: { lat: number; lng: number };
    to: { lat: number; lng: number };
    corridorKm: number;
  } | null;
};

function num(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function str(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function normalizeHit(raw: Record<string, unknown>): SearchHit {
  const category = (str(raw.category) ?? "motorhome") as SearchHit["category"];
  const isCaravan = category === "caravan";
  const mediaRaw = Array.isArray(raw.media) ? raw.media : [];
  return {
    id: String(raw.id ?? ""),
    slug: String(raw.slug ?? ""),
    category,
    offerType: str(raw.offer_type),
    status: str(raw.status),
    condition: str(raw.condition),
    make: str(raw.make),
    series: str(raw.series),
    model: str(raw.model),
    title: str(raw.title) ?? "Fahrzeug",
    priceCents: num(raw.price_cents),
    previousPriceCents: num(raw.previous_price_cents),
    discountPercent: num(raw.discount_percent),
    monthlyRateCents: num(raw.monthly_rate_cents),
    vatMode: str(raw.vat_mode),
    firstRegistration: str(raw.first_registration),
    modelYear: num(raw.model_year),
    mileageKm: isCaravan ? null : num(raw.mileage_km),
    enginePowerKw: isCaravan ? null : num(raw.engine_power_kw),
    gvwKg: num(raw.gvw_kg),
    massKg: num(raw.mass_in_running_order_kg),
    payloadKg: num(raw.payload_kg),
    lengthCm: num(raw.length_cm),
    widthCm: num(raw.width_cm),
    heightCm: num(raw.height_cm),
    sleeps: num(raw.sleeps),
    beltSeats: isCaravan ? null : num(raw.belt_seats),
    bodyType: isCaravan ? null : str(raw.body_type),
    caravanType: isCaravan ? str(raw.caravan_type) : null,
    axles: isCaravan ? num(raw.axles) : null,
    awningLengthCm: isCaravan ? num(raw.awning_length_cm) : null,
    tempo100: isCaravan ? Boolean(raw.tempo_100) : null,
    hailDamage: Boolean(raw.hail_damage),
    accidentStatus: str(raw.accident_status),
    isExRental: Boolean(raw.is_ex_rental),
    availableFrom: str(raw.available_from),
    bathType: str(raw.bath_type),
    bedTypes: Array.isArray(raw.bed_types)
      ? raw.bed_types.filter((item): item is string => typeof item === "string")
      : [],
    licenseHint: str(raw.license_hint),
    city: str(raw.city),
    postalCode: str(raw.postal_code),
    distanceKm: num(raw.distance_km),
    dealerName: str(raw.dealer_name),
    dealerSlug: str(raw.dealer_slug),
    trustBadge: str(raw.trust_badge),
    ratingAvg: num(raw.rating_avg),
    ratingCount: num(raw.rating_count),
    lat: num(raw.lat),
    lng: num(raw.lng),
    media: mediaRaw.slice(0, 5).map((item) => {
      const row = (item ?? {}) as Record<string, unknown>;
      return {
        thumb: str(row.thumb),
        card: str(row.card),
        full: str(row.full),
        alt: str(row.alt),
        floorplan: Boolean(row.floorplan),
      };
    }),
    featureCodes: Array.isArray(raw.feature_codes)
      ? raw.feature_codes.filter((item): item is string => typeof item === "string")
      : [],
    qualityScore: num(raw.quality_score),
    hasRoundSeating: Boolean(raw.has_round_seating),
    marketDeltaCents: null,
  };
}

function withMarketPosition(
  items: SearchHit[],
  rawItems: Record<string, unknown>[],
) {
  return items.map((item, index) => {
    const raw = rawItems[index] ?? {};
    const peers = num(raw.market_peer_count) ?? 0;
    const avg = num(raw.market_avg_cents);
    if (peers < 3 || item.priceCents == null || avg == null) {
      return item;
    }
    return { ...item, marketDeltaCents: Math.round(item.priceCents - avg) };
  });
}

const EMPTY: SearchResult = {
  total: 0,
  page: 1,
  pageSize: 24,
  items: [],
  facets: {},
  route: null,
};

export async function runVehicleSearch(
  input: SearchFilters,
): Promise<SearchResult> {
  await connection();
  const filters = sanitizeSearchFilters(input);
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return EMPTY;
  }

  const page = filters.page ?? 1;
  const { data, error } = await supabase.rpc("search_vehicles", {
    filters: filtersToJson(filters) as Json,
    sort_key: filters.sort ?? "relevance",
    page,
    page_size: 24,
  });

  if (error || !data || typeof data !== "object") {
    return EMPTY;
  }

  const payload = data as Record<string, unknown>;
  const rawItems = (Array.isArray(payload.items) ? payload.items : []).map(
    (item) => (item ?? {}) as Record<string, unknown>,
  );
  const items = rawItems.map((item) => normalizeHit(item));

  return {
    total: num(payload.total) ?? items.length,
    page: num(payload.page) ?? page,
    pageSize: num(payload.pageSize) ?? 24,
    items: withMarketPosition(items, rawItems),
    facets: (payload.facets ?? {}) as Record<string, Record<string, number>>,
    route: (payload.route as SearchResult["route"]) ?? null,
  };
}
