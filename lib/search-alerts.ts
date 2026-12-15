import { parseStoredFilters, searchHref } from "@/lib/filters";
import { isMailConfigured } from "@/lib/mail";
import { searchOfferPageWithClient, type OfferCard } from "@/lib/published-listings";
import { mailFavoritePriceDrops, mailSearchAlert } from "@/lib/search-alert-mail";
import { createAdminClient, isServiceRoleConfigured } from "@/utils/supabase/admin";
import { isSupabaseConfigured } from "@/utils/supabase/env";

export const searchAlertMatchLimit = 80;
export const searchAlertCooldownMs = 6 * 60 * 60 * 1000;

export type SearchMatchSnap = {
  id: string;
  price: number;
  title: string;
};

export type SearchAlertDiff = {
  newer: SearchMatchSnap[];
  drops: Array<SearchMatchSnap & { previousPrice: number }>;
};

export type FavoritePriceDrop = {
  userId: string;
  vehicleId: string;
  title: string;
  price: number;
  previousPrice: number;
};

export type SearchAlertRunResult = {
  searchesChecked: number;
  searchMails: number;
  favoriteMails: number;
  baselines: number;
  skippedCooldown: number;
  errors: number;
};

type AlertSearchRow = {
  id: string;
  user_id: string;
  name: string;
  filters: unknown;
  last_count: number;
  alert_new_offers: boolean;
  alert_price_drops: boolean;
  last_notified_at: string | null;
  match_snapshot: unknown;
};

export function parseMatchSnapshot(value: unknown): SearchMatchSnap[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((row) => {
    if (!isRecord(row) || typeof row.id !== "string") {
      return [];
    }
    const price = readNumber(row.price);
    if (price === null) {
      return [];
    }
    return [
      {
        id: row.id,
        price,
        title: typeof row.title === "string" && row.title.trim() ? row.title.trim() : "Angebot",
      },
    ];
  });
}

export function snapshotFromOffers(offers: OfferCard[]): SearchMatchSnap[] {
  return offers.map((offer) => ({
    id: offer.id,
    price: offer.price,
    title: offer.title,
  }));
}

export function diffSearchMatches(
  previous: SearchMatchSnap[],
  current: SearchMatchSnap[],
  options: { newOffers: boolean; priceDrops: boolean },
): SearchAlertDiff {
  const previousPrices = new Map(previous.map((item) => [item.id, item.price]));
  const newer = options.newOffers ? current.filter((item) => !previousPrices.has(item.id)) : [];
  const drops = options.priceDrops
    ? current.flatMap((item) => {
        const oldPrice = previousPrices.get(item.id);
        if (oldPrice === undefined || item.price >= oldPrice) {
          return [];
        }
        return [{ ...item, previousPrice: oldPrice }];
      })
    : [];

  return { newer, drops };
}

export function hasAlertDiff(diff: SearchAlertDiff): boolean {
  return diff.newer.length > 0 || diff.drops.length > 0;
}

export async function runSearchAlerts(now = new Date()): Promise<SearchAlertRunResult> {
  const result: SearchAlertRunResult = {
    searchesChecked: 0,
    searchMails: 0,
    favoriteMails: 0,
    baselines: 0,
    skippedCooldown: 0,
    errors: 0,
  };

  if (!isSupabaseConfigured() || !isServiceRoleConfigured() || !isMailConfigured()) {
    return result;
  }

  const admin = createAdminClient();
  const { data: rows, error } = await admin
    .from("saved_searches")
    .select("id, user_id, name, filters, last_count, alert_new_offers, alert_price_drops, last_notified_at, match_snapshot")
    .eq("alert_enabled", true)
    .order("created_at", { ascending: true });

  if (error || !Array.isArray(rows)) {
    result.errors += 1;
    return result;
  }

  const emailCache = new Map<string, string | null>();

  for (const raw of rows) {
    if (!isAlertSearchRow(raw)) {
      continue;
    }

    result.searchesChecked += 1;
    try {
      const filters = parseStoredFilters(raw.filters);
      const page = await searchOfferPageWithClient(admin, filters, 1, "neueste", searchAlertMatchLimit);
      const current = snapshotFromOffers(page.offers);
      const previous = parseMatchSnapshot(raw.match_snapshot);

      if (previous.length === 0) {
        await admin
          .from("saved_searches")
          .update({
            match_snapshot: current,
            last_count: page.total,
          })
          .eq("id", raw.id);
        result.baselines += 1;
        continue;
      }

      const diff = diffSearchMatches(previous, current, {
        newOffers: raw.alert_new_offers !== false,
        priceDrops: raw.alert_price_drops !== false,
      });

      if (!hasAlertDiff(diff)) {
        await admin
          .from("saved_searches")
          .update({
            match_snapshot: current,
            last_count: page.total,
          })
          .eq("id", raw.id);
        continue;
      }

      if (raw.last_notified_at) {
        const last = new Date(raw.last_notified_at).getTime();
        if (Number.isFinite(last) && now.getTime() - last < searchAlertCooldownMs) {
          // Snapshot unverändert lassen, damit der Diff nach dem Cooldown erhalten bleibt.
          result.skippedCooldown += 1;
          continue;
        }
      }

      const email = await userEmail(admin, raw.user_id, emailCache);
      if (!email) {
        result.errors += 1;
        continue;
      }

      const sent = await mailSearchAlert({
        email,
        searchName: raw.name,
        searchHref: searchHref(filters),
        diff,
      });
      if (!sent) {
        result.errors += 1;
        continue;
      }

      await admin
        .from("saved_searches")
        .update({
          match_snapshot: current,
          last_count: page.total,
          last_notified_at: now.toISOString(),
        })
        .eq("id", raw.id);
      result.searchMails += 1;
    } catch {
      result.errors += 1;
    }
  }

  try {
    const favoriteMails = await processFavoritePriceDrops(admin, now, emailCache);
    result.favoriteMails += favoriteMails.sent;
    result.errors += favoriteMails.errors;
  } catch {
    result.errors += 1;
  }

  return result;
}

