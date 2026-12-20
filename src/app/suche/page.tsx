import { Suspense } from "react";
import type { Metadata } from "next";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { searchVehicles, type SearchFilters } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Fahrzeugsuche",
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function toNumber(value: string | undefined) {
  if (!value) {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<main id="main-content">Suche wird geladen.</main>}>
      <SearchContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters: SearchFilters = {
    offer: first(params.offer),
    category: first(params.category),
    body: first(params.body),
    drivetrain: first(params.drivetrain),
    make: first(params.make),
    minPrice: toNumber(first(params.minPrice)),
    maxPrice: toNumber(first(params.maxPrice)),
    maxGvw: toNumber(first(params.maxGvw)),
    maxLength: toNumber(first(params.maxLength)),
    sleeps: toNumber(first(params.sleeps)),
    maxSleeps: toNumber(first(params.maxSleeps)),
    city: first(params.city),
    zip: first(params.zip),
    radius: toNumber(first(params.radius)),
    profil: first(params.profil),
    slug: first(params.slug),
  };
  const vehicles = await searchVehicles(filters);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 outline-none sm:px-6"
    >
      <h1 className="text-3xl font-semibold">Fahrzeugsuche</h1>
      <p
        className="text-muted-foreground mt-2 text-sm tabular-nums"
        data-numeric
      >
        {vehicles.length} Treffer
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {vehicles.map((vehicle) => (
          <VehicleCard key={vehicle.id ?? vehicle.slug} vehicle={vehicle} />
        ))}
      </div>
    </main>
  );
}
