import { Suspense } from "react";
import Link from "next/link";
import { BodyTypeIcon } from "@/components/home/body-type-icon";
import { FaqNewsletter } from "@/components/home/faq-newsletter";
import { HeroSearch } from "@/components/home/hero-search";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getActiveAdCampaign, getHomepageCatalog } from "@/lib/catalog";
import { featureFlags } from "@/lib/feature-flags";

const PROFILES = [
  { href: "/suche?profil=paar", label: "Zu zweit" },
  { href: "/suche?profil=familie", label: "Familie" },
  { href: "/suche?profil=hund", label: "Mit Hund" },
  { href: "/suche?profil=autark", label: "Autark / Solar" },
  { href: "/suche?profil=winter", label: "Wintercamping" },
  { href: "/suche?profil=bike", label: "Bike / Surf" },
];

const BUDGETS = [
  { href: "/suche?maxPrice=15000", label: "bis 15.000 €" },
  { href: "/suche?maxPrice=30000", label: "bis 30.000 €" },
  { href: "/suche?maxPrice=40000", label: "bis 40.000 €" },
  { href: "/suche?maxPrice=50000", label: "bis 50.000 €" },
  { href: "/suche?minPrice=150000", label: "Premium ab 150.000 €" },
];

const MAKES = [
  "Hymer",
  "Knaus",
  "Dethleffs",
  "Bürstner",
  "Weinsberg",
  "Hobby",
  "Fendt",
  "Adria",
  "Pössl",
  "Carthago",
  "Concorde",
  "Morelo",
];

const CITIES = ["Dresden", "Hamburg", "München", "Berlin", "Stuttgart", "Köln"];

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <main id="main-content" className="flex-1 px-4 py-16">
          Startseite wird geladen.
        </main>
      }
    >
      <HomePageContent />
    </Suspense>
  );
}

