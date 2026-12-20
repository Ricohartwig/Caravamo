import { connection } from "next/server";
import { publicEnv } from "@/lib/env";
import { formatEuroFromCents } from "@/lib/format";
import { getMediaUrl } from "@/lib/media-url";
import { createPublicSupabaseClient } from "@/lib/supabase/public";

export const GVA_MIN_WIDTH = 800;
export const GVA_MIN_HEIGHT = 600;

export type CanonicalMedia = {
  url: string | null;
  widthPx: number | null;
  heightPx: number | null;
  gvaCompliant: boolean;
  isPrimary: boolean;
};

export type CanonicalListingInput = {
  id: string;
  slug: string;
  category: string | null;
  status: string | null;
  condition: string | null;
  make: string | null;
  model: string | null;
  title: string | null;
  description: string | null;
  priceCents: number | null;
  vin: string | null;
  modelYear: number | null;
  firstRegistration: string | null;
  mileageKm: number | null;
  storeCode: string | null;
  media: CanonicalMedia[];
};

export type CanonicalListing = {
  id: string;
  slug: string;
  vin: string | null;
  title: string;
  description: string;
  link: string;
  imageLink: string | null;
  additionalImageLinks: string[];
  price: string | null;
  priceCents: number | null;
  priceLabel: string;
  availability: "in_stock" | "out_of_stock";
  availabilityLabel: string;
  condition: "new" | "used";
  brand: string;
  model: string;
  year: number | null;
  mileage: string | null;
  mileageKm: number | null;
  storeCode: string | null;
  vehicleFulfillment: "in_store";
  category: string | null;
  sold: boolean;
  images: string[];
};

function mediaUrl(key: string | null | undefined) {
  if (!key) return null;
  try {
    return getMediaUrl(key);
  } catch {
    return null;
  }
}

