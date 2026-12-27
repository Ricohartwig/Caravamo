import Link from "next/link";
import { FloorplanDrawing } from "@/components/market/drawing";
import { HeroSearch } from "@/components/market/hero-search";
import { ListingCard } from "@/components/market/listing-card";
import { Button } from "@/components/ui/button";
import { VerifiedMark } from "@/components/ui/badge";
import { DEALER_PLANS, PRIVATE_BASE } from "@/config/plans";
import { getDealers, searchListings } from "@/lib/data/market";
import { parseFilters, searchHref } from "@/lib/filters";
import { cents, plural } from "@/lib/format";
import { BEDS, keysOf, type Bed } from "@/lib/vehicle";

export const revalidate = 300;

const QUICK = [
  { label: "Unter 3,5 t", href: searchHref({ gewichtBis: 3500 }) },
  { label: "Kastenwagen", href: searchHref({ typ: ["kastenwagen"] }) },
  { label: "Familien-Grundriss", href: searchHref({ schlafplaetze: 4, bett: ["etagenbett"] }) },
  { label: "Autark mit Solar", href: searchHref({ extras: ["solar"] }) },
  { label: "Automatik", href: searchHref({ getriebe: "automatik" }) },
];
const PLAN_LENGTH: Record<Bed, number> = { einzelbetten: 690, querbett: 599, queensbett: 720, hubbett: 599, etagenbett: 699 };

export default async function Home() {
  const [{ items }, dealers] = await Promise.all([searchListings(parseFilters({}), { limit: 6 }), getDealers()]);
  return (
    <>
      <HeroSearch>
        <h1 className="max-w-xl text-[clamp(2.3rem,5.4vw,3.6rem)] leading-[1.04]">Finde das Reisemobil, das wirklich passt.</h1>
        <p className="mt-4 max-w-lg text-lg text-white/85">Such nach Grundriss, Gewicht, Länge und Schlafplätzen. Mit Fahrzeugen von Händlern und privat aus Deutschland, Österreich und der Schweiz.</p>
      </HeroSearch>

      <nav aria-label="Schnellfilter" className="border-b bg-muted">
        <div className="scrollbar-none container-page flex items-center gap-2 overflow-x-auto py-3.5">
          {QUICK.map((q) => <Link key={q.label} href={q.href} className="shrink-0 rounded-full border border-input bg-background px-4 py-1.5 font-medium hover:border-primary">{q.label}</Link>)}
        </div>
      </nav>

      <section className="container-page py-16">
        <h2 className="text-4xl">Wie möchtest du schlafen?</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">Der Grundriss entscheidet mehr als die Marke. Wähl die Bettform, und du siehst nur passende Fahrzeuge.</p>
        <ul className="scrollbar-none -mx-4 mt-7 flex snap-x gap-3 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-6 lg:px-0">
          {keysOf(BEDS).map((b, i) => (
            <li key={b} className={`w-[17.5rem] shrink-0 snap-start lg:w-auto ${i < 2 ? "lg:col-span-3" : "lg:col-span-2"}`}>
              <Link href={searchHref({ bett: [b] })} className="group flex h-full flex-col justify-between gap-5 rounded-lg bg-muted p-5 transition-colors hover:bg-[#e2e9ed]">
                <FloorplanDrawing bed={b} length={PLAN_LENGTH[b]} className={i < 2 ? "mx-auto max-w-lg" : ""} />
                <span>
                  <span className="block font-display text-2xl font-semibold group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{BEDS[b].label}</span>
                  <span className="mt-0.5 block text-muted-foreground">{BEDS[b].hint}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {items.length > 0 && (
        <section className="container-page pb-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-4xl">Aktuelle Fahrzeuge</h2>
            <Link href="/suche?sort=neu" className="font-semibold underline underline-offset-4 hover:decoration-2">Alle Fahrzeuge ansehen</Link>
          </div>
          <ul className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((l) => <li key={l.id}><ListingCard listing={l} /></li>)}</ul>
        </section>
      )}

      {dealers.length > 0 && (
        <section className="border-t">
          <div className="container-page grid gap-8 py-16 lg:grid-cols-[1fr_1.7fr]">
            <div>
              <h2 className="text-4xl">Händler mit eigenem Schauraum</h2>
              <p className="mt-3 max-w-md text-muted-foreground">Jeder Händler zeigt Bestand, Öffnungszeiten und vollständiges Impressum. Das Prüfzeichen bekommt nur, wessen Firmendaten wir kontrolliert haben.</p>
              <Button asChild variant="outline" className="mt-5"><Link href="/haendler">Alle Händler ansehen</Link></Button>
            </div>
            <ul className="divide-y border-y">
              {dealers.slice(0, 4).map((d) => (
                <li key={d.id}>
                  <Link href={`/haendler/${d.slug}`} className="grid gap-x-4 px-1 py-4 hover:bg-muted sm:grid-cols-[1fr_auto] sm:items-center">
                    <span><span className="font-display text-xl font-semibold">{d.name}</span><span className="block text-muted-foreground">{d.postalCode} {d.city}, {plural(d.stock, "Fahrzeug", "Fahrzeuge")}</span></span>
                    {d.verification === "verified" && <VerifiedMark />}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="bg-muted">
        <div className="container-page grid gap-10 py-16 md:grid-cols-2 md:gap-0 md:divide-x">
          <div className="md:pr-12">
            <h2 className="text-3xl">Privat verkaufen</h2>
            <p className="mt-3 max-w-md">Dein Inserat steht {PRIVATE_BASE.durationDays} Tage kostenlos online, mit bis zu {PRIVATE_BASE.maxImages} Bildern. Extras wie mehr Bilder, Video oder eine Top-Platzierung buchst du nur, wenn du sie brauchst.</p>
            <Button asChild variant="accent" className="mt-5"><Link href="/konto/inserate/neu">Kostenlos inserieren</Link></Button>
          </div>
          <div className="md:pl-12">
            <h2 className="text-3xl">Als Händler verkaufen</h2>
            <p className="mt-3 max-w-md">Schauraum mit eigener Adresse, Bestandsverwaltung und Anfragen an einem Ort. Ab {cents(DEALER_PLANS.starter.monthly)} im Monat zzgl. MwSt., monatlich kündbar.</p>
            <Button asChild className="mt-5"><Link href="/preise#haendler">Pakete vergleichen</Link></Button>
          </div>
        </div>
      </section>
    </>
  );
}
