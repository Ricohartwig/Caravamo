import type { Metadata } from "next";
import Link from "next/link";
import { BrandGrid } from "@/components/BrandGrid";
import { listManufacturers } from "@/lib/manufacturers";

export const metadata: Metadata = {
  title: "Wohnmobil- und Wohnwagen-Hersteller",
  description:
    "Alle wichtigen Camper-Hersteller auf Caravamo: Challenger, Mini Freestyle, Mooveo, Hymer, Knaus, Hobby und viele mehr. Markenseiten mit aktuellen Inseraten und Markeninfos.",
  alternates: { canonical: "/marken" },
  openGraph: {
    title: "Wohnmobil- und Wohnwagen-Hersteller",
    description: "Finde Fahrzeuge nach Marke – von Challenger bis Sun Living.",
    url: "/marken",
    type: "website",
    locale: "de_DE",
  },
};

export default function BrandsIndexPage() {
  const manufacturers = listManufacturers();

  return (
    <div className="page-shell py-10 sm:py-14">
      <p className="text-sm text-muted">
        <Link href="/" className="font-medium text-pine hover:underline">
          Startseite
        </Link>
        <span aria-hidden="true"> · </span>
        Marken
      </p>
      <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
        Fahrzeuge nach Marke finden
      </h1>
      <p className="mt-3 max-w-2xl text-muted">
        Challenger, Mini Freestyle und Mooveo stehen vorne – danach die wichtigsten Wohnmobil- und Wohnwagen-Hersteller
        Europas. Jede Marke hat eine eigene Seite mit Inseraten und Hintergrundinfos.
      </p>
      <p className="mt-2 text-sm text-muted">{manufacturers.length} Marken im Überblick</p>
      <div className="mt-8">
        <BrandGrid manufacturers={manufacturers} />
      </div>
    </div>
  );
}
