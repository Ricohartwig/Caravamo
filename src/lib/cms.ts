import { connection } from "next/server";
import { createPublicSupabaseClient } from "@/lib/supabase/public";

export async function getPublishedGuides() {
  await connection();
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("cms_pages")
    .select("slug, title, body, author_name, reviewed_at, published_at")
    .eq("status", "published")
    .order("title");
  return data ?? [];
}

export async function getPublishedGuide(slug: string) {
  const guides = await getPublishedGuides();
  return guides.find((guide) => guide.slug === slug) ?? null;
}
