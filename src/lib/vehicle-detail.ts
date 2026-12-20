import { connection } from "next/server";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { getMediaUrl } from "@/lib/media-url";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

type VehicleRow = Database["public"]["Views"]["vehicles_public"]["Row"];
type MotorhomeSpecs = Database["public"]["Tables"]["motorhome_specs"]["Row"];
type CaravanSpecs = Database["public"]["Tables"]["caravan_specs"]["Row"];

export type VehicleMediaItem = {
  id: string;
  category: string;
  alt: string | null;
  thumbUrl: string | null;
  fullUrl: string | null;
  floorplan: boolean;
  widthPx: number | null;
  heightPx: number | null;
  gvaCompliant: boolean;
  isPrimary: boolean;
};

export type VehicleDetail = {
  vehicle: VehicleRow;
  motorhome: MotorhomeSpecs | null;
  caravan: CaravanSpecs | null;
  media: VehicleMediaItem[];
  features: Array<{ code: string; label: string; group: string }>;
  priceHistory: Array<{ priceCents: number; recordedAt: string }>;
  documents: Array<{ id: string; docType: string; label: string | null }>;
  dealer: {
    name: string;
    slug: string;
    trustBadge: string | null;
    ratingAvg: number | null;
    ratingCount: number;
    avgResponseMinutes: number | null;
  } | null;
  location: {
    name: string;
    street: string | null;
    postalCode: string | null;
    city: string;
    phone: string | null;
    salesHours: unknown;
    workshopHours: unknown;
    services: string[];
    storeCode: string | null;
    lat: number | null;
    lng: number | null;
  } | null;
  market: { peerCount: number; averageCents: number | null };
  similar: Array<{
    slug: string;
    title: string;
    priceCents: number | null;
    category: string | null;
  }>;
};

function mediaUrl(key: string | null) {
  if (!key) return null;
  try {
    return getMediaUrl(key);
  } catch {
    return null;
  }
}

function categoryFromTag(tag: string | null, alt: string | null) {
  const value = `${tag ?? ""} ${alt ?? ""}`.toLowerCase();
  if (value.includes("grundriss") || value.includes("floor")) return "grundriss";
  if (value.includes("mangel") || value.includes("detail")) return "maengel";
  if (value.includes("innen") || value.includes("interior")) return "innen";
  if (value.includes("fahrer") || value.includes("cab")) return "fahrerhaus";
  if (value.includes("bad") || value.includes("kueche") || value.includes("küche")) {
    return "bad";
  }
  if (value.includes("garage")) return "heckgarage";
  if (value.includes("video") || value.includes("360")) return "video";
  return "aussen";
}

