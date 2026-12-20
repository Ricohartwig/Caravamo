import { connection } from "next/server";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import type { Database } from "@/types/database";

export type PublicVehicle =
  Database["public"]["Views"]["vehicles_public"]["Row"] & {
    bodyType: string | null;
    drivetrain: string | null;
    mileageKm: number | null;
    enginePowerKw: number | null;
    city: string | null;
    postalCode: string | null;
    lat: number | null;
    lng: number | null;
    featureCodes: string[];
    thumbKey: string | null;
    cardKey: string | null;
    fullKey: string | null;
    altText: string | null;
  };

export type BodyTypeCount = {
  key: string;
  label: string;
  href: string;
  count: number;
};

export type SearchFilters = {
  offer?: string;
  category?: string;
  body?: string;
  drivetrain?: string;
  make?: string;
  minPrice?: number;
  maxPrice?: number;
  maxGvw?: number;
  maxLength?: number;
  sleeps?: number;
  maxSleeps?: number;
  city?: string;
  zip?: string;
  radius?: number;
  profil?: string;
  slug?: string;
};

const BODY_TYPES: Array<Omit<BodyTypeCount, "count">> = [
  { key: "kastenwagen", label: "Kastenwagen", href: "/suche?body=kastenwagen" },
  {
    key: "urban_camper",
    label: "Urban Camper",
    href: "/suche?body=urban_camper",
  },
  {
    key: "teilintegriert",
    label: "Teilintegriert",
    href: "/suche?body=teilintegriert",
  },
  {
    key: "vollintegriert",
    label: "Vollintegriert",
    href: "/suche?body=vollintegriert",
  },
  { key: "alkoven", label: "Alkoven", href: "/suche?body=alkoven" },
  { key: "cabin", label: "Wohnkabine", href: "/suche?category=cabin" },
  { key: "caravan", label: "Wohnwagen", href: "/suche?category=caravan" },
  { key: "offroad", label: "Offroad / 4×4", href: "/suche?drivetrain=awd" },
];

function toNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function distanceKm(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
) {
  const toRad = (degrees: number) => (degrees * Math.PI) / 180;
  const earthKm = 6371;
  const dLat = toRad(toLat - fromLat);
  const dLng = toRad(toLng - fromLng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(fromLat)) * Math.cos(toRad(toLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * earthKm * Math.asin(Math.min(1, Math.sqrt(a)));
}

function matchesProfile(vehicle: PublicVehicle, profil: string) {
  const features = new Set(vehicle.featureCodes);
  switch (profil) {
    case "paar":
      return (vehicle.sleeps ?? 0) > 0 && (vehicle.sleeps ?? 0) <= 2;
    case "familie":
      return (vehicle.sleeps ?? 0) >= 4;
    case "hund":
      return (vehicle.sleeps ?? 0) >= 4;
    case "autark":
      return (
        features.has("solar") ||
        features.has("lithium") ||
        features.has("wechselrichter")
      );
    case "winter":
      return (
        features.has("dieselheizung") ||
        features.has("doppelboden") ||
        features.has("warmwasser_alde") ||
        features.has("gasheizung")
      );
    case "bike":
      return (
        features.has("fahrradtraeger") ||
        features.has("heckgarage") ||
        features.has("mover")
      );
    default:
      return true;
  }
}

async function loadVehicles(): Promise<PublicVehicle[]> {
  await connection();
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return [];
  }

  const { data: vehicles, error } = await supabase
    .from("vehicles_public")
    .select("*")
    .in("status", ["active", "sold"])
    .order("published_at", { ascending: false });

  if (error || !vehicles) {
    return [];
  }

  const ids = vehicles
    .map((vehicle) => vehicle.id)
    .filter((id): id is string => Boolean(id));

  const [
    { data: specs },
    { data: media },
    { data: locations },
    { data: features },
    { data: vehicleFeatures },
  ] = await Promise.all([
    ids.length
      ? supabase
          .from("motorhome_specs")
          .select(
            "vehicle_id, body_type, drivetrain, mileage_km, engine_power_kw",
          )
          .in("vehicle_id", ids)
      : Promise.resolve({ data: [] }),
    ids.length
      ? supabase
          .from("vehicle_media")
          .select(
            "vehicle_id, r2_key_thumb, r2_key_card, r2_key_full, alt_text, is_primary",
          )
          .in("vehicle_id", ids)
      : Promise.resolve({ data: [] }),
    supabase
      .from("locations_public")
      .select("id, city, postal_code, lat, lng"),
    supabase.from("features").select("id, code"),
    ids.length
      ? supabase
          .from("vehicle_features")
          .select("vehicle_id, feature_id")
          .in("vehicle_id", ids)
      : Promise.resolve({ data: [] }),
  ]);

  const specMap = new Map((specs ?? []).map((row) => [row.vehicle_id, row]));
  const mediaMap = new Map(
    (media ?? [])
      .filter((row) => row.is_primary)
      .map((row) => [row.vehicle_id, row]),
  );
  const locationMap = new Map(
    (locations ?? []).map((row) => [row.id, row]),
  );
  const featureCodeMap = new Map(
    (features ?? []).map((row) => [row.id, row.code]),
  );
  const vehicleFeatureMap = new Map<string, string[]>();
  for (const row of vehicleFeatures ?? []) {
    const code = featureCodeMap.get(row.feature_id);
    if (!code) {
      continue;
    }
    const current = vehicleFeatureMap.get(row.vehicle_id) ?? [];
    current.push(code);
    vehicleFeatureMap.set(row.vehicle_id, current);
  }

  return vehicles.map((vehicle) => {
    const spec = vehicle.id ? specMap.get(vehicle.id) : undefined;
    const image = vehicle.id ? mediaMap.get(vehicle.id) : undefined;
    const location = vehicle.location_id
      ? locationMap.get(vehicle.location_id)
      : undefined;
    return {
      ...vehicle,
      bodyType: spec?.body_type ?? null,
      drivetrain: spec?.drivetrain ?? null,
      mileageKm:
        vehicle.category === "caravan" ? null : (spec?.mileage_km ?? null),
      enginePowerKw:
        vehicle.category === "caravan" ? null : (spec?.engine_power_kw ?? null),
      city: location?.city ?? null,
      postalCode: location?.postal_code ?? null,
      lat: toNumber(location?.lat),
      lng: toNumber(location?.lng),
      featureCodes: vehicle.id
        ? (vehicleFeatureMap.get(vehicle.id) ?? [])
        : [],
      thumbKey: image?.r2_key_thumb ?? null,
      cardKey: image?.r2_key_card ?? null,
      fullKey: image?.r2_key_full ?? null,
      altText: image?.alt_text ?? vehicle.title,
    };
  });
}

export async function getHomepageCatalog() {
  const vehicles = await loadVehicles();
  const active = vehicles.filter((vehicle) => vehicle.status === "active");

  const bodyCounts: BodyTypeCount[] = BODY_TYPES.map((item) => ({
    ...item,
    count: active.filter((vehicle) => {
      if (item.key === "cabin") return vehicle.category === "cabin";
      if (item.key === "caravan") return vehicle.category === "caravan";
      if (item.key === "offroad") {
        return vehicle.drivetrain === "awd" || vehicle.bodyType === "4x4";
      }
      return vehicle.bodyType === item.key;
    }).length,
  }));

  return {
    vehicles,
    bodyCounts,
    newest: active.slice(0, 6),
    reduced: active
      .filter(
        (vehicle) =>
          vehicle.previous_price_cents != null &&
          vehicle.price_cents != null &&
          vehicle.previous_price_cents > vehicle.price_cents,
      )
      .slice(0, 6),
    offroad: active
      .filter(
        (vehicle) => vehicle.drivetrain === "awd" || vehicle.bodyType === "4x4",
      )
      .slice(0, 6),
  };
}

export async function searchVehicles(filters: SearchFilters) {
  const vehicles = await loadVehicles();
  const zip = filters.zip?.trim();
  const zipMatches = zip
    ? vehicles.filter((vehicle) => vehicle.postalCode?.startsWith(zip))
    : [];
  const origin = zipMatches.find(
    (vehicle) => vehicle.lat != null && vehicle.lng != null,
  );

  return vehicles.filter((vehicle) => {
    if (filters.slug && vehicle.slug !== filters.slug) return false;
    if (filters.offer && vehicle.offer_type !== filters.offer) return false;
    if (filters.category && vehicle.category !== filters.category) return false;
    if (filters.body && vehicle.bodyType !== filters.body) return false;
    if (filters.drivetrain && vehicle.drivetrain !== filters.drivetrain) {
      return false;
    }
    if (
      filters.make &&
      vehicle.make?.toLowerCase() !== filters.make.toLowerCase()
    ) {
      return false;
    }
    if (
      filters.minPrice &&
      (vehicle.price_cents == null ||
        vehicle.price_cents < filters.minPrice * 100)
    ) {
      return false;
    }
    if (
      filters.maxPrice &&
      vehicle.price_cents != null &&
      vehicle.price_cents > filters.maxPrice * 100
    ) {
      return false;
    }
    if (
      filters.maxGvw &&
      vehicle.gvw_kg != null &&
      vehicle.gvw_kg > filters.maxGvw
    ) {
      return false;
    }
    if (
      filters.maxLength &&
      vehicle.length_cm != null &&
      vehicle.length_cm > filters.maxLength
    ) {
      return false;
    }
    if (filters.sleeps && (vehicle.sleeps ?? 0) < filters.sleeps) return false;
    if (filters.maxSleeps && (vehicle.sleeps ?? 0) > filters.maxSleeps) {
      return false;
    }
    if (
      filters.city &&
      vehicle.city?.toLowerCase() !== filters.city.toLowerCase()
    ) {
      return false;
    }
    if (filters.profil && !matchesProfile(vehicle, filters.profil)) {
      return false;
    }
    if (zip) {
      const postalHit = vehicle.postalCode?.startsWith(zip) ?? false;
      if (filters.radius && origin?.lat != null && origin.lng != null) {
        if (vehicle.lat == null || vehicle.lng == null) {
          return false;
        }
        if (
          distanceKm(origin.lat, origin.lng, vehicle.lat, vehicle.lng) >
          filters.radius
        ) {
          return false;
        }
      } else if (!postalHit) {
        return false;
      }
    }
    return vehicle.status === "active" || vehicle.status === "sold";
  });
}

export async function getActiveAdCampaign() {
  await connection();
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return null;
  }
  const { data } = await supabase
    .from("ad_campaigns")
    .select("id, name, status, targeting_params")
    .eq("status", "active")
    .limit(1)
    .maybeSingle();
  return data;
}

