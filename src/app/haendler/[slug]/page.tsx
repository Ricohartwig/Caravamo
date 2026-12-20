import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TwoClickMap } from "@/components/maps/two-click-map";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { Badge } from "@/components/ui/badge";
import { getDealerBySlug } from "@/lib/catalog";
import { formatHours, serviceLabel } from "@/lib/format";

export const metadata: Metadata = {
  title: "Händler",
};

export default function DealerMicrositePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={<main id="main-content">Händlerseite wird geladen.</main>}
    >
      <DealerMicrositeContent params={params} />
    </Suspense>
  );
}

async function DealerMicrositeContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getDealerBySlug(slug);
  if (!data) {
    notFound();
  }

  const { dealer, locations, vehicles } = data;
  const location = locations[0];

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 outline-none sm:px-6"
    >
      <div className="flex flex-wrap items-center gap-3">
        <div className="bg-primary text-primary-foreground flex size-16 items-center justify-center rounded-full text-lg font-semibold">
          {(dealer.name ?? "H").slice(0, 1)}
        </div>
        <div>
          <h1 className="text-3xl font-semibold">{dealer.name}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            {dealer.trust_badge === "trusted" ? (
              <Badge>KYBC geprüft</Badge>
            ) : null}
            {dealer.trust_badge ? (
              <Badge variant="secondary">Caravamo Geprüft</Badge>
            ) : null}
          </div>
        </div>
      </div>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Marken & Services</h2>
          <p>Marken: {dealer.makes.join(", ") || "keine Angabe"}</p>
          <p>
            Services:{" "}
            {dealer.services.map(serviceLabel).join(", ") || "keine Angabe"}
          </p>
          <p>
            Ansprechpartner: {location?.name ?? "Verkaufsteam"}
            {location?.city ? `, ${location.city}` : ""}
          </p>
          <h2 className="pt-4 text-xl font-semibold">Öffnungszeiten</h2>
          <p className="tabular-nums" data-numeric>
            Verkauf: {formatHours(location?.sales_hours)}
          </p>
          <p className="tabular-nums" data-numeric>
            Werkstatt: {formatHours(location?.workshop_hours)}
          </p>
        </div>
        <TwoClickMap
          title={`Karte ${dealer.name}`}
          query={location ? `${location.city}` : (dealer.name ?? "Deutschland")}
        />
      </section>

      <section className="mt-8 space-y-2 text-sm">
        <h2 className="text-xl font-semibold">Händlerrechtliches</h2>
        <p>{dealer.imprint_text ?? "Impressum folgt."}</p>
        {dealer.terms_url ? (
          <p>
            <a href={dealer.terms_url} className="text-primary underline">
              AGB des Händlers
            </a>
          </p>
        ) : null}
        {dealer.privacy_url ? (
          <p>
            <a href={dealer.privacy_url} className="text-primary underline">
              Datenschutz des Händlers
            </a>
          </p>
        ) : null}
        {dealer.withdrawal_url ? (
          <p>
            <a href={dealer.withdrawal_url} className="text-primary underline">
              Widerruf des Händlers
            </a>
          </p>
        ) : null}
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold">Fahrzeugbestand</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {vehicles.map((vehicle) => (
            <VehicleCard key={vehicle.id ?? vehicle.slug} vehicle={vehicle} />
          ))}
        </div>
      </section>
    </main>
  );
}