export async function getVehicleDetail(slug: string): Promise<VehicleDetail | null> {
  await connection();
  const supabase = createPublicSupabaseClient();
  if (!supabase) return null;

  const { data: vehicle } = await supabase
    .from("vehicles_public")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!vehicle?.id || (vehicle.status !== "active" && vehicle.status !== "sold")) {
    return null;
  }

  const vehicleId = vehicle.id;
  const isCaravan = vehicle.category === "caravan";

  const [
    motorhomeResult,
    caravanResult,
    mediaResult,
    featureResult,
    featureCatalogResult,
    historyResult,
    dealerResult,
    locationResult,
    peersResult,
    similarResult,
  ] = await Promise.all([
    isCaravan
      ? Promise.resolve({ data: null })
      : supabase.from("motorhome_specs").select("*").eq("vehicle_id", vehicleId).maybeSingle(),
    isCaravan
      ? supabase.from("caravan_specs").select("*").eq("vehicle_id", vehicleId).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from("vehicle_media")
      .select("id, category_tag, alt_text, r2_key_thumb, r2_key_full, r2_key_card, width_px, height_px, gva_compliant, is_primary")
      .eq("vehicle_id", vehicleId)
      .order("sort_order"),
    supabase
      .from("vehicle_features")
      .select("feature_id")
      .eq("vehicle_id", vehicleId),
    supabase.from("features").select("id, code, label_de, group_key"),
    supabase
      .from("price_history")
      .select("price_cents, recorded_at")
      .eq("vehicle_id", vehicleId)
      .order("recorded_at"),
    vehicle.organization_id
      ? supabase
          .from("organizations")
          .select("name, slug, trust_badge, rating_avg, rating_count, avg_response_minutes")
          .eq("id", vehicle.organization_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    vehicle.location_id
      ? supabase
          .from("locations")
          .select("name, street, postal_code, city, phone, sales_hours, workshop_hours, services, store_code, geo_point")
          .eq("id", vehicle.location_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from("vehicles_public")
      .select("price_cents")
      .eq("category", vehicle.category ?? "motorhome")
      .eq("make", vehicle.make ?? "")
      .in("status", ["active", "sold"]),
    supabase
      .from("vehicles_public")
      .select("slug, title, price_cents, category, length_cm, bed_types")
      .eq("category", vehicle.category ?? "motorhome")
      .eq("status", "active")
      .neq("slug", slug)
      .limit(24),
  ]);

  const service = createServiceSupabaseClient();
  const documentsResult = service
    ? await service
        .from("vehicle_documents")
        .select("id, doc_type, label")
        .eq("vehicle_id", vehicleId)
    : { data: [] };

  const prices = (peersResult.data ?? [])
    .map((row) => row.price_cents)
    .filter((value): value is number => typeof value === "number");
  const baseBeds = new Set(vehicle.bed_types ?? []);
  const similar = (similarResult.data ?? [])
    .map((row) => {
      const price = row.price_cents ?? 0;
      const base = vehicle.price_cents ?? 0;
      const lengthOk =
        vehicle.length_cm == null ||
        row.length_cm == null ||
        Math.abs(row.length_cm - vehicle.length_cm) <= 80;
      const priceOk = base === 0 || Math.abs(price - base) / base <= 0.25;
      const beds = row.bed_types ?? [];
      const layoutOk =
        baseBeds.size === 0 || beds.some((bed) => baseBeds.has(bed));
      const score = Number(lengthOk) + Number(priceOk) + Number(layoutOk);
      return { row, score, lengthOk, priceOk };
    })
    .filter((item) => item.score >= 2 || item.lengthOk || item.priceOk)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((item) => item.row)
    .map((row) => ({
      slug: row.slug ?? "",
      title: row.title ?? "Fahrzeug",
      priceCents: row.price_cents,
      category: row.category,
    }));

  const featureCatalog = new Map(
    (featureCatalogResult.data ?? []).map((row) => [row.id, row]),
  );
  const features = (featureResult.data ?? []).flatMap((row) => {
    const item = featureCatalog.get(row.feature_id);
    return item
      ? [{ code: item.code, label: item.label_de, group: item.group_key }]
      : [];
  });

  return {
    vehicle,
    motorhome: isCaravan ? null : (motorhomeResult.data as MotorhomeSpecs | null),
    caravan: isCaravan ? (caravanResult.data as CaravanSpecs | null) : null,
    media: (mediaResult.data ?? []).map((item) => ({
      id: item.id,
      category: categoryFromTag(item.category_tag, item.alt_text),
      alt: item.alt_text,
      thumbUrl: mediaUrl(item.r2_key_thumb ?? item.r2_key_card),
      fullUrl: mediaUrl(item.r2_key_full ?? item.r2_key_card),
      floorplan: categoryFromTag(item.category_tag, item.alt_text) === "grundriss",
      widthPx: item.width_px,
      heightPx: item.height_px,
      gvaCompliant: item.gva_compliant,
      isPrimary: item.is_primary,
    })),
    features,
    priceHistory: (historyResult.data ?? []).map((row) => ({
      priceCents: row.price_cents,
      recordedAt: row.recorded_at,
    })),
    documents: (documentsResult.data ?? []).map((row) => ({
      id: row.id,
      docType: row.doc_type,
      label: row.label,
    })),
    dealer: dealerResult.data
      ? {
          name: dealerResult.data.name,
          slug: dealerResult.data.slug,
          trustBadge: dealerResult.data.trust_badge,
          ratingAvg: dealerResult.data.rating_avg,
          ratingCount: dealerResult.data.rating_count,
          avgResponseMinutes: dealerResult.data.avg_response_minutes,
        }
      : null,
    location: locationResult.data
      ? {
          name: locationResult.data.name,
          street: locationResult.data.street,
          postalCode: locationResult.data.postal_code,
          city: locationResult.data.city,
          phone: locationResult.data.phone,
          salesHours: locationResult.data.sales_hours,
          workshopHours: locationResult.data.workshop_hours,
          services: locationResult.data.services,
          storeCode: locationResult.data.store_code,
          lat: null,
          lng: null,
        }
      : null,
    market: {
      peerCount: prices.length,
      averageCents:
        prices.length >= 3
          ? Math.round(prices.reduce((sum, value) => sum + value, 0) / prices.length)
          : null,
    },
    similar,
  };
}
