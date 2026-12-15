import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { VehicleCard } from "@/components/VehicleCard";
import { loadCardMarks, marksFor } from "@/lib/account";
import { blankFilters, searchHref } from "@/lib/filters";
import { formatOfferCount } from "@/lib/format";
import {
  getManufacturer,
  listManufacturers,
  manufacturerHref,
  manufacturerLogoPath,
  type Manufacturer,
} from "@/lib/manufacturers";
import { searchOfferPage } from "@/lib/published-listings";

export const instant = false;

type BrandPageProps = {
  params: Promise<{ slug: string }>;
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

  const title = `${manufacturer.name} Wohnmobile & Wohnwagen kaufen`;
  const description = `${manufacturer.summary} ${manufacturer.knownFor}. Aktuelle ${manufacturer.name}-Inserate auf Caravamo.`;
  const path = manufacturerHref(manufacturer);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
      locale: "de_DE",
      images: [{ url: manufacturerLogoPath(manufacturer), alt: `${manufacturer.name} Logo` }],
    },
  };
}

export default async function ManufacturerPage({ params }: BrandPageProps) {
  const { slug } = await params;
  const manufacturer = getManufacturer(slug);
  if (!manufacturer) {
    notFound();
  }

  return (
    <Suspense fallback={<p className="page-shell py-12 text-sm text-muted">Angebote werden geladen.</p>}>
      <ManufacturerBody manufacturer={manufacturer} />
    </Suspense>
  );
}

async function ManufacturerBody({ manufacturer }: { manufacturer: Manufacturer }) {
  const filters = { ...blankFilters(), brand: manufacturer.name };
  const [{ offers, total }, marks] = await Promise.all([
    searchOfferPage(filters, 1, "neueste", 24),
    loadCardMarks(manufacturerHref(manufacturer)),
  ]);
  const searchLink = searchHref(filters);
  const related = listManufacturers()
    .filter((entry) => entry.slug !== manufacturer.slug)
    .slice(0, 6);

  return (
    <article className="page-shell py-10 sm:py-14">
      <p className="text-sm text-muted">
        <Link href="/marken" className="font-medium text-pine hover:underline">
          Alle Marken
        </Link>
        <span aria-hidden="true"> · </span>
        {manufacturer.name}
      </p>

      <header className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,14rem)_1fr] lg:items-center">
        <div className="relative aspect-[2/1] overflow-hidden rounded-[1.25rem] border border-line bg-card">
          <Image
            src={manufacturerLogoPath(manufacturer)}
            alt={`${manufacturer.name} Logo`}
            fill
            priority
            sizes="224px"
            className="object-contain p-4"
          />
        </div>
        <div>
          <p className="text-sm font-semibold tracking-[0.14em] text-copper-dark uppercase">Hersteller</p>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            {manufacturer.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted">{manufacturer.summary}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted">
            {manufacturer.group ? (
              <span className="rounded-full border border-line bg-mist px-3 py-1">{manufacturer.group}</span>
            ) : null}
            <span className="rounded-full border border-line bg-mist px-3 py-1">{manufacturer.focus}</span>
            <span className="rounded-full border border-line bg-mist px-3 py-1">
              {total > 0 ? formatOfferCount(total) : "Aktuell keine Inserate"}
            </span>
          </div>
        </div>
      </header>

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              {manufacturer.name} auf Caravamo
            </h2>
            <p className="mt-2 text-sm text-muted">Aktuelle Angebote dieser Marke.</p>
          </div>
          {total > 0 ? (
            <Link href={searchLink} className="text-sm font-semibold text-pine hover:underline">
              Alle {manufacturer.name}-Inserate
            </Link>
          ) : null}
        </div>

        {offers.length === 0 ? (
          <div className="mt-6 rounded-[1.35rem] border border-dashed border-line bg-card px-6 py-12 text-center">
            <p className="font-display text-lg font-semibold">
              Aktuell kein Fahrzeug von {manufacturer.name} inseriert
            </p>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-muted">
              Sobald Händler oder Privatpersonen ein {manufacturer.name}-Fahrzeug einstellen, erscheint es hier.
              Schau dir in der Zwischenzeit ähnliche Marken an oder inseriere selbst.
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
      </section>

      <section className="mt-14 border-t border-line pt-12">
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Über {manufacturer.name}
        </h2>
        <p className="mt-4 max-w-3xl text-base leading-8 text-muted">{manufacturer.seoBody}</p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div className="rounded-[1.25rem] border border-line bg-card p-5">
            <h3 className="font-display text-lg font-semibold">Bekannt für</h3>
            <p className="mt-2 text-sm leading-7 text-muted">{manufacturer.knownFor}</p>
          </div>
          <div className="rounded-[1.25rem] border border-line bg-card p-5">
            <h3 className="font-display text-lg font-semibold">Stärken</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-7 text-muted">
              {manufacturer.strengths.map((strength) => (
                <li key={strength}>{strength}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mt-14">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold tracking-tight">Weitere Marken</h2>
          <Link href="/marken" className="text-sm font-semibold text-pine hover:underline">
            Alle Marken
          </Link>
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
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
