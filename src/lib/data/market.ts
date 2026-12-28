import "server-only";
import { cache } from "react";
import { demoDealers, demoListings } from "@/data/demo";
import { isDemo } from "@/lib/env";
import type { Filters } from "@/lib/filters";
import { isTop } from "@/lib/format";
import { distanceKm, guessPostalCode } from "@/lib/geo";
import { publicClient } from "@/lib/supabase/server";
import type { Dealer, Listing } from "@/lib/types";
import { LISTING_SELECT, toDealer, toListing } from "./mappers";

export const PAGE_SIZE = 24;
const FALLBACK_EUR_PER_CHF = 1.07;

/** Tageskurs aus der Datenbank (aktualisiert der Cronjob), sonst fester Näherungswert. */
export const getEurPerChf = cache(async () => {
  if (isDemo) return FALLBACK_EUR_PER_CHF;
  const { data } = await publicClient().from("exchange_rates").select("eur_per_unit").eq("currency", "CHF").maybeSingle();
  return Number(data?.eur_per_unit) || FALLBACK_EUR_PER_CHF;
});

export type SearchResult = { items: Listing[]; total: number; place: { postalCode: string; place: string } | null; unknownPostalCode: boolean };

export async function searchListings(f: Filters, opts: { limit?: number; dealerId?: string } = {}): Promise<SearchResult> {
  const limit = opts.limit ?? PAGE_SIZE;
  const offset = (f.seite - 1) * limit;
  const rate = f.waehrung === "CHF" ? await getEurPerChf() : 1;
  const priceMin = f.preisVon === undefined ? undefined : Math.floor(f.preisVon * rate);
  const priceMax = f.preisBis === undefined ? undefined : Math.ceil(f.preisBis * rate);
  const geo = f.plz ? guessPostalCode(f.plz, f.land) : null;
  const place = geo && { postalCode: geo.postalCode, place: geo.place };
  const unknownPostalCode = Boolean(f.plz && !geo);

  if (isDemo) {
    const words = (f.q ?? "").toLowerCase().split(/\s+/).filter(Boolean);
    const today = new Date().toISOString().slice(0, 10);
    let hits = demoListings
      .map((l) => ({ ...l, distanceKm: geo && l.lat !== null && l.lng !== null ? distanceKm(geo.lat, geo.lng, l.lat, l.lng) : null }))
      .filter((l) =>
        (!opts.dealerId || l.dealer?.id === opts.dealerId) &&
        (!f.typ.length || (l.category && f.typ.includes(l.category))) &&
        (!f.bett.length || l.beds.some((b) => f.bett.includes(b))) &&
        f.extras.every((x) => l.features.includes(x)) &&
        (!f.marke || l.make.toLowerCase() === f.marke.toLowerCase()) &&
        words.every((w) => `${l.make} ${l.model} ${l.title} ${l.baseVehicle}`.toLowerCase().includes(w)) &&
        (priceMin === undefined || (l.priceEur ?? 0) >= priceMin) && (priceMax === undefined || (l.priceEur ?? 0) <= priceMax) &&
        (!f.gewichtBis || (l.gvwKg ?? Infinity) <= f.gewichtBis) && (!f.schlafplaetze || (l.sleeps ?? 0) >= f.schlafplaetze) &&
        (!f.sitzplaetze || (l.seats ?? 0) >= f.sitzplaetze) && (!f.laengeBis || (l.lengthCm ?? Infinity) <= f.laengeBis) &&
        (!f.hoeheBis || (l.heightCm ?? Infinity) <= f.hoeheBis) && (!f.breiteBis || (l.widthCm ?? Infinity) <= f.breiteBis) &&
        (!f.jahrVon || l.condition === "neu" || Number(l.firstRegistration?.slice(0, 4) ?? 0) >= f.jahrVon) &&
        (!f.kmBis || l.mileageKm === null || l.mileageKm <= f.kmBis) && (!f.kwVon || (l.powerKw ?? 0) >= f.kwVon) &&
        (!f.getriebe || l.gearbox === f.getriebe) && (!f.zustand || l.condition === f.zustand) && (!f.anbieter || l.sellerType === f.anbieter) &&
        (!f.land || l.country === f.land) && (!f.mwst || l.vatDeductible) && (!f.hu || (l.huUntil ?? "") > today) && (!f.gas || (l.gasUntil ?? "") > today) &&
        (!geo || !f.umkreis || (l.distanceKm ?? Infinity) <= f.umkreis),
      );
    const by: Record<string, (a: Listing, b: Listing) => number> = {
      empfohlen: (a, b) => Number(isTop(b)) - Number(isTop(a)),
      preis: (a, b) => (a.priceEur ?? 0) - (b.priceEur ?? 0),
      "preis-ab": (a, b) => (b.priceEur ?? 0) - (a.priceEur ?? 0),
      km: (a, b) => (a.mileageKm ?? Infinity) - (b.mileageKm ?? Infinity),
      jahr: (a, b) => (b.firstRegistration ?? "9999").localeCompare(a.firstRegistration ?? "9999"),
      entfernung: (a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity),
    };
    hits = hits.sort((a, b) => (by[f.sort]?.(a, b) || 0) || (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
    return { items: hits.slice(offset, offset + limit), total: hits.length, place, unknownPostalCode };
  }

  const payload: Record<string, unknown> = {
    categories: f.typ.length ? f.typ : undefined, beds: f.bett.length ? f.bett : undefined, features: f.extras.length ? f.extras : undefined,
    make: f.marke, q: f.q, priceMin, priceMax, gvwMax: f.gewichtBis, sleepsMin: f.schlafplaetze, seatsMin: f.sitzplaetze, lengthMax: f.laengeBis,
    heightMax: f.hoeheBis, widthMax: f.breiteBis, yearMin: f.jahrVon, kmMax: f.kmBis, powerMin: f.kwVon, gearbox: f.getriebe, condition: f.zustand,
    seller: f.anbieter, country: f.land, dealerId: opts.dealerId, vat: f.mwst, hu: f.hu, gas: f.gas,
    lat: geo?.lat, lng: geo?.lng, radius: geo ? f.umkreis : undefined,
  };
  const supabase = publicClient();
  const { data: hits, error } = await supabase.rpc("search_listings", { f: JSON.parse(JSON.stringify(payload)), p_sort: f.sort, p_limit: limit, p_offset: offset });
  if (error) throw new Error(`Suche fehlgeschlagen: ${error.message}`);
  const rows = (hits ?? []) as { id: string; distance_km: number | null; total: number }[];
  const items = await getListingsByIds(rows.map((r) => r.id));
  const distance = new Map(rows.map((r) => [r.id, r.distance_km]));
  return { items: items.map((l) => ({ ...l, distanceKm: distance.get(l.id) ?? null })), total: Number(rows[0]?.total ?? 0), place, unknownPostalCode };
}

/** Liefert aktive Inserate in der Reihenfolge der übergebenen IDs. */
export async function getListingsByIds(ids: string[]): Promise<Listing[]> {
  if (!ids.length) return [];
  let items: Listing[];
  if (isDemo) items = demoListings.filter((l) => ids.includes(l.id));
  else {
    const { data, error } = await publicClient().from("listings").select(LISTING_SELECT).in("id", ids);
    if (error) throw new Error(`Inserate nicht ladbar: ${error.message}`);
    items = (data ?? []).map(toListing);
  }
  const order = new Map(ids.map((id, i) => [id, i]));
  return items.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
}

export const getListingBySlug = cache(async (slug: string): Promise<Listing | null> => {
  if (isDemo) return demoListings.find((l) => l.slug === slug) ?? null;
  const { data, error } = await publicClient().from("listings").select(LISTING_SELECT).eq("slug", slug).eq("status", "active").maybeSingle();
  if (error) throw new Error(`Inserat nicht ladbar: ${error.message}`);
  const listing = data ? toListing(data) : null;
  return listing && listing.expiresAt && new Date(listing.expiresAt) < new Date() ? null : listing;
});

export const getDealerBySlug = cache(async (slug: string): Promise<Dealer | null> => {
  if (isDemo) return demoDealers.find((d) => d.slug === slug) ?? null;
  const { data, error } = await publicClient().from("dealers").select("*").eq("slug", slug).neq("legal_name", "").maybeSingle();
  if (error) throw new Error(`Händler nicht ladbar: ${error.message}`);
  return data ? toDealer(data) : null;
});

export async function getDealerById(id: string): Promise<Dealer | null> {
  if (isDemo) return demoDealers.find((d) => d.id === id) ?? null;
  const { data } = await publicClient().from("dealers").select("*").eq("id", id).maybeSingle();
  return data ? toDealer(data) : null;
}

export async function getDealers(): Promise<(Dealer & { stock: number })[]> {
  if (isDemo) return demoDealers.map((d) => ({ ...d, stock: demoListings.filter((l) => l.dealer?.id === d.id).length }));
  // Nur Händler mit mindestens einem aktiven Fahrzeug
  const { data, error } = await publicClient().from("dealers").select("*, listings!inner(count)").eq("listings.status", "active").neq("legal_name", "").order("name").limit(200);
  if (error) throw new Error(`Händler nicht ladbar: ${error.message}`);
  return (data ?? []).map((r) => ({ ...toDealer(r), stock: (r.listings as { count: number }[])[0]?.count ?? 0 })).filter((d) => d.stock > 0);
}

export const getMakes = cache(async (): Promise<{ make: string; count: number }[]> => {
  if (isDemo) return [...new Set(demoListings.map((l) => l.make))].sort().map((make) => ({ make, count: demoListings.filter((l) => l.make === make).length }));
  const { data, error } = await publicClient().rpc("listing_makes");
  if (error) throw new Error(`Marken nicht ladbar: ${error.message}`);
  return ((data ?? []) as { make: string; count: number }[]).map((m) => ({ make: m.make, count: Number(m.count) }));
});

/** Alle öffentlichen Adressen für die Sitemap. */
export async function getSitemapEntries() {
  if (isDemo) return { listings: demoListings.map((l) => ({ slug: l.slug, updatedAt: l.updatedAt })), dealers: demoDealers.map((d) => d.slug) };
  const supabase = publicClient();
  // Die API liefert höchstens 1.000 Zeilen pro Abruf, deshalb seitenweise. Eine Sitemap fasst 50.000 Adressen.
  const listings: { slug: string; updatedAt: string }[] = [];
  for (let from = 0; from < 45_000; from += 1000) {
    const { data, error } = await supabase.from("listings").select("slug, updated_at").eq("status", "active").order("id").range(from, from + 999);
    if (error) throw new Error(`Sitemap nicht ladbar: ${error.message}`);
    listings.push(...(data ?? []).map((l) => ({ slug: l.slug as string, updatedAt: l.updated_at as string })));
    if ((data ?? []).length < 1000) break;
  }
  return { listings, dealers: (await getDealers()).map((d) => d.slug) };
}
