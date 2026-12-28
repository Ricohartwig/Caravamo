import { Check, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/layout/json-ld";
import { topicForBed, topicForCategory } from "@/content/topics";
import { slugify } from "@/lib/slug";
import { ContactSheet, ReportSheet } from "@/components/market/contact";
import { FloorplanDrawing, VehicleDrawing } from "@/components/market/drawing";
import { FavoriteButton } from "@/components/market/favorites";
import { Gallery } from "@/components/market/gallery";
import { keySpecs, ListingCard, priceNote } from "@/components/market/listing-card";
import { Badge, VerifiedMark } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getEurPerChf, getListingBySlug, searchListings } from "@/lib/data/market";
import { TYPICAL_SIZE } from "@/lib/drawings/vehicle";
import { SITE_URL } from "@/lib/env";
import { parseFilters } from "@/lib/filters";
import { convert, day, metres, money, monthYear, num, ps, tonnes } from "@/lib/format";
import type { Listing } from "@/lib/types";
import { BEDS, CATEGORIES, CONDITIONS, COUNTRIES, FEATURES, FUELS, GEARBOXES } from "@/lib/vehicle";

export const revalidate = 60;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = await getListingBySlug((await params).slug);
  if (!l) return { title: "Fahrzeug nicht gefunden" };
  const title = `${l.make} ${l.model}${l.firstRegistration ? ` (${l.firstRegistration.slice(0, 4)})` : ""}${l.price ? ` für ${money(l.price, l.currency)}` : ""}`;
  const description = `${l.title}. ${keySpecs(l).map((s) => s.value).join(", ")}. Standort ${l.postalCode} ${l.city}.`;
  const image = l.media.find((m) => m.kind === "image")?.url;
  return { title, description, alternates: { canonical: `/fahrzeug/${l.slug}` }, openGraph: { title, description, url: `/fahrzeug/${l.slug}`, images: [image?.startsWith("http") ? { url: image, alt: `${l.make} ${l.model}` } : { url: `/fahrzeug/${l.slug}/vorschau`, width: 1200, height: 630, alt: `${l.make} ${l.model}` }] } };
}

function jsonLd(l: Listing) {
  const q = (value: number | null, unitCode: string) => (value === null ? undefined : { "@type": "QuantitativeValue", value, unitCode });
  return {
    "@context": "https://schema.org", "@type": ["Vehicle", "Product"], name: `${l.make} ${l.model}`, description: l.description || l.title,
    url: `${SITE_URL}/fahrzeug/${l.slug}`, sku: l.id, image: l.media.filter((m) => m.kind === "image").map((m) => (m.url.startsWith("http") ? m.url : SITE_URL + m.url)),
    brand: { "@type": "Brand", name: l.make }, model: l.model, bodyType: l.category ? CATEGORIES[l.category].label : undefined,
    vehicleTransmission: l.gearbox ? GEARBOXES[l.gearbox] : undefined, fuelType: l.fuel ? FUELS[l.fuel] : undefined, dateVehicleFirstRegistered: l.firstRegistration ?? undefined,
    mileageFromOdometer: q(l.mileageKm, "KMT"), vehicleSeatingCapacity: l.seats ?? undefined, weightTotal: q(l.gvwKg, "KGM"),
    width: q(l.widthCm, "CMT"), height: q(l.heightCm, "CMT"), depth: q(l.lengthCm, "CMT"),
    itemCondition: l.condition === "neu" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
    offers: { "@type": "Offer", price: l.price, priceCurrency: l.currency, availability: "https://schema.org/InStock", url: `${SITE_URL}/fahrzeug/${l.slug}`,
      seller: l.dealer ? { "@type": "AutoDealer", name: l.dealer.name, url: `${SITE_URL}/haendler/${l.dealer.slug}` } : { "@type": "Person", name: "Privatanbieter" } },
  };
}

