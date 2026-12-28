import type { MetadataRoute } from "next";
import { GUIDES } from "@/content/guides";
import { TOPICS } from "@/content/topics";
import { getMakes, getSitemapEntries } from "@/lib/data/market";
import { SITE_URL } from "@/lib/env";
import { slugify } from "@/lib/slug";
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ listings, dealers }, makes] = await Promise.all([getSitemapEntries(), getMakes()]);
  const url = (p: string) => SITE_URL + p;
  return [
    ...["", "/wohnmobile", "/haendler", "/preise", "/marken", "/ratgeber", "/ranking"].map((p) => ({ url: url(p) })),
    ...TOPICS.map((t) => ({ url: url(t.path) })),
    ...GUIDES.map((g) => ({ url: url(`/ratgeber/${g.slug}`), lastModified: g.updated })),
    ...makes.filter((m) => m.count >= 2).map((m) => ({ url: url(`/marken/${slugify(m.make)}`) })),
    ...dealers.map((d) => ({ url: url(`/haendler/${d}`) })),
    ...listings.map((l) => ({ url: url(`/fahrzeug/${l.slug}`), lastModified: l.updatedAt })),
  ];
}
