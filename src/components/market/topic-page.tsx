import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { topicByPath, type Topic } from "@/content/topics";
import { guideBySlug } from "@/content/guides";
import { searchListings } from "@/lib/data/market";
import { TYPICAL_SIZE } from "@/lib/drawings/vehicle";
import { parseFilters } from "@/lib/filters";
import { metres } from "@/lib/format";
import { FloorplanDrawing, VehicleDrawing } from "./drawing";
import { Results } from "./results";

export const topicMetadata = (t: Topic): Metadata => ({ title: { absolute: t.title }, description: t.description, alternates: { canonical: t.path }, openGraph: { title: t.title, description: t.description, url: t.path } });

const linkLabel = (path: string) => topicByPath(path)?.h1 ?? guideBySlug(path.replace("/ratgeber/", ""))?.title ?? path;

export async function TopicPage({ topic: t }: { topic: Topic }) {
  const { items, total } = await searchListings({ ...parseFilters({}), ...t.filter }, { limit: 9 });
  const size = t.category && TYPICAL_SIZE[t.category];
  return (
    <div className="container-page py-6 lg:py-9">
      <Breadcrumbs items={[...(t.path === "/wohnwagen" ? [] : [{ label: "Wohnmobile", href: "/wohnmobile" }]), { label: t.label, href: t.path }]} />
      <header className="mt-5 grid items-end gap-x-12 gap-y-6 lg:grid-cols-[1.25fr_1fr]">
        <div><h1 className="text-[clamp(2.2rem,5vw,3.3rem)]">{t.h1}</h1><p className="mt-3 max-w-2xl text-lg">{t.intro}</p></div>
        {t.category ? (
          <figure><VehicleDrawing category={t.category} paint={{ body: "#e3eaee", accent: "#f0a51f" }} /><figcaption className="nums mt-2 text-[0.95rem] text-muted-foreground">Typische Maße: {metres(size!.length)} lang, {metres(size!.height)} hoch</figcaption></figure>
        ) : t.bed && <FloorplanDrawing bed={t.bed} />}
      </header>
      <section className="mt-10"><h2 className="mb-5 text-3xl">{total > 0 ? `${total.toLocaleString("de-DE")} ${total === 1 ? "Fahrzeug" : "Fahrzeuge"} online` : "Aktuelle Fahrzeuge"}</h2><Results items={items} total={total} filter={t.filter} empty="Zurzeit ist kein passendes Fahrzeug online." /></section>
      <div className="mt-14 grid gap-x-14 gap-y-10 border-t pt-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid max-w-2xl gap-9">
          {t.sections.map((s) => <section key={s.h}><h2 className="text-3xl">{s.h}</h2>{s.p?.map((p) => <p key={p} className="mt-3">{p}</p>)}{s.ul && <ul className="mt-3 grid list-disc gap-1.5 pl-5">{s.ul.map((li) => <li key={li}>{li}</li>)}</ul>}</section>)}
          <section><h2 className="text-3xl">Häufige Fragen</h2><dl className="mt-3 divide-y border-y">{t.faq.map((f) => <div key={f.q} className="py-4"><dt className="font-display text-xl font-semibold">{f.q}</dt><dd className="mt-1.5">{f.a}</dd></div>)}</dl></section>
        </div>
        <aside><h2 className="text-2xl">Passt auch dazu</h2><ul className="mt-3 grid divide-y border-y">{t.related.map((r) => <li key={r}><Link href={r} className="block py-3 font-medium underline-offset-4 hover:underline">{linkLabel(r)}</Link></li>)}</ul></aside>
      </div>
    </div>
  );
}