export function appBaseUrl() {
  return (publicEnv.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

export function canonicalVdpUrl(slug: string) {
  return `${appBaseUrl()}/fahrzeug/${slug}`;
}

export function formatGvaPrice(priceCents: number | null) {
  if (priceCents == null) return null;
  return `${(priceCents / 100).toFixed(2)} EUR`;
}

export function listingYear(modelYear: number | null, firstRegistration: string | null) {
  if (modelYear != null) return modelYear;
  if (firstRegistration && /^\d{4}/.test(firstRegistration)) {
    return Number(firstRegistration.slice(0, 4));
  }
  return null;
}

export function isGvaImage(media: CanonicalMedia) {
  return (
    media.gvaCompliant &&
    (media.widthPx ?? 0) >= GVA_MIN_WIDTH &&
    (media.heightPx ?? 0) >= GVA_MIN_HEIGHT &&
    Boolean(media.url)
  );
}

export function buildCanonicalListing(input: CanonicalListingInput): CanonicalListing {
  const sold = input.status === "sold";
  const isCaravan = input.category === "caravan";
  const compliant = input.media.filter(isGvaImage);
  const primary = compliant.find((item) => item.isPrimary) ?? compliant[0] ?? null;
  const additional = compliant
    .filter((item) => item.url && item.url !== primary?.url)
    .map((item) => item.url as string);
  const mileageKm = isCaravan ? null : input.mileageKm;
  const images = [primary?.url, ...additional].filter((item): item is string => Boolean(item));

  return {
    id: input.id,
    slug: input.slug,
    vin: input.vin,
    title: input.title ?? "Fahrzeug",
    description: input.description ?? input.title ?? "Fahrzeug",
    link: canonicalVdpUrl(input.slug),
    imageLink: primary?.url ?? null,
    additionalImageLinks: additional,
    price: formatGvaPrice(input.priceCents),
    priceCents: input.priceCents,
    priceLabel: formatEuroFromCents(input.priceCents),
    availability: sold ? "out_of_stock" : "in_stock",
    availabilityLabel: sold ? "Verkauft" : "Verfügbar",
    condition: input.condition === "new" ? "new" : "used",
    brand: input.make ?? "",
    model: input.model ?? "",
    year: listingYear(input.modelYear, input.firstRegistration),
    mileage: mileageKm == null ? null : `${mileageKm} km`,
    mileageKm,
    storeCode: input.storeCode,
    vehicleFulfillment: "in_store",
    category: input.category,
    sold,
    images,
  };
}

export async function loadCanonicalListings(options?: { slug?: string }) {
  await connection();
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [] as CanonicalListing[];

  let query = supabase
    .from("vehicles_public")
    .select(
      "id, slug, category, status, condition, make, model, title, description, price_cents, vin, model_year, first_registration, location_id",
    )
    .in("status", ["active", "sold"]);
  if (options?.slug) query = query.eq("slug", options.slug);

  const { data: vehicles } = await query;
  const rows = vehicles ?? [];
  const ids = rows.map((row) => row.id).filter((id): id is string => Boolean(id));
  const locationIds = [
    ...new Set(rows.map((row) => row.location_id).filter((id): id is string => Boolean(id))),
  ];
  const motorhomeIds = rows
    .filter((row) => row.category !== "caravan" && row.id)
    .map((row) => row.id as string);

  const [mediaResult, locationResult, mileageResult] = await Promise.all([
    ids.length
      ? supabase
          .from("vehicle_media")
          .select("vehicle_id, r2_key_full, r2_key_card, width_px, height_px, gva_compliant, is_primary, sort_order")
          .in("vehicle_id", ids)
          .order("sort_order")
      : Promise.resolve({ data: [] }),
    locationIds.length
      ? supabase.from("locations").select("id, store_code").in("id", locationIds)
      : Promise.resolve({ data: [] }),
    motorhomeIds.length
      ? supabase.from("motorhome_specs").select("vehicle_id, mileage_km").in("vehicle_id", motorhomeIds)
      : Promise.resolve({ data: [] }),
  ]);

  const mediaByVehicle = new Map<string, CanonicalMedia[]>();
  for (const item of mediaResult.data ?? []) {
    const list = mediaByVehicle.get(item.vehicle_id) ?? [];
    list.push({
      url: mediaUrl(item.r2_key_full ?? item.r2_key_card),
      widthPx: item.width_px,
      heightPx: item.height_px,
      gvaCompliant: item.gva_compliant,
      isPrimary: item.is_primary,
    });
    mediaByVehicle.set(item.vehicle_id, list);
  }
  const storeByLocation = new Map(
    (locationResult.data ?? []).map((row) => [row.id, row.store_code]),
  );
  const mileageByVehicle = new Map(
    (mileageResult.data ?? []).map((row) => [row.vehicle_id, row.mileage_km]),
  );

  return rows.flatMap((row) => {
    if (!row.id || !row.slug) return [];
    return [
      buildCanonicalListing({
        id: row.id,
        slug: row.slug,
        category: row.category,
        status: row.status,
        condition: row.condition,
        make: row.make,
        model: row.model,
        title: row.title,
        description: row.description,
        priceCents: row.price_cents,
        vin: row.vin,
        modelYear: row.model_year,
        firstRegistration: row.first_registration,
        mileageKm: row.category === "caravan" ? null : (mileageByVehicle.get(row.id) ?? null),
        storeCode: row.location_id ? (storeByLocation.get(row.location_id) ?? null) : null,
        media: mediaByVehicle.get(row.id) ?? [],
      }),
    ];
  });
}

export function canonicalFromVehicleDetail(detail: {
  vehicle: {
    id: string | null;
    slug: string | null;
    category: string | null;
    status: string | null;
    condition: string | null;
    make: string | null;
    model: string | null;
    title: string | null;
    description: string | null;
    price_cents: number | null;
    vin: string | null;
    model_year: number | null;
    first_registration: string | null;
  };
  motorhome: { mileage_km: number | null } | null;
  media: Array<{
    fullUrl: string | null;
    widthPx?: number | null;
    heightPx?: number | null;
    gvaCompliant?: boolean;
    isPrimary?: boolean;
  }>;
  location: { storeCode?: string | null } | null;
}): CanonicalListing | null {
  if (!detail.vehicle.id || !detail.vehicle.slug) return null;
  return buildCanonicalListing({
    id: detail.vehicle.id,
    slug: detail.vehicle.slug,
    category: detail.vehicle.category,
    status: detail.vehicle.status,
    condition: detail.vehicle.condition,
    make: detail.vehicle.make,
    model: detail.vehicle.model,
    title: detail.vehicle.title,
    description: detail.vehicle.description,
    priceCents: detail.vehicle.price_cents,
    vin: detail.vehicle.vin,
    modelYear: detail.vehicle.model_year,
    firstRegistration: detail.vehicle.first_registration,
    mileageKm: detail.vehicle.category === "caravan" ? null : (detail.motorhome?.mileage_km ?? null),
    storeCode: detail.location?.storeCode ?? null,
    media: detail.media.map((item, index) => ({
      url: item.fullUrl,
      widthPx: item.widthPx ?? null,
      heightPx: item.heightPx ?? null,
      gvaCompliant: item.gvaCompliant ?? false,
      isPrimary: item.isPrimary ?? index === 0,
    })),
  });
}
