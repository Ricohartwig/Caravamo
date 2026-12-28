import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { FloorplanDrawing, VehicleDrawing } from "@/components/market/drawing";
import { Results } from "@/components/market/results";
import { TOPICS } from "@/content/topics";
import { searchListings } from "@/lib/data/market";
import { parseFilters, type Filters } from "@/lib/filters";
import { CATEGORIES } from "@/lib/vehicle";

export const revalidate = 300;
export const metadata: Metadata = { title: "Wohnmobile kaufen: neu und gebraucht", description: "Wohnmobile von Händlern und privat in Deutschland, Österreich und der Schweiz. Nach Fahrzeugtyp, Grundriss, Gewicht und Länge sortiert.", alternates: { canonical: "/wohnmobile" } };
const filter: Partial<Filters> = { typ: ["kastenwagen", "campingbus", "teilintegriert", "vollintegriert", "alkoven"] };

export default async function Page() {
  const { items, total } = await searchListings({ ...parseFilters({}), ...filter }, { limit: 9 });
  const by = (g: string) => TOPICS.filter((t) => t.group === g);
  const card = "flex h-full flex-col justify-between gap-3 rounded-lg bg-muted p-4 transition-colors hover:bg-[#e2e9ed]";
  return (
    <div className="container-page py-6 lg:py-9">
      <Breadcrumbs items={[{ label: "Wohnmobile", href: "/wohnmobile" }]} />
      <h1 className="mt-5 text-[clamp(2.2rem,5vw,3.3rem)]">Wohnmobile kaufen</h1>
      <p className="mt-3 max-w-2xl text-lg">Neu oder gebraucht, vom Händler oder von privat. Beginn mit dem Fahrzeugtyp oder mit der Bettform, je nachdem, was dir wichtiger ist.</p>
      <section className="mt-9"><h2 className="text-3xl">Nach Fahrzeugtyp</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">{by("typ").map((t) => <li key={t.path}><Link href={t.path} className={card}><VehicleDrawing category={t.category!} scaleTo={780} paint={{ body: "#fff", accent: "#f0a51f" }} /><span><span className="block font-display text-xl font-semibold">{t.label}</span><span className="hidden text-[0.98rem] text-muted-foreground sm:block">{CATEGORIES[t.category!].hint}</span></span></Link></li>)}</ul></section>
      <section className="mt-12"><h2 className="text-3xl">Nach Grundriss</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">{by("grundriss").map((t) => <li key={t.path}><Link href={t.path} className={card}><FloorplanDrawing bed={t.bed!} /><span className="font-display text-xl font-semibold">{t.label}</span></Link></li>)}</ul></section>
      <section className="mt-12"><h2 className="text-3xl">Nach Wunsch</h2>
        <ul className="mt-4 flex flex-wrap gap-2">{by("wunsch").map((t) => <li key={t.path}><Link href={t.path} className="block rounded-full border border-input px-4 py-2 font-medium hover:border-primary hover:bg-muted">{t.label}</Link></li>)}</ul></section>
      <section className="mt-12"><h2 className="mb-5 text-3xl">Aktuelle Wohnmobile</h2><Results items={items} total={total} filter={filter} empty="Zurzeit ist kein Wohnmobil online." /></section>
    </div>
  );
}
