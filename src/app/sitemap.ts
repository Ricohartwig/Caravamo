import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { appBaseUrl } from "@/lib/listing/canonical";
import { createPublicSupabaseClient } from "@/lib/supabase/public";

const STATIC_PATHS = [
  "/",
  "/suche",
  "/haendler",
  "/ratgeber",
  "/status",
  "/werkstatt-finder",
  "/tools/zuladungsrechner",
  "/tools/fuehrerscheinrechner",
  "/tools/finanzierungsrechner",
  "/tools/kaufen-vs-mieten",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base = appBaseUrl();
  const supabase = createPublicSupabaseClient();
  const entries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "daily",
    priority: path === "/" ? 1 : 0.7,
  }));

  if (!supabase) return entries;

  const [{ data: vehicles }, { data: dealers }, { data: guides }, { data: landings }] =
    await Promise.all([
      supabase.from("vehicles_public").select("slug, status, updated_at").in("status", ["active", "sold"]),
      supabase.from("organizations").select("slug"),
      supabase.from("cms_pages").select("slug, updated_at").eq("status", "published"),
      supabase.from("seo_landing_pages").select("slug, filters, updated_at").eq("status", "published"),
    ]);

  for (const vehicle of vehicles ?? []) {
    if (!vehicle.slug) continue;
    entries.push({
      url: `${base}/fahrzeug/${vehicle.slug}`,
      lastModified: vehicle.updated_at ?? undefined,
      changeFrequency: "daily",
      priority: vehicle.status === "sold" ? 0.3 : 0.8,
    });
  }
  for (const dealer of dealers ?? []) {
    if (!dealer.slug) continue;
    entries.push({ url: `${base}/haendler/${dealer.slug}`, changeFrequency: "weekly", priority: 0.6 });
  }
  for (const guide of guides ?? []) {
    entries.push({
      url: `${base}/ratgeber/${guide.slug}`,
      lastModified: guide.updated_at,
      changeFrequency: "monthly",
      priority: 0.5,
    });
  }
  for (const landing of landings ?? []) {
    const filters = landing.filters as { categoryPath?: string } | null;
    const category = filters?.categoryPath;
    if (!category) continue;
    entries.push({
      url: `${base}/${category}/${landing.slug}`,
      lastModified: landing.updated_at,
      changeFrequency: "weekly",
      priority: 0.7,
    });
  }

  return entries;
}