export default async function ListingPage({ params }: Props) {
  const l = await getListingBySlug((await params).slug);
  if (!l) notFound();
  const [similar, rate] = await Promise.all([searchListings({ ...parseFilters({}), typ: l.category ? [l.category] : [] }, { limit: 4 }), getEurPerChf()]);
  const others = similar.items.filter((x) => x.id !== l.id).slice(0, 3);
  const name = `${l.make} ${l.model}`;
  const seller = l.dealer?.name ?? "Privatanbieter";
  const payload = l.gvwKg && l.massKg ? l.gvwKg - l.massKg : null;
  const caravan = l.category === "wohnwagen";
  const other = l.currency === "CHF" ? "EUR" : "CHF";
  const rows: [string, string | 0 | null | undefined][] = [
    ["Fahrzeugtyp", l.category && CATEGORIES[l.category].label], ["Zustand", CONDITIONS[l.condition]], ["Erstzulassung", l.firstRegistration && monthYear(l.firstRegistration)],
    ["Kilometerstand", l.mileageKm !== null ? `${num(l.mileageKm)} km` : null], ["Leistung", l.powerKw && `${l.powerKw} kW (${ps(l.powerKw)} PS)`], ["Getriebe", l.gearbox && GEARBOXES[l.gearbox]],
    ["Kraftstoff", l.fuel && FUELS[l.fuel]], ["Schadstoffklasse", l.emissionClass], ["Basisfahrzeug", l.baseVehicle],
    ["Vorbesitzer", l.condition === "gebraucht" && l.previousOwners !== null ? String(l.previousOwners) : null],
    ["Schlafplätze", l.sleeps && String(l.sleeps)], ["Sitze mit Gurt", l.seats && String(l.seats)], ["Betten", l.beds.map((b) => BEDS[b].label).join(", ")],
    ["HU gültig bis", l.huUntil && monthYear(l.huUntil)], ["Gasprüfung gültig bis", l.gasUntil && monthYear(l.gasUntil)],
  ];
  return (
    <div className="container-page py-6 pb-28 lg:py-8 lg:pb-16">
      <JsonLd data={jsonLd(l)} />
      <Breadcrumbs className="mb-4" items={[...(caravan ? [] : [{ label: "Wohnmobile", href: "/wohnmobile" }]), ...(l.category ? [{ label: CATEGORIES[l.category].label, href: topicForCategory(l.category) }] : []), { label: name, href: `/fahrzeug/${l.slug}` }]} />
      <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="min-w-0"><Gallery media={l.media} name={name} /></div>
        <aside className="lg:sticky lg:top-24 lg:row-span-2 lg:self-start">
          <h1 className="text-4xl">{name}</h1>
          <p className="mt-1.5 text-lg text-muted-foreground">{l.title}</p>
          <p className="nums mt-5 font-display text-[2.7rem] leading-none font-semibold">{money(l.price ?? 0, l.currency)}</p>
          <p className="mt-2 text-muted-foreground">{priceNote(l)}<span className="nums block">ca. {money(convert(l.price ?? 0, l.currency, other, rate), other)}</span></p>
          <ul className="mt-5 flex flex-wrap gap-1.5">{keySpecs(l).map((s) => <li key={s.label}><Badge className="nums text-base"><span className="sr-only">{s.label}: </span>{s.value}</Badge></li>)}</ul>
          <div className="mt-6 border-t pt-5">
            <p className="font-display text-xl font-semibold">{l.dealer ? <Link href={`/haendler/${l.dealer.slug}`} className="hover:underline">{l.dealer.name}</Link> : "Von privat"}</p>
            {l.dealer ? (l.dealer.verification === "verified" && <VerifiedMark className="mt-1" />) : <p className="mt-1 text-[0.95rem] text-muted-foreground">Beim Kauf von privat gibt es in der Regel keine gesetzliche Gewährleistung wie beim Händler.</p>}
            <p className="mt-2 flex items-center gap-1.5"><MapPin aria-hidden className="size-4 text-muted-foreground" />{l.postalCode} {l.city}, {COUNTRIES[l.country]}</p>
            <div className="mt-4 grid gap-2">
              <ContactSheet listingId={l.id} seller={seller} subject={name} className="hidden lg:inline-flex" />
              {l.dealer?.phone && <Button asChild variant="outline"><a href={`tel:${l.dealer.phone.replace(/[^+\d]/g, "")}`}><Phone aria-hidden />{l.dealer.phone}</a></Button>}
              <FavoriteButton id={l.id} name={name} withLabel className="justify-center" />
            </div>
          </div>
        </aside>

        <div className="grid min-w-0 content-start gap-12">
          {l.description && <section><h2 className="text-3xl">Beschreibung</h2><p className="mt-3 max-w-[42rem] whitespace-pre-line">{l.description}</p></section>}

          {l.category && l.lengthCm && (
            <section>
              <h2 className="text-3xl">Maße und Gewicht</h2>
              <div className="mt-4 rounded-lg bg-muted p-5 sm:p-8">
                <div className="mx-auto max-w-2xl">
                  <div aria-hidden className="mb-3 flex items-center gap-3 border-x-2 border-primary"><span className="h-0.5 flex-1 bg-primary" /><span className="nums font-display text-2xl font-semibold">{metres(l.lengthCm)}</span><span className="h-0.5 flex-1 bg-primary" /></div>
                  <VehicleDrawing category={l.category} paint={{ body: "#fff", accent: "#1f3a50" }} scaleTo={TYPICAL_SIZE[l.category].length} />
                </div>
                <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-input/60 pt-5 sm:grid-cols-3">
                  {([["Länge", metres(l.lengthCm)], ["Breite", l.widthCm && metres(l.widthCm)], ["Höhe", l.heightCm && metres(l.heightCm)], ["Zul. Gesamtgewicht", l.gvwKg && `${num(l.gvwKg)} kg`], ["Fahrbereit", l.massKg && `${num(l.massKg)} kg`], ["Zuladung", payload && payload > 0 && `${num(payload)} kg`]] as [string, string | null | false | 0][])
                    .filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-muted-foreground">{k}</dt><dd className="nums font-display text-2xl font-semibold">{v}</dd></div>)}
                </dl>
                {l.gvwKg && !caravan && <p className="mt-5 max-w-2xl text-[0.98rem]">{l.gvwKg <= 3500 ? `Mit ${tonnes(l.gvwKg)} zulässigem Gesamtgewicht genügt in der Regel der Führerschein Klasse B.` : `Mit ${tonnes(l.gvwKg)} zulässigem Gesamtgewicht brauchst du derzeit in der Regel Klasse C1 oder eine ältere Fahrerlaubnis, die sie einschließt.`} <Link href="/ratgeber/fuehrerschein-wohnmobil" className="underline underline-offset-4">Mehr zum Führerschein</Link>{payload && payload > 0 ? <>, <Link href="/ratgeber/zuladung-berechnen" className="underline underline-offset-4">Zuladung nachrechnen</Link></> : null}</p>}
              </div>
              <p className="mt-2 text-[0.95rem] text-muted-foreground">Die Zeichnung zeigt den Fahrzeugtyp, nicht das konkrete Fahrzeug.</p>
            </section>
          )}

          {l.beds.length > 0 && l.lengthCm && l.category && (
            <section>
              <h2 className="text-3xl">Grundriss: {l.beds.map((b) => BEDS[b].label).join(" und ")}</h2>
              <FloorplanDrawing category={l.category} bed={l.beds[0]} length={l.lengthCm} width={l.widthCm ?? 220} className="mt-4 max-w-2xl" />
              <p className="mt-2 text-[0.95rem] text-muted-foreground">Schematische Darstellung nach Bettform. Die genaue Aufteilung siehst du auf den Bildern.</p>
            </section>
          )}

          <section>
            <h2 className="text-3xl">Fahrzeugdaten</h2>
            <dl className="mt-3 grid gap-x-10 sm:grid-cols-2">
              {rows.filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b py-2.5"><dt className="text-muted-foreground">{k}</dt><dd className="nums text-right font-medium">{v}</dd></div>)}
            </dl>
          </section>

          {l.features.length > 0 && (
            <section>
              <h2 className="text-3xl">Ausstattung</h2>
              <ul className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2 xl:grid-cols-3">{l.features.map((f) => <li key={f} className="flex items-center gap-2"><Check aria-hidden className="size-5 text-success" />{FEATURES[f]}</li>)}</ul>
            </section>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-[0.95rem] text-muted-foreground"><span>{l.publishedAt && `Online seit ${day(l.publishedAt)}`}</span><ReportSheet listingId={l.id} /></div>
        </div>
      </div>

      <nav aria-label="Ähnliche Themen" className="mt-12 flex flex-wrap gap-2">
        {[...(l.category ? [{ href: topicForCategory(l.category), label: `Alle ${CATEGORIES[l.category].plural}` }] : []), ...l.beds.map((b) => ({ href: topicForBed(b), label: `Mit ${BEDS[b].label}` })), { href: `/marken/${slugify(l.make)}`, label: `Mehr von ${l.make}` }].map((x) => <Link key={x.href} href={x.href} className="rounded-full border border-input px-4 py-1.5 font-medium hover:border-primary hover:bg-muted">{x.label}</Link>)}
      </nav>

      {others.length > 0 && (
        <section className="mt-16"><h2 className="text-3xl">Ähnliche Fahrzeuge</h2><ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{others.map((x) => <li key={x.id}><ListingCard listing={x} /></li>)}</ul></section>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t bg-background px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] lg:hidden">
        <span className="nums mr-auto font-display text-xl font-semibold">{money(l.price ?? 0, l.currency)}</span>
        {l.dealer?.phone && <Button asChild variant="outline" size="icon"><a href={`tel:${l.dealer.phone.replace(/[^+\d]/g, "")}`} aria-label={`${l.dealer.name} anrufen`}><Phone aria-hidden /></a></Button>}
        <ContactSheet listingId={l.id} seller={seller} subject={name} label="Anfragen" size="md" />
      </div>
    </div>
  );
}
