import type { MetadataRoute } from "next";
import { getSitemapEntries } from "@/lib/data/market";
import { SITE_URL } from "@/lib/env";
import { BEDS, CATEGORIES, keysOf } from "@/lib/vehicle";
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { listings, dealers } = await getSitemapEntries();
  const pages = ["", "/suche", "/haendler", "/preise", "/ranking", ...keysOf(CATEGORIES).map((c) => `/suche?typ=${c}`), ...keysOf(BEDS).map((b) => `/suche?bett=${b}`), ...dealers.map((d) => `/haendler/${d}`)];
  return [...pages.map((p) => ({ url: SITE_URL + p })), ...listings.map((l) => ({ url: `${SITE_URL}/fahrzeug/${l.slug}`, lastModified: l.updatedAt }))];
}
