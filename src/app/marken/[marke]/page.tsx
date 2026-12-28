import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Results } from "@/components/market/results";
import { getMakes, searchListings } from "@/lib/data/market";
import { parseFilters } from "@/lib/filters";
import { plural } from "@/lib/format";
import { slugify } from "@/lib/slug";
import { CATEGORIES } from "@/lib/vehicle";

export const revalidate = 300;
export const generateStaticParams = () => [];
type Props = { params: Promise<{ marke: string }> };
const load = cache(async (slug: string) => (await getMakes()).find((m) => slugify(m.make) === slug));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { marke } = await params;
  const m = await load(marke);
  if (!m) return { title: "Marke nicht gefunden" };
  return { title: `${m.make} kaufen: Wohnmobile und Wohnwagen`, description: `${plural(m.count, "Fahrzeug", "Fahrzeuge")} von ${m.make}, neu und gebraucht, von Händlern und privat in Deutschland, Österreich und der Schweiz.`, alternates: { canonical: `/marken/${marke}` }, ...(m.count < 2 ? { robots: { index: false, follow: true } } : {}) };
}
export default async function Page({ params }: Props) {
  const { marke } = await params;
  const m = await load(marke);
  if (!m) notFound();
  const { items, total } = await searchListings({ ...parseFilters({}), marke: m.make }, { limit: 24 });
  const types = [...new Set(items.map((l) => l.category).filter((c) => c !== null))].map((c) => CATEGORIES[c].label);
  return (
    <div className="container-page py-6 lg:py-9"><Breadcrumbs items={[{ label: "Marken", href: "/marken" }, { label: m.make, href: `/marken/${marke}` }]} />
      <h1 className="mt-5 text-4xl">{m.make} kaufen</h1><p className="mt-2 mb-7 max-w-2xl text-lg">Zurzeit {total === 1 ? "ist" : "sind"} {plural(total, "Fahrzeug", "Fahrzeuge")} von {m.make} online{types.length > 0 && `: ${types.join(", ")}`}.</p>
      <Results heading="h2" items={items} total={total} filter={{ marke: m.make }} empty={`Zurzeit ist kein Fahrzeug von ${m.make} online.`} /></div>
  );
}