async function HomePageContent() {
  const catalog = await getHomepageCatalog();
  const campaign = await getActiveAdCampaign();

  return (
    <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
      <section className="relative isolate min-h-[34rem] overflow-hidden">
        <div
          className="absolute inset-0 bg-[url('/hero-outdoor.svg')] bg-cover bg-center"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-[#1c1917]/70" aria-hidden="true" />
        <div className="relative mx-auto grid w-full max-w-6xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="text-white">
            <p className="text-sm font-medium tracking-wide uppercase">
              Marktplatz für Wohnmobile und Wohnwagen
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
              Dein nächstes Wohnmobil – endlich ohne Pkw-Ballast suchen
            </h1>
            <p className="mt-4 max-w-xl text-base text-white/90">
              Zuladung, Schlafplätze, G 607 und Führerscheinklasse stehen im
              Mittelpunkt. Wohnwagen bleiben ohne Motorfelder.
            </p>
          </div>
          <HeroSearch rentalEnabled={featureFlags.rental} />
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <h2 className="text-2xl font-semibold">Fahrzeugtypen</h2>
        <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          {catalog.bodyCounts.map((item) => (
            <li key={item.key}>
              <Link
                href={item.href}
                className="border-border bg-card hover:border-primary flex h-full flex-col rounded-xl border p-4"
              >
                <BodyTypeIcon type={item.key} />
                <span className="mt-2 font-medium">{item.label}</span>
                <span
                  className="mt-2 text-2xl font-semibold tabular-nums"
                  data-numeric
                >
                  {item.count}
                </span>
                <span className="text-muted-foreground text-sm">
                  im Bestand
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <div>
          <h2 className="text-2xl font-semibold">Reiseprofile</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
            {PROFILES.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="bg-secondary text-secondary-foreground block rounded-xl px-4 py-5 font-medium"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-2xl font-semibold">Budget-Einstiege</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">
            {BUDGETS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="border-border bg-card block rounded-xl border px-4 py-5 text-center font-medium tabular-nums"
                  data-numeric
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <VehicleRow title="Neu eingetroffen" vehicles={catalog.newest} />
      <VehicleRow title="Frisch reduziert" vehicles={catalog.reduced} />
      <VehicleRow title="Allrad & Offroad" vehicles={catalog.offroad} />

      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-5 flex items-center gap-3">
          <h2 className="text-2xl font-semibold">Warum Caravamo</h2>
          <Badge>Caravamo Geprüft</Badge>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <article className="border-border bg-card rounded-xl border p-5">
            <h3 className="font-semibold">Geprüfte Fachhändler</h3>
            <p className="text-muted-foreground mt-2 text-sm">
              KYBC-Prüfung, Standort und Serviceleistungen sind Teil der
              Händlerprofile.
            </p>
          </article>
          <article className="border-border bg-card rounded-xl border p-5">
            <h3 className="font-semibold">
              Echte Camping-Daten statt Pkw-Ballast
            </h3>
            <p className="text-muted-foreground mt-2 text-sm">
              Schlafplätze, Maße, Zuladung und Grundriss stehen vor
              Pkw-Nebensächlichkeiten.
            </p>
          </article>
          <article className="border-border bg-card rounded-xl border p-5">
            <h3 className="font-semibold">Transparente Historie & G 607</h3>
            <p className="text-muted-foreground mt-2 text-sm">
              Gasprüfung und nachvollziehbare Angaben bleiben sichtbar.{" "}
              <Link
                href="/bewertungsechtheit"
                className="text-primary underline"
              >
                Bewertungsechtheit
              </Link>
            </p>
          </article>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
        <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
          Anzeige
        </p>
        <div className="border-border bg-forest-50 flex aspect-[1614/480] items-center justify-center rounded-xl border px-6 text-center">
          <div>
            <h2 className="text-2xl font-semibold">
              {campaign?.name ?? "Caravamo Media Hub"}
            </h2>
            <p className="text-muted-foreground mt-2">
              {campaign
                ? "Aktive Kampagne aus dem Media Hub"
                : "Eigenbanner, weil derzeit keine Kampagne geladen ist"}
            </p>
          </div>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
          {MAKES.map((make) => (
            <li key={make}>
              <Link
                href={`/suche?make=${encodeURIComponent(make)}`}
                className="border-border bg-card flex h-16 items-center justify-center rounded-lg border text-sm font-medium"
              >
                {make}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-3">
        <article className="border-border bg-card rounded-xl border p-5">
          <h2 className="text-xl font-semibold">Tools</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/tools/zuladungsrechner" className="text-primary underline">
                Zuladungsrechner
              </Link>
            </li>
            <li>
              <Link
                href="/tools/fuehrerscheinrechner"
                className="text-primary underline"
              >
                Führerscheinrechner
              </Link>
            </li>
          </ul>
        </article>
        <article className="border-border bg-card rounded-xl border p-5">
          <h2 className="text-xl font-semibold">Ratgeber</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link
                href="/ratgeber/425-tonnen"
                className="text-primary underline"
              >
                4,25-t-EU-Richtlinie
              </Link>
            </li>
            <li>
              <Link href="/ratgeber/g-607" className="text-primary underline">
                G 607
              </Link>
            </li>
            <li>
              <Link
                href="/ratgeber/kauf-vs-miete"
                className="text-primary underline"
              >
                Kauf vs. Miete
              </Link>
            </li>
          </ul>
        </article>
        <article className="border-border bg-card rounded-xl border p-5">
          <h2 className="text-xl font-semibold">Regionen</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {CITIES.map((city) => (
              <li key={city}>
                <Link
                  href={`/suche?city=${encodeURIComponent(city)}`}
                  className="bg-secondary rounded-full px-3 py-1 text-sm"
                >
                  {city}
                </Link>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <FaqNewsletter />
      </section>
    </main>
  );
}

function VehicleRow({
  title,
  vehicles,
}: {
  title: string;
  vehicles: Awaited<ReturnType<typeof getHomepageCatalog>>["newest"];
}) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">{title}</h2>
        <Button asChild variant="outline">
          <Link href="/suche">Alle ansehen</Link>
        </Button>
      </div>
      {vehicles.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          In dieser Umgebung sind noch keine Fahrzeuge aus der Datenbank
          geladen.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {vehicles.map((vehicle) => (
            <VehicleCard key={vehicle.id ?? vehicle.slug} vehicle={vehicle} />
          ))}
        </div>
      )}
    </section>
  );
}