async function processFavoritePriceDrops(
  admin: ReturnType<typeof createAdminClient>,
  now: Date,
  emailCache: Map<string, string | null>,
): Promise<{ sent: number; errors: number }> {
  const outcome = { sent: 0, errors: 0 };
  const { data, error } = await admin.from("favorites").select(
    "user_id, vehicle_id, price_at_save, last_alerted_price, vehicles(id, brand, model, price, status, published_until)",
  );

  if (error || !Array.isArray(data)) {
    return { sent: 0, errors: 1 };
  }

  const dropsByUser = new Map<string, FavoritePriceDrop[]>();

  for (const row of data) {
    if (!isRecord(row) || typeof row.user_id !== "string" || typeof row.vehicle_id !== "string") {
      continue;
    }

    const vehicle = firstRecord(row.vehicles);
    if (!vehicle) {
      continue;
    }

    const status = typeof vehicle.status === "string" ? vehicle.status : "";
    const until = typeof vehicle.published_until === "string" ? vehicle.published_until : null;
    if (status !== "aktiv" || (until && new Date(until).getTime() <= now.getTime())) {
      continue;
    }

    const price = readNumber(vehicle.price);
    const saved = readNumber(row.price_at_save);
    if (price === null || saved === null || price >= saved) {
      continue;
    }

    const lastAlerted = readNumber(row.last_alerted_price);
    if (lastAlerted !== null && price >= lastAlerted) {
      continue;
    }

    const brand = typeof vehicle.brand === "string" ? vehicle.brand.trim() : "";
    const model = typeof vehicle.model === "string" ? vehicle.model.trim() : "";
    const title = [brand, model].filter(Boolean).join(" ") || "Fahrzeug";
    const previousPrice = lastAlerted !== null && lastAlerted < saved ? lastAlerted : saved;
    const drop: FavoritePriceDrop = {
      userId: row.user_id,
      vehicleId: row.vehicle_id,
      title,
      price,
      previousPrice,
    };
    const list = dropsByUser.get(row.user_id) ?? [];
    list.push(drop);
    dropsByUser.set(row.user_id, list);
  }

  for (const [userId, drops] of dropsByUser) {
    const email = await userEmail(admin, userId, emailCache);
    if (!email) {
      outcome.errors += 1;
      continue;
    }

    const sent = await mailFavoritePriceDrops({ email, drops });
    if (!sent) {
      outcome.errors += 1;
      continue;
    }

    for (const drop of drops) {
      await admin
        .from("favorites")
        .update({ last_alerted_price: drop.price })
        .eq("user_id", drop.userId)
        .eq("vehicle_id", drop.vehicleId);
    }
    outcome.sent += 1;
  }

  return outcome;
}

async function userEmail(
  admin: ReturnType<typeof createAdminClient>,
  userId: string,
  cache: Map<string, string | null>,
): Promise<string | null> {
  if (cache.has(userId)) {
    return cache.get(userId) ?? null;
  }

  try {
    const recipient = await admin.auth.admin.getUserById(userId);
    const email = recipient.data.user?.email?.trim() || null;
    cache.set(userId, email);
    return email;
  } catch {
    cache.set(userId, null);
    return null;
  }
}

function isAlertSearchRow(value: unknown): value is AlertSearchRow {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.user_id === "string" &&
    typeof value.name === "string"
  );
}

function firstRecord(value: unknown): Record<string, unknown> | null {
  if (Array.isArray(value)) {
    return isRecord(value[0]) ? value[0] : null;
  }
  return isRecord(value) ? value : null;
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
