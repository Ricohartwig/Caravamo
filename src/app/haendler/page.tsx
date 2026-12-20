import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getPublicDealers } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Händlerverzeichnis",
};

export default function DealersPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; make?: string; service?: string }>;
}) {
  return (
    <Suspense fallback={<main id="main-content">Händler werden geladen.</main>}>
      <DealersContent searchParams={searchParams} />
    </Suspense>
  );
}

async function DealersContent({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; make?: string; service?: string }>;
}) {
  const filters = await searchParams;
  const dealers = (await getPublicDealers()).filter((dealer) => {
    if (filters.city && !dealer.cities.includes(filters.city)) return false;
    if (filters.make && !dealer.makes.includes(filters.make)) return false;
    if (filters.service && !dealer.services.includes(filters.service))
      return false;
    return true;
  });

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 outline-none sm:px-6"
    >
      <h1 className="text-3xl font-semibold">Händlerverzeichnis</h1>
      <p className="text-muted-foreground mt-2">
        Geprüfte Fachhändler mit Standort, Marken und Service.
      </p>
      <form className="mt-6 grid gap-3 md:grid-cols-4" method="get">
        <input
          name="city"
          defaultValue={filters.city}
          placeholder="Stadt"
          className="border-input bg-card h-11 rounded-lg border px-3"
        />
        <input
          name="make"
          defaultValue={filters.make}
          placeholder="Marke"
          className="border-input bg-card h-11 rounded-lg border px-3"
        />
        <input
          name="service"
          defaultValue={filters.service}
          placeholder="Service, z. B. g607"
          className="border-input bg-card h-11 rounded-lg border px-3"
        />
        <button
          type="submit"
          className="bg-primary text-primary-foreground h-11 rounded-lg px-4"
        >
          Filtern
        </button>
      </form>
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {dealers.map((dealer) => (
          <li
            key={dealer.id ?? dealer.slug}
            className="border-border bg-card rounded-xl border p-5"
          >
            <h2 className="text-xl font-semibold">
              <Link href={`/haendler/${dealer.slug}`}>{dealer.name}</Link>
            </h2>
            <p className="text-muted-foreground mt-2 text-sm">
              {dealer.cities.join(", ") || "Standort folgt"}
            </p>
            <p className="mt-2 text-sm tabular-nums" data-numeric>
              {dealer.stockCount} Fahrzeuge · {dealer.rating_count ?? 0}{" "}
              Bewertungen
            </p>
          </li>
        ))}
      </ul>
      {dealers.length === 0 ? (
        <p className="text-muted-foreground mt-6 text-sm">
          Keine Händler geladen. Die öffentliche Datenbank ist in dieser
          Umgebung optional.
        </p>
      ) : null}
    </main>
  );
}
