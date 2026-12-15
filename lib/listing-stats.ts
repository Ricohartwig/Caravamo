import { listOwnedVehicles, type OwnedVehicle } from "@/lib/owned-listings";
import { isSupabaseConfigured } from "@/utils/supabase/env";
import { createClient } from "@/utils/supabase/server";

export type StatsPeriod = "gesamt" | "7" | "30";

export type ListingPeriodStats = {
  id: string;
  title: string;
  status: string;
  viewCount: number;
  inquiryCount: number;
  saveCount: number;
};

export type OwnerListingStats = {
  period: StatsPeriod;
  viewsAreLifetime: boolean;
  totals: { views: number; inquiries: number; saves: number };
  listings: ListingPeriodStats[];
  topByViews: ListingPeriodStats[];
  topByInquiries: ListingPeriodStats[];
  topBySaves: ListingPeriodStats[];
};

const periodDays: Record<Exclude<StatsPeriod, "gesamt">, number> = {
  "7": 7,
  "30": 30,
};

export function parseStatsPeriod(value: string | string[] | undefined): StatsPeriod {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === "7" || raw === "30" || raw === "gesamt") {
    return raw;
  }
  return "gesamt";
}

export function periodSince(period: StatsPeriod, now = new Date()): string | null {
  if (period === "gesamt") {
    return null;
  }

  const since = new Date(now);
  since.setUTCDate(since.getUTCDate() - periodDays[period]);
  return since.toISOString();
}

export async function loadOwnerListingStats(userId: string, period: StatsPeriod = "gesamt"): Promise<OwnerListingStats> {
  const owned = await listOwnedVehicles(userId);
  const since = periodSince(period);
  const periodSignals = since ? await listingSignalsForPeriod(owned.map((vehicle) => vehicle.id), since) : null;

  const listings = owned.map((vehicle) => withPeriodSignals(vehicle, periodSignals));
  const totals = listings.reduce(
    (sum, listing) => ({
      views: sum.views + listing.viewCount,
      inquiries: sum.inquiries + listing.inquiryCount,
      saves: sum.saves + listing.saveCount,
    }),
    { views: 0, inquiries: 0, saves: 0 },
  );

  return {
    period,
    viewsAreLifetime: true,
    totals,
    listings,
    topByViews: topListings(listings, "viewCount"),
    topByInquiries: topListings(listings, "inquiryCount"),
    topBySaves: topListings(listings, "saveCount"),
  };
}

function withPeriodSignals(
  vehicle: OwnedVehicle,
  periodSignals: Map<string, { inquiries: number; saves: number }> | null,
): ListingPeriodStats {
  const signals = periodSignals?.get(vehicle.id);
  return {
    id: vehicle.id,
    title: vehicle.title,
    status: vehicle.status,
    viewCount: vehicle.viewCount,
    inquiryCount: signals?.inquiries ?? vehicle.inquiryCount,
    saveCount: signals?.saves ?? vehicle.saveCount,
  };
}

function topListings(listings: ListingPeriodStats[], key: "viewCount" | "inquiryCount" | "saveCount"): ListingPeriodStats[] {
  return [...listings]
    .filter((listing) => listing[key] > 0)
    .sort((left, right) => right[key] - left[key] || left.title.localeCompare(right.title, "de"))
    .slice(0, 5);
}

async function listingSignalsForPeriod(
  ids: string[],
  since: string,
): Promise<Map<string, { inquiries: number; saves: number }>> {
  const signals = new Map<string, { inquiries: number; saves: number }>();
  if (!isSupabaseConfigured() || ids.length === 0) {
    return signals;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("owner_listing_signals", {
    listing_ids: ids,
    since,
  });

  if (error || !Array.isArray(data)) {
    return signals;
  }

  for (const row of data) {
    if (!isRecord(row) || typeof row.vehicle_id !== "string") {
      continue;
    }

    signals.set(row.vehicle_id, {
      inquiries: readNumber(row.inquiries) ?? 0,
      saves: readNumber(row.saves) ?? 0,
    });
  }

  return signals;
}

function readNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) {
    return Number(value);
  }

  return null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
