import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  ExternalLink,
  Factory,
  MapPin,
  Shapes,
} from "lucide-react";
import { VehicleCard } from "@/components/VehicleCard";
import { loadCardMarks, marksFor } from "@/lib/account";
import { blankFilters, searchHref, type VehicleFilters } from "@/lib/filters";
import { formatOfferCount } from "@/lib/format";
import { serializeJsonLd } from "@/lib/listing-seo";
import {
  getManufacturer,
  listManufacturers,
  manufacturerHref,
  manufacturerLogoPath,
  manufacturerWebsiteUrl,
  relatedManufacturers,
  type Manufacturer,
} from "@/lib/manufacturers";
import {
  manufacturerHeroImage,
  resolveManufacturerContent,
} from "@/lib/manufacturer-profiles";
import { manufacturerJsonLd } from "@/lib/manufacturer-seo";
import { countOffers, searchOfferPage } from "@/lib/published-listings";
import {
  offerSorts,
  parseOfferSort,
  parseSearchPage,
  type OfferSort,
} from "@/lib/search-query";

export const instant = false;

type BrandPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export function generateStaticParams() {
  return listManufacturers().map((manufacturer) => ({ slug: manufacturer.slug }));
}

export async function generateMetadata({ params }: BrandPageProps): Promise<Metadata> {
  const { slug } = await params;
  const manufacturer = getManufacturer(slug);
  if (!manufacturer) {
    return { title: "Marke nicht gefunden", robots: { index: false, follow: false } };
  }

  const content = resolveManufacturerContent(manufacturer);
  const title = `${manufacturer.name} Wohnmobile & Wohnwagen kaufen | Caravamo`;
  const description = `${content.history} Aktuelle ${manufacturer.name}-Inserate auf Caravamo vergleichen – mit Filtern nach Aufbau, Preis und Erstzulassung.`;
  const path = manufacturerHref(manufacturer);
  const hero = manufacturerHeroImage(manufacturer);

  return {
    title: { absolute: title },
    description: clip(description, 160),
    alternates: { canonical: path },
    openGraph: {
      title,
      description: clip(description, 160),
      url: path,
      type: "website",
      locale: "de_DE",
      images: [
        { url: hero, alt: `${manufacturer.name} Reisemobile` },
        { url: manufacturerLogoPath(manufacturer), alt: `${manufacturer.name} Logo` },
      ],
    },
  };
}

export default async function ManufacturerPage({ params, searchParams }: BrandPageProps) {
  const { slug } = await params;
  const manufacturer = getManufacturer(slug);
  if (!manufacturer) {
    notFound();
  }

  return (
    <Suspense fallback={<p className="page-shell py-12 text-sm text-muted">Angebote werden geladen.</p>}>
      <ManufacturerBody manufacturer={manufacturer} searchParams={searchParams} />
    </Suspense>
  );
}

