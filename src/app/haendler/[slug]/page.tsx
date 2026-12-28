import { Clock, Globe, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/layout/json-ld";
import { ContactSheet } from "@/components/market/contact";
import { ListingCard } from "@/components/market/listing-card";
import { ClickMap } from "@/components/market/map";
import { VerifiedMark } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDealerBySlug, PAGE_SIZE, searchListings } from "@/lib/data/market";
import { SITE_URL } from "@/lib/env";
import { filtersToQuery, parseFilters, SORTS, type Filters, type RawParams } from "@/lib/filters";
import { money, num, plural } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CATEGORIES, COUNTRIES, keysOf } from "@/lib/vehicle";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<RawParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await getDealerBySlug((await params).slug);
  if (!d) return { title: "Händler nicht gefunden" };
  return { title: `${d.name} in ${d.city}`, description: `Wohnmobile und Wohnwagen von ${d.name}, ${d.postalCode} ${d.city}. Aktueller Bestand, Öffnungszeiten und Kontakt.`, alternates: { canonical: `/haendler/${d.slug}` } };
}

export default async function DealerPage({ params, searchParams }: Props) {
  const d = await getDealerBySlug((await params).slug);
  if (!d) notFound();
  const f = parseFilters(await searchParams);
  const [{ items, total }, all] = await Promise.all([searchListings(f, { dealerId: d.id }), searchListings(parseFilters({}), { dealerId: d.id, limit: 60 })]);
  const types = keysOf(CATEGORIES).filter((c) => all.items.some((l) => l.category === c));
  const href = (next: Partial<Filters>) => { const q = filtersToQuery({ typ: f.typ, preisBis: f.preisBis, sort: f.sort, seite: 1, ...next }); return `/haendler/${d.slug}${q ? `?${q}` : ""}#bestand`; };
  const pages = Math.ceil(total / PAGE_SIZE);
  const tel = (v: string) => v.replace(/[^+\d]/g, "");
  const ld = { "@context": "https://schema.org", "@type": "AutoDealer", name: d.name, url: `${SITE_URL}/haendler/${d.slug}`, telephone: d.phone, email: d.email, image: d.coverUrl ?? undefined, logo: d.logoUrl ?? undefined, vatID: d.vatId || undefined, address: { "@type": "PostalAddress", streetAddress: d.street, postalCode: d.postalCode, addressLocality: d.city, addressCountry: d.country } };
  const chip = "rounded-full border px-3.5 py-1.5 font-medium";
  return (
    <>
      <JsonLd data={ld} />
      <header className="relative isolate bg-primary text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {d.coverUrl && <><img src={d.coverUrl} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" /><div className="absolute inset-0 -z-10 bg-primary-dark/70" /></>}
        <div className={cn("container-page grid grid-cols-[auto_1fr] items-center gap-5 py-8 sm:grid-cols-[auto_1fr_auto] sm:py-9", d.coverUrl && "pt-32 lg:pt-44")}>
          <div className="grid size-20 place-items-center overflow-hidden rounded-lg bg-white font-display text-4xl font-semibold text-primary">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {d.logoUrl ? <img src={d.logoUrl} alt={`Logo von ${d.name}`} className="h-full w-full object-contain" /> : d.name.slice(0, 1)}
          </div>
          <div className="min-w-0"><h1 className="text-3xl sm:text-4xl">{d.name}</h1><p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-white/85"><span>{d.postalCode} {d.city}, {COUNTRIES[d.country]}</span>{d.verification === "verified" && <VerifiedMark className="text-[#a9dcc2]" />}</p></div>
          <ContactSheet dealerId={d.id} seller={d.name} label="Nachricht schreiben" size="md" className="max-sm:col-span-2" />
        </div>
      </header>
      <Breadcrumbs className="container-page pt-5" items={[{ label: "Händler", href: "/haendler" }, { label: d.name, href: `/haendler/${d.slug}` }]} />
      <div className="container-page grid gap-x-10 gap-y-10 py-7 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <section id="bestand" className="scroll-mt-20">
            <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-3xl">{plural(total, "Fahrzeug", "Fahrzeuge")}</h2></div>
            <nav aria-label="Bestand filtern" className="mt-4 flex flex-wrap gap-2">
              <Link scroll={false} href={href({ typ: [] })} aria-current={!f.typ.length ? "true" : undefined} className={cn(chip, !f.typ.length ? "border-primary bg-primary text-white" : "border-input hover:border-primary")}>Alle</Link>
              {types.map((t) => <Link scroll={false} key={t} href={href({ typ: [t] })} aria-current={f.typ.includes(t) ? "true" : undefined} className={cn(chip, f.typ.includes(t) ? "border-primary bg-primary text-white" : "border-input hover:border-primary")}>{CATEGORIES[t].label}</Link>)}
            </nav>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.98rem]">
              <span className="flex flex-wrap gap-x-3"><span className="text-muted-foreground">Preis</span>{[undefined, 30000, 60000, 100000].map((p) => <Link scroll={false} key={p ?? 0} href={href({ preisBis: p })} className={cn("underline-offset-4 hover:underline", f.preisBis === p && "font-semibold underline")}>{p ? `bis ${money(p)}` : "beliebig"}</Link>)}</span>
              <span className="flex flex-wrap gap-x-3"><span className="text-muted-foreground">Sortieren</span>{(["neu", "preis", "preis-ab"] as const).map((s) => <Link scroll={false} key={s} href={href({ sort: s })} className={cn("underline-offset-4 hover:underline", f.sort === s && "font-semibold underline")}>{SORTS[s]}</Link>)}</span>
            </div>
            {items.length === 0 ? <p className="mt-6 rounded-lg bg-muted px-6 py-10 text-center text-muted-foreground">{all.total ? "Kein Fahrzeug passt zu dieser Auswahl." : "Zurzeit sind keine Fahrzeuge online."}</p> : <ul className="mt-5 grid gap-5 sm:grid-cols-2">{items.map((l) => <li key={l.id}><ListingCard listing={l} /></li>)}</ul>}
            {pages > 1 && <nav aria-label="Seiten" className="mt-7 flex items-center justify-center gap-4">{f.seite > 1 && <Button asChild variant="outline"><Link href={href({ seite: f.seite - 1 })}>Vorherige Seite</Link></Button>}<span className="nums">Seite {num(f.seite)} von {num(pages)}</span>{f.seite < pages && <Button asChild variant="outline"><Link href={href({ seite: f.seite + 1 })}>Nächste Seite</Link></Button>}</nav>}
          </section>
          {d.description && <section className="mt-12"><h2 className="text-3xl">Über uns</h2><p className="mt-3 max-w-[42rem] whitespace-pre-line">{d.description}</p></section>}
          <section id="impressum" className="mt-12 scroll-mt-20 border-t pt-7"><h2 className="text-2xl">Impressum</h2>
            <p className="mt-3">{d.legalName}<br />{d.street}<br />{d.postalCode} {d.city}, {COUNTRIES[d.country]}</p>
            <dl className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-[auto_1fr]">{([["Vertreten durch", d.legalRepresentative], ["Telefon", d.phone], ["E-Mail", d.email], ["Register", d.registerEntry], ["USt-IdNr. / UID", d.vatId], ["Aufsichtsbehörde", d.supervisoryAuthority]] as const).filter(([, v]) => v).map(([k, v]) => <div key={k} className="contents"><dt className="text-muted-foreground">{k}</dt><dd>{v}</dd></div>)}</dl>
          </section>
        </div>
        <aside className="grid content-start gap-7">
          <div><h2 className="text-2xl">Kontakt</h2>
            <ul className="mt-3 grid gap-2.5">
              <li><a href={`tel:${tel(d.phone)}`} className="flex items-center gap-2.5 hover:underline"><Phone aria-hidden className="size-5 text-muted-foreground" />{d.phone}</a></li>
              {d.whatsapp && <li><a href={`https://wa.me/${tel(d.whatsapp).replace("+", "")}`} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 hover:underline"><MessageCircle aria-hidden className="size-5 text-muted-foreground" />WhatsApp</a></li>}
              <li><a href={`mailto:${d.email}`} className="flex items-center gap-2.5 break-all hover:underline"><Mail aria-hidden className="size-5 shrink-0 text-muted-foreground" />{d.email}</a></li>
              {/^https?:\/\//.test(d.website) && <li><a href={d.website} target="_blank" rel="noreferrer nofollow ugc" className="flex items-center gap-2.5 break-all hover:underline"><Globe aria-hidden className="size-5 shrink-0 text-muted-foreground" />{d.website.replace(/^https?:\/\//, "")}</a></li>}
              <li className="flex gap-2.5"><MapPin aria-hidden className="size-5 shrink-0 text-muted-foreground" /><span>{d.street}<br />{d.postalCode} {d.city}</span></li>
            </ul>
          </div>
          {d.openingHours.length > 0 && <div><h2 className="text-2xl">Öffnungszeiten</h2><dl className="mt-3 grid gap-2">{d.openingHours.map((h) => <div key={h.day}><dt className="flex items-center gap-2.5 font-medium"><Clock aria-hidden className="size-5 shrink-0 text-muted-foreground" />{h.day}</dt><dd className="nums pl-7.5 text-muted-foreground">{h.hours}</dd></div>)}</dl></div>}
          {d.lat !== null && d.lng !== null && <ClickMap lat={d.lat} lng={d.lng} label={d.name} address={`${d.street}, ${d.postalCode} ${d.city}`} />}
        </aside>
      </div>
    </>
  );
}
