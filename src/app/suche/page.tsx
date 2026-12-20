import { Suspense } from "react";
import type { Metadata } from "next";
import { ListingBeacon } from "@/components/listing-beacon";
import { NaturalSearch } from "@/components/search/natural-search";
import { SearchExperience } from "@/components/search/search-experience";
import { featureFlags } from "@/lib/feature-flags";
import { runVehicleSearch } from "@/lib/search/query-builder";
import {
  parseSearchParams,
  searchSeo,
  type RawSearchParams,
} from "@/lib/search/schema";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}): Promise<Metadata> {
  const filters = parseSearchParams(await searchParams);
  const seo = searchSeo(filters);
  return {
    title: "Fahrzeugsuche",
    robots: seo.index
      ? { index: true, follow: true }
      : { index: false, follow: true },
    alternates: { canonical: seo.canonicalPath },
  };
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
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
  searchParams: Promise<RawSearchParams>;
}) {
  const filters = parseSearchParams(await searchParams);
  const result = await runVehicleSearch(filters);
  return (
    <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
      <ListingBeacon vehicleIds={result.items.map((item) => item.id)} eventType="impression" />
      {featureFlags.aiPilot ? (
        <div className="mx-auto w-full max-w-6xl px-4 pt-6">
          <NaturalSearch />
        </div>
      ) : null}
      <SearchExperience
        key={JSON.stringify(filters)}
        initialFilters={filters}
        result={result}
        rentalEnabled={featureFlags.rental}
        max15Enabled={featureFlags.max15Years}
      />
    </main>
  );
}
