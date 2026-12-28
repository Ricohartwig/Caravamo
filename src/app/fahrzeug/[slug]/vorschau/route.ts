import { getListingBySlug } from "@/lib/data/market";
import { metres, money, tonnes } from "@/lib/format";
import { ogImage } from "@/lib/og";

/** Ersatz-Vorschaubild, falls kein Foto verfügbar ist. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const l = await getListingBySlug((await params).slug);
  if (!l) return new Response("Nicht gefunden", { status: 404 });
  return ogImage({ title: `${l.make} ${l.model}`, line: [l.price && money(l.price, l.currency), l.lengthCm && metres(l.lengthCm), l.gvwKg && tonnes(l.gvwKg)].filter(Boolean).join(", "), category: l.category ?? undefined });
}
