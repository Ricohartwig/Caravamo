import { X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FilterDrawer, FilterFields, SortSelect } from "@/components/market/filter-panel";
import { ListingCard } from "@/components/market/listing-card";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/badge";
import { getEurPerChf, getMakes, PAGE_SIZE, searchListings } from "@/lib/data/market";
import { activeChips } from "@/lib/filter-chips";
import { parseFilters, searchHref, type RawParams } from "@/lib/filters";
import { isTop, num } from "@/lib/format";
import { BEDS, CATEGORIES } from "@/lib/vehicle";

type Props = { searchParams: Promise<RawParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const f = parseFilters(await searchParams);
  const count = activeChips(f).length;
  const type = f.typ.length === 1 ? CATEGORIES[f.typ[0]].plural : null;
  const bed = f.bett.length === 1 ? BEDS[f.bett[0]].label : null;
  const title = type ? `${type} kaufen` : bed && count === 1 ? `Wohnmobile mit ${bed} kaufen` : "Wohnmobile und Wohnwagen kaufen";
  // Typ- und Grundrissseiten dürfen in den Index, beliebige Filterkombinationen nicht.
  const landing = count === 0 || (count === 1 && Boolean(type || bed));
  return {
    title, description: `${title} in Deutschland, Österreich und der Schweiz. Mit Filtern für Grundriss, Gewicht, Maße und Ausstattung.`,
    alternates: { canonical: searchHref(landing ? { typ: f.typ, bett: f.bett, seite: f.seite } : { typ: f.typ.length === 1 ? f.typ : [] }) },
    ...(landing ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function SearchPage({ searchParams }: Props) {
  const f = parseFilters(await searchParams);
  const [{ items, total, place, unknownPostalCode }, makes, rate] = await Promise.all([searchListings(f), getMakes(), getEurPerChf()]);
  const chips = activeChips(f);
  const pages = Math.ceil(total / PAGE_SIZE);
  const heading = f.typ.length === 1 ? CATEGORIES[f.typ[0]].plural : "Fahrzeuge";
  return (
    <div className="container-page grid gap-x-9 py-6 lg:grid-cols-[17.5rem_minmax(0,1fr)] lg:py-9">
      <aside aria-label="Filter" className="hidden lg:block">
        <h2 className="border-b pb-3 text-2xl">Filter</h2>
        <FilterFields filters={f} makes={makes} />
      </aside>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h1 className="text-3xl" aria-live="polite"><span className="nums">{num(total)}</span> {total === 1 && f.typ.length !== 1 ? "Fahrzeug" : heading}{place && f.umkreis ? ` im Umkreis von ${f.umkreis} km um ${place.place}` : ""}</h1>
          <div className="flex w-full items-center justify-between gap-3 sm:w-auto"><FilterDrawer filters={f} makes={makes} total={total} active={chips.length} /><SortSelect filters={f} /></div>
        </div>
        {chips.length > 0 && (
          <ul className="mt-4 flex flex-wrap items-center gap-2">
            {chips.map((c) => (
              <li key={c.label}><Link href={searchHref(c.next)} scroll={false} aria-label={`Filter ${c.label} entfernen`} className="inline-flex items-center gap-1.5 rounded-full bg-muted py-1 pr-2 pl-3 font-medium hover:bg-border">{c.label}<X aria-hidden className="size-4" /></Link></li>
            ))}
            <li><Link href={searchHref({ sort: f.sort })} scroll={false} className="px-1 font-medium underline underline-offset-4">Alle Filter entfernen</Link></li>
          </ul>
        )}
        {unknownPostalCode && <Notice tone="warning" title={`Die Postleitzahl ${f.plz} kennen wir nicht.`} className="mt-4">Wir zeigen Fahrzeuge aus allen Orten. Prüf die PLZ, um im Umkreis zu suchen.</Notice>}
        {items.some(isTop) && f.sort === "empfohlen" && <p className="mt-3 text-[0.95rem] text-muted-foreground">Top-Inserate sind bezahlte Platzierungen und stehen oben. <Link href="/ranking" className="underline underline-offset-4">So sortieren wir</Link></p>}
        {items.length === 0 ? (
          <div className="mt-8 rounded-lg bg-muted px-6 py-12 text-center">
            <p className="font-display text-2xl font-semibold">Kein Fahrzeug passt zu allen Filtern.</p>
            <p className="mx-auto mt-2 max-w-md text-muted-foreground">Entferne einzelne Filter oben oder vergrößere den Umkreis. Oft hilft es schon, Länge oder Preis etwas zu lockern.</p>
            <Button asChild className="mt-5"><Link href="/suche">Alle Fahrzeuge anzeigen</Link></Button>
          </div>
        ) : (
          <ul className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((l, i) => <li key={l.id}><ListingCard listing={l} heading="h2" eager={i < 3} currency={f.waehrung} eurPerChf={rate} /></li>)}
          </ul>
        )}
        {pages > 1 && (
          <nav aria-label="Seiten" className="mt-9 flex items-center justify-center gap-4">
            {f.seite > 1 && <Button asChild variant="outline"><Link href={searchHref({ ...f, seite: f.seite - 1 })} rel="prev">Vorherige Seite</Link></Button>}
            <span className="nums">Seite {f.seite} von {pages}</span>
            {f.seite < pages && <Button asChild variant="outline"><Link href={searchHref({ ...f, seite: f.seite + 1 })} rel="next">Nächste Seite</Link></Button>}
          </nav>
        )}
      </div>
    </div>
  );
}