async function ManufacturerBody({
  manufacturer,
  searchParams,
}: {
  manufacturer: Manufacturer;
  searchParams: BrandPageProps["searchParams"];
}) {
  const params = await searchParams;
  const content = resolveManufacturerContent(manufacturer);
  const sort = parseOfferSort(params.sort);
  const page = parseSearchPage(params.page);
  const body = pickBodyFilter(params.body, content.vehicleTypes);
  const filters = brandFilters(manufacturer, body);
  const pageSize = 12;

  const typeFilters = content.vehicleTypes.slice(0, 5).map((type) => ({
    body: type,
    filters: brandFilters(manufacturer, type),
  }));
  const allFilters = brandFilters(manufacturer);

  const [{ offers, total }, marks, brandTotal, typeCounts] = await Promise.all([
    searchOfferPage(filters, page, sort, pageSize),
    loadCardMarks(manufacturerHref(manufacturer)),
    body ? countOffers(allFilters) : Promise.resolve(0),
    Promise.all(typeFilters.map(async (entry) => ({ body: entry.body, total: await countOffers(entry.filters) }))),
  ]);

  const allTotal = body ? brandTotal : total;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(page, pages);
  const searchLink = searchHref(filters);
  const allSearchLink = searchHref(allFilters);
  const website = manufacturerWebsiteUrl(manufacturer);
  const related = relatedManufacturers(manufacturer, 6);
  const hero = manufacturerHeroImage(manufacturer);
  const series = content.series ?? [];
  const jsonLd = manufacturerJsonLd(manufacturer, offers, allTotal);

  return (
    <article className="pb-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />

      <div className="page-shell pt-5 sm:pt-6">
        <nav aria-label="Brotkrumen" className="text-sm text-muted">
          <Link href="/" className="font-medium text-pine hover:underline">
            Startseite
          </Link>
          <span aria-hidden="true"> › </span>
          <Link href="/marken" className="font-medium text-pine hover:underline">
            Marken
          </Link>
          <span aria-hidden="true"> › </span>
          <span className="text-ink">{manufacturer.name}</span>
        </nav>

        <header className="mt-3 grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-stretch">
          <div className="flex flex-col justify-center">
            <div className="relative mb-3 h-14 w-40 overflow-hidden rounded-xl border border-line bg-card sm:h-16 sm:w-48">
              <Image
                src={manufacturerLogoPath(manufacturer)}
                alt={`${manufacturer.name} Logo`}
                fill
                priority
                sizes="208px"
                className="object-contain p-2.5"
              />
            </div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl lg:text-[2.15rem] lg:leading-tight">
              {content.headline}
            </h1>
            <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 text-sm text-muted">
              {content.usps.map((usp) => (
                <li key={usp} className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-copper-dark" />
                  {usp}
                </li>
              ))}
              <li className="flex items-center gap-2 font-medium text-pine">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-pine" />
              {allTotal > 0 ? formatOfferCount(allTotal) : "Aktuell keine Inserate"}
            </li>
          </ul>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted sm:text-base">{content.history}</p>
        </div>

          <div className="relative min-h-[13rem] overflow-hidden rounded-[1.25rem] border border-line bg-pine-deep sm:min-h-[18rem]">
            <Image
              src={hero}
              alt={`Lifestyle-Motiv zu ${manufacturer.name}`}
              fill
              priority
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-pine-deep/55 via-transparent to-pine-deep/10"
            />
          </div>
        </header>

        <dl className="mt-5 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          <InfoTile
            icon={<CalendarDays aria-hidden="true" className="size-4" />}
            label="Gründung"
            value={content.founded ?? "Auf Anfrage / siehe Markenhistorie"}
          />
          <InfoTile
            icon={<Building2 aria-hidden="true" className="size-4" />}
            label="Hauptsitz / Gruppe"
            value={content.headquarters ?? manufacturer.group}
          />
          <InfoTile
            icon={<Factory aria-hidden="true" className="size-4" />}
            label={series.length > 0 ? "Modellreihen" : "Schwerpunkte"}
            value={series.length > 0 ? series.map((entry) => entry.name).join(", ") : manufacturer.focus}
          />
          <InfoTile
            icon={<Shapes aria-hidden="true" className="size-4" />}
            label="Fahrzeugarten"
            value={content.vehicleTypes.join(", ")}
          />
        </dl>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          {website ? (
            <a href={website} target="_blank" rel="noreferrer" className="btn-secondary h-10 w-full sm:w-auto">
              Marken-Website besuchen
              <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
            </a>
          ) : null}
          <Link href={`/haendler?q=${encodeURIComponent(manufacturer.name)}`} className="btn-primary h-10 w-full sm:w-auto">
            Händlernetzwerk anzeigen
            <MapPin aria-hidden="true" className="size-4 shrink-0" />
          </Link>
          <Link href={allSearchLink} className="btn-secondary h-10 w-full sm:w-auto">
            <span className="truncate">Alle {manufacturer.name}-Inserate in der Suche</span>
            <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </Link>
        </div>
      </div>

      {series.length > 0 ? (
        <section className="page-shell mt-9">
          <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">Modellreihen im Überblick</h2>
          <p className="mt-1.5 max-w-2xl text-sm text-muted">
            Die wichtigsten Baureihen von {manufacturer.name} – ohne erfundene Preise, mit Fokus auf Aufbau und Nutzung.
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {series.map((entry) => (
              <li key={entry.name} className="overflow-hidden rounded-[1.25rem] border border-line bg-card">
                <div className="relative aspect-[16/10] bg-mist">
                  <Image
                    src={seriesImage(entry.focus ?? manufacturer.focus)}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 20vw, (min-width: 640px) 40vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-display text-base font-semibold tracking-tight">{entry.name}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-muted">{entry.blurb}</p>
                  {entry.focus ? (
                    <p className="mt-3 inline-flex rounded-full border border-line bg-mist px-2.5 py-1 text-xs font-medium text-muted">
                      {entry.focus}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="page-shell mt-9">
          <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">Schwerpunkte</h2>
          <p className="mt-1.5 max-w-2xl text-sm text-muted">
            Typische Fahrzeugarten und Stärken von {manufacturer.name} – als Einstieg in die Suche.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {content.vehicleTypes.map((type) => (
              <li key={type}>
                <Link
                  href={brandPageHref(manufacturer.slug, { body: type, sort })}
                  className="inline-flex rounded-full border border-line bg-card px-3.5 py-2 text-sm font-medium transition hover:border-pine/35 hover:bg-mist"
                >
                  {type}
                </Link>
              </li>
            ))}
            {manufacturer.strengths.map((strength) => (
              <li
                key={strength}
                className="inline-flex rounded-full border border-dashed border-line bg-mist/70 px-3.5 py-2 text-sm text-muted"
              >
                {strength}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="page-shell mt-9">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
              Aktuelle {manufacturer.name}-Inserate auf Caravamo
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              {allTotal > 0
                ? `${formatOfferCount(allTotal)} von ${manufacturer.name} – echte Bestandszahlen aus der Marktsuche.`
                : `Sobald Händler oder Privatpersonen ein ${manufacturer.name}-Fahrzeug einstellen, erscheint es hier.`}
            </p>
          </div>
          {allTotal > 0 ? (
            <Link href={allSearchLink} className="text-sm font-semibold text-pine hover:underline">
              Alle {new Intl.NumberFormat("de-DE").format(allTotal)} {manufacturer.name}-Fahrzeuge ansehen
            </Link>
          ) : null}
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <TypeChip
            href={brandPageHref(manufacturer.slug, { sort })}
            active={!body}
            label={`Alle (${new Intl.NumberFormat("de-DE").format(allTotal)})`}
          />
          {typeCounts.map((entry) => (
            <TypeChip
              key={entry.body}
              href={brandPageHref(manufacturer.slug, { body: entry.body, sort })}
              active={body === entry.body}
              label={`${shortBodyLabel(entry.body)} (${new Intl.NumberFormat("de-DE").format(entry.total)})`}
            />
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <BrandSortForm manufacturer={manufacturer} body={body} sort={sort} />
          {total > 0 ? (
            <Link href={searchLink} className="text-sm font-semibold text-pine hover:underline">
              In der Suche öffnen →
            </Link>
          ) : null}
        </div>

        {offers.length === 0 ? (
          <div className="mt-6 rounded-[1.35rem] border border-dashed border-line bg-card px-6 py-12 text-center">
            <p className="font-display text-lg font-semibold">
              Aktuell kein Fahrzeug von {manufacturer.name}
              {body ? ` als ${shortBodyLabel(body)}` : ""} inseriert
            </p>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-muted">
              Schau dir ähnliche Marken an, öffne die allgemeine Suche oder inseriere selbst.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/suche" className="btn-secondary">
                Zur Suche
              </Link>
              <Link href="/inserieren" className="btn-primary">
                Fahrzeug inserieren
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        ) : (
          <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((vehicle) => (
              <li key={vehicle.id}>
                <VehicleCard vehicle={vehicle} marks={marksFor(vehicle.id, marks)} />
              </li>
            ))}
          </ul>
        )}

        <BrandPager
          slug={manufacturer.slug}
          body={body}
          sort={sort}
          page={current}
          pages={pages}
        />
      </section>

      <section className="page-shell mt-9 border-t border-line pt-8">
        <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">Über {manufacturer.name}</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted sm:text-base">{content.seoBody}</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-card p-4">
            <h3 className="font-display text-base font-semibold">Bekannt für</h3>
            <p className="mt-1.5 text-sm leading-6 text-muted">{manufacturer.knownFor}</p>
          </div>
          <div className="rounded-xl border border-line bg-card p-4">
            <h3 className="font-display text-base font-semibold">Stärken</h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-6 text-muted">
              {manufacturer.strengths.map((strength) => (
                <li key={strength}>{strength}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-4 text-sm text-muted">
          Weiter stöbern:{" "}
          <Link href={searchHref(brandFilters(manufacturer))} className="font-semibold text-pine hover:underline">
            {manufacturer.name} in der Suche
          </Link>
          {" · "}
          <Link href="/haendler" className="font-semibold text-pine hover:underline">
            Händler finden
          </Link>
          {" · "}
          <Link href="/marken" className="font-semibold text-pine hover:underline">
            Alle Marken
          </Link>
        </p>
      </section>

      <section className="page-shell mt-9">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">Verwandte Marken</h2>
          <Link href="/marken" className="text-sm font-semibold text-pine hover:underline">
            Alle Marken
          </Link>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {related.map((entry) => (
            <li key={entry.slug}>
              <Link
                href={manufacturerHref(entry)}
                className="flex h-full flex-col overflow-hidden rounded-[1.1rem] border border-line bg-card transition hover:border-pine/30"
              >
                <div className="relative aspect-[2/1] bg-mist/60">
                  <Image
                    src={manufacturerLogoPath(entry)}
                    alt=""
                    fill
                    sizes="160px"
                    className="object-contain p-2"
                  />
                </div>
                <p className="border-t border-line px-3 py-2 text-sm font-semibold">{entry.name}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}

function TypeChip({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={`inline-flex rounded-full px-3.5 py-2 text-sm font-semibold transition ${
        active
          ? "bg-pine text-foam"
          : "border border-line bg-card text-ink hover:border-pine/35 hover:bg-mist"
      }`}
    >
      {label}
    </Link>
  );
}

function BrandSortForm({
  manufacturer,
  body,
  sort,
}: {
  manufacturer: Manufacturer;
  body: string;
  sort: OfferSort;
}) {
  return (
    <form action={manufacturerHref(manufacturer)} method="get" className="flex flex-wrap items-center gap-2">
      {body ? <input type="hidden" name="body" value={body} /> : null}
      <label htmlFor="marke-sort" className="text-sm font-medium">
        Sortieren nach
      </label>
      <select
        id="marke-sort"
        name="sort"
        key={sort}
        defaultValue={sort}
        className="field-control mt-0 h-11 py-2 text-sm"
      >
        {offerSorts.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      <button type="submit" className="btn-secondary h-11">
        Anwenden
      </button>
      <script
        dangerouslySetInnerHTML={{
          __html: `(function(){var select=document.getElementById("marke-sort");if(!select||select.getAttribute("data-ready")==="1")return;select.setAttribute("data-ready","1");select.addEventListener("change",function(){if(select.form)select.form.requestSubmit();});})();`,
        }}
      />
    </form>
  );
}

function BrandPager({
  slug,
  body,
  sort,
  page,
  pages,
}: {
  slug: string;
  body: string;
  sort: OfferSort;
  page: number;
  pages: number;
}) {
  if (pages <= 1) {
    return null;
  }

  const current = Math.min(Math.max(page, 1), pages);
  const start = Math.max(1, Math.min(current - 2, pages - 4));
  const numbers = Array.from({ length: Math.min(5, pages) }, (_, index) => start + index).filter(
    (number) => number <= pages,
  );

  return (
    <nav aria-label="Seiten" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      {current > 1 ? (
        <PageLink href={brandPageHref(slug, { body, sort, page: current - 1 })}>Zurück</PageLink>
      ) : null}
      {numbers.map((number) => (
        <PageLink key={number} href={brandPageHref(slug, { body, sort, page: number })} current={number === current}>
          {number}
        </PageLink>
      ))}
      {current < pages ? (
        <PageLink href={brandPageHref(slug, { body, sort, page: current + 1 })}>Nächste Seite</PageLink>
      ) : null}
    </nav>
  );
}

function PageLink({ href, current = false, children }: { href: string; current?: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={`inline-flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-semibold ${
        current ? "bg-pine text-foam" : "border border-line bg-card hover:bg-sand"
      }`}
    >
      {children}
    </Link>
  );
}

function InfoTile({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-card px-3.5 py-3">
      <dt className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-muted uppercase">
        <span className="text-pine">{icon}</span>
        {label}
      </dt>
      <dd className="mt-1.5 text-sm leading-5 text-ink">{value}</dd>
    </div>
  );
}

function brandFilters(manufacturer: Manufacturer, body = ""): VehicleFilters {
  return { ...blankFilters(), brand: manufacturer.name, body };
}

function brandPageHref(
  slug: string,
  options: { body?: string; sort?: OfferSort; page?: number } = {},
): string {
  const params = new URLSearchParams();
  if (options.body) {
    params.set("body", options.body);
  }
  if (options.sort && options.sort !== "neueste") {
    params.set("sort", options.sort);
  }
  if (options.page && options.page > 1) {
    params.set("page", String(options.page));
  }
  const query = params.toString();
  return query ? `/marke/${slug}?${query}` : `/marke/${slug}`;
}

function pickBodyFilter(value: string | string[] | undefined, allowed: readonly string[]): string {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) {
    return "";
  }
  return allowed.find((entry) => entry === raw) ?? "";
}

function shortBodyLabel(body: string): string {
  if (body === "Kastenwagen (Campervan)") {
    return "Campervans";
  }
  if (body === "Familien-Wohnwagen") {
    return "Wohnwagen";
  }
  if (body === "Mini-Wohnwagen (Tear Drop)") {
    return "Mini-Wohnwagen";
  }
  return body;
}

function seriesImage(focus: string): string {
  const lower = focus.toLocaleLowerCase("de-DE");
  if (lower.includes("wohnwagen") || lower.includes("caravan")) {
    return "/media/browse-caravan.jpg";
  }
  if (lower.includes("van") || lower.includes("camper") || lower.includes("kasten")) {
    return "/media/browse-van.jpg";
  }
  return "/media/hero-camper.jpg";
}

function clip(text: string, limit: number): string {
  if (text.length <= limit) {
    return text;
  }
  return `${text.slice(0, limit - 1).trimEnd()}…`;
}
