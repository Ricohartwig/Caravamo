import type { Metadata } from "next";
import Link from "next/link";
import { BrandGrid } from "@/components/BrandGrid";
import { listManufacturers } from "@/lib/manufacturers";
import { brandsIndexJsonLd } from "@/lib/manufacturer-seo";
import { serializeJsonLd } from "@/lib/listing-seo";

const title = "Wohnmobil- und Wohnwagen-Hersteller | Caravamo";
const description =
  "Alle wichtigen Camper-Hersteller auf Caravamo: Challenger, Mini Freestyle, Mooveo, Hymer, Knaus, Hobby, Adria und viele mehr. Markenseiten mit Hintergrund, Baureihen und aktuellen Inseraten.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/marken" },
  openGraph: {
    title,
    description,
    url: "/marken",
    type: "website",
    locale: "de_DE",
    images: [{ url: "/media/hero-camper.jpg", alt: "Wohnmobile und Wohnwagen auf Caravamo" }],
  },
};

export default function BrandsIndexPage() {
  const manufacturers = listManufacturers();
  const featured = manufacturers.filter((entry) => entry.rank <= 20);
  const remaining = manufacturers.filter((entry) => entry.rank > 20);
  const jsonLd = brandsIndexJsonLd(manufacturers);

  return (
    <div className="page-shell py-6 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />

      <nav aria-label="Brotkrumen" className="text-sm text-muted">
        <Link href="/" className="font-medium text-pine hover:underline">
          Startseite
        </Link>
        <span aria-hidden="true"> › </span>
        <span className="text-ink">Marken</span>
      </nav>

      <h1 className="font-display mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
        Fahrzeuge nach Marke finden
      </h1>
      <p className="mt-2 max-w-3xl text-sm leading-7 text-muted sm:text-base">
        Challenger, Mini Freestyle und Mooveo stehen vorne – danach die wichtigsten Wohnmobil- und Wohnwagen-Hersteller
        Europas. Jede Markenseite bündelt Positionierung, Baureihen oder Schwerpunkte, Typfilter und die aktuellen
        Inserate auf Caravamo. So findest du schneller das passende Fahrzeug – von Campervan bis Premium-Liner.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
        Die Übersicht deckt Premiummarken wie Hymer und Carthago ebenso ab wie Einstiegs- und Van-Spezialisten. Filtere
        in der{" "}
        <Link href="/suche" className="font-semibold text-pine hover:underline">
          Suche
        </Link>{" "}
        nach Marke oder starte über eine Markenseite mit Aufbau-Chips. Händler findest du unter{" "}
        <Link href="/haendler" className="font-semibold text-pine hover:underline">
          Händler finden
        </Link>
        .
      </p>
      <p className="mt-1.5 text-sm text-muted">{manufacturers.length} Marken im Überblick</p>

      {featured.length > 0 ? (
        <section className="mt-7">
          <h2 className="font-display text-lg font-semibold tracking-tight sm:text-xl">Beliebte Hersteller</h2>
          <p className="mt-1 text-sm text-muted">Häufig gesuchte Marken mit eigener SEO-Seite und Inseratsfilter.</p>
          <div className="mt-4">
            <BrandGrid manufacturers={featured} />
          </div>
        </section>
      ) : null}

      {remaining.length > 0 ? (
        <section className="mt-8">
          <h2 className="font-display text-lg font-semibold tracking-tight sm:text-xl">Weitere Marken</h2>
          <p className="mt-1 text-sm text-muted">Van-Spezialisten, Wohnwagen und weitere Hersteller im Überblick.</p>
          <div className="mt-4">
            <BrandGrid manufacturers={remaining} />
          </div>
        </section>
      ) : null}
    </div>
  );
}