export async function getPublicDealers() {
  await connection();
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return [];
  }
  const { data: dealers } = await supabase
    .from("organizations_public")
    .select("*")
    .order("name");
  const { data: locations } = await supabase
    .from("locations_public")
    .select("id, organization_id, city, services, name");
  const { data: vehicles } = await supabase
    .from("vehicles_public")
    .select("organization_id, make, status");

  return (dealers ?? []).map((dealer) => {
    const dealerLocations = (locations ?? []).filter(
      (location) => location.organization_id === dealer.id,
    );
    const dealerVehicles = (vehicles ?? []).filter(
      (vehicle) =>
        vehicle.organization_id === dealer.id && vehicle.status === "active",
    );
    return {
      ...dealer,
      cities: [
        ...new Set(
          dealerLocations
            .map((location) => location.city)
            .filter((city): city is string => Boolean(city)),
        ),
      ],
      services: [
        ...new Set(
          dealerLocations.flatMap((location) => location.services ?? []),
        ),
      ],
      makes: [
        ...new Set(
          dealerVehicles
            .map((vehicle) => vehicle.make)
            .filter((make): make is string => Boolean(make)),
        ),
      ],
      stockCount: dealerVehicles.length,
    };
  });
}

export async function getDealerBySlug(slug: string) {
  const dealers = await getPublicDealers();
  const dealer = dealers.find((item) => item.slug === slug);
  if (!dealer?.id) {
    return null;
  }
  await connection();
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return null;
  }
  const { data: locations } = await supabase
    .from("locations_public")
    .select("*")
    .eq("organization_id", dealer.id);
  const vehicles = (await loadVehicles()).filter(
    (vehicle) => vehicle.organization_id === dealer.id,
  );
  return { dealer, locations: locations ?? [], vehicles };
}

export async function getSystemStatus() {
  await connection();
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return [];
  }
  const { data } = await supabase
    .from("system_status")
    .select("component, status, checked_at")
    .order("component");
  return data ?? [];
}
