import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, Store } from "lucide-react";
import { BrandGrid } from "@/components/BrandGrid";
import { SearchBox } from "@/components/SearchBox";
import { VehicleCard } from "@/components/VehicleCard";
import { loadCardMarks, marksFor } from "@/lib/account";
import { countPublicOffers, listNewestOffers } from "@/lib/published-listings";

const categories = [
  {
    href: "/suche?body=Kastenwagen%20(Campervan)",
    title: "Kastenwagen",
    text: "Kompakt für den Alltag und den Kurztrip.",
    image: "/media/browse-van.jpg",
  },
  {
    href: "/suche?type=Wohnwagen",
    title: "Wohnwagen",
    text: "Platz für Familie und lange Touren.",
    image: "/media/browse-caravan.jpg",
  },
  {
    href: "/suche?body=Teilintegriert",
    title: "Teilintegriert",
    text: "Wohnkomfort mit fahrbarer Kabine.",
    image: "/media/hero-camper.jpg",
  },
] as const;

const promises = [
  {
    title: "Klarer Marktplatz",
    text: "Filter, Sortierung und Händlerprofile führen schnell zum passenden Fahrzeug.",
    icon: Sparkles,
  },
  {
    title: "Privat und Gewerbe",
    text: "Inserate von Verkäufern und Händlern an einem Ort, mit Kontakt und Merkliste.",
    icon: Store,
  },
  {
    title: "Vertrauenswürdige Angaben",
    text: "Preis, Erstzulassung, Kilometer und Ausstattung stehen direkt am Inserat.",
    icon: ShieldCheck,
  },
] as const;

export default function HomePage() {
  return (
    <>
      <section className="relative isolate min-h-[min(88vh,52rem)] overflow-hidden bg-pine-deep text-foam">
        <Image
          src="/media/hero-camper.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_40%]"
        />
        <div className="hero-veil absolute inset-0" />
        <div className="page-shell relative flex min-h-[min(88vh,52rem)] flex-col justify-end pb-28 pt-20 sm:pb-32 sm:pt-24">
          <p className="motion-rise font-display text-sm font-semibold tracking-[0.18em] text-foam/80 uppercase">
            Caravamo
          </p>
          <h1 className="motion-rise-delay font-display mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            Finde dein mobiles Zuhause.
          </h1>
          <p className="motion-rise-late mt-4 max-w-xl text-base leading-7 text-foam/85 sm:text-lg">
            Wohnmobile, Wohnwagen, Dachzelte und Kabinen von Privat und Händlern.
          </p>
          <div className="motion-rise-late mt-8 flex flex-wrap gap-3">
            <Link href="/suche" className="btn-primary h-12 px-5 text-base">
              Fahrzeuge entdecken
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              href="/inserieren"
              className="inline-flex h-12 items-center justify-center rounded-[0.9rem] border border-white/35 bg-white/10 px-5 text-sm font-semibold text-foam backdrop-blur-sm hover:bg-white/15"
            >
              Fahrzeug inserieren
            </Link>
          </div>
        </div>
      </section>

      <div className="page-shell relative z-10 -mt-16 sm:-mt-20">
        <Suspense fallback={<SearchBox count={null} />}>
          <HomeSearch />
        </Suspense>
      </div>

      <section className="page-shell py-16 sm:py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight">Nach Fahrzeugtyp stöbern</h2>
          <p className="mt-3 text-muted">Starte mit dem Aufbau, der zu deiner Reise passt.</p>
        </div>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {categories.map((category) => (
            <li key={category.href}>
              <Link href={category.href} className="group relative block overflow-hidden rounded-[1.35rem]">
                <div className="relative aspect-[5/4]">
                  <Image
                    src={category.image}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-pine-deep/85 via-pine-deep/25 to-transparent" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5 text-foam">
                  <h3 className="font-display text-xl font-semibold">{category.title}</h3>
                  <p className="mt-1 text-sm text-foam/80">{category.text}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-line bg-mist/70">
        <div className="page-shell grid gap-6 py-14 sm:grid-cols-3">
          {promises.map((item) => (
            <article key={item.title} className="rounded-[1.25rem] border border-line bg-card p-5">
              <item.icon aria-hidden="true" className="size-5 text-copper-dark" />
              <h2 className="font-display mt-4 text-lg font-semibold tracking-tight">{item.title}</h2>
              <p className="mt-2 text-sm leading-7 text-muted">{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="page-shell py-16 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-semibold tracking-tight">Fahrzeuge nach Marke finden</h2>
            <p className="mt-3 text-muted">
              Challenger, Mini Freestyle und Mooveo zuerst – danach die wichtigsten Hersteller.
            </p>
          </div>
          <Link href="/marken" className="text-sm font-semibold text-pine hover:underline">
            Alle Marken
          </Link>
        </div>
        <div className="mt-8">
          <BrandGrid limit={12} />
        </div>
      </section>

      <section className="page-shell py-16 sm:py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight">Neueste Inserate</h2>
            <p className="mt-2 text-muted">Frisch eingestellt und sofort verfügbar.</p>
          </div>
          <Link href="/suche" className="hidden text-sm font-semibold text-pine hover:underline sm:inline">
            Alle ansehen
          </Link>
        </div>
        <Suspense fallback={<p className="mt-6 text-sm text-muted">Inserate werden geladen.</p>}>
          <NewestListings />
        </Suspense>
        <div className="mt-6 sm:hidden">
          <Link href="/suche" className="btn-secondary w-full">
            Alle ansehen
          </Link>
        </div>
      </section>

      <section className="page-shell pb-16 sm:pb-20">
        <div className="overflow-hidden rounded-[1.75rem] bg-pine-deep px-6 py-10 text-foam sm:px-10 sm:py-12">
          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-tight">Bereit zu verkaufen?</h2>
              <p className="mt-3 max-w-2xl text-foam/80">
                Lege ein Inserat an, lade Fotos hoch und erreiche Käufer in ganz Deutschland.
              </p>
            </div>
            <Link href="/inserieren" className="btn-primary h-12 px-5 text-base">
              Jetzt inserieren
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

async function HomeSearch() {
  const count = await countPublicOffers();
  return <SearchBox count={count} />;
}

async function NewestListings() {
  const [offers, marks] = await Promise.all([listNewestOffers(6), loadCardMarks("/")]);

  if (offers.length === 0) {
    return (
      <div className="mt-6 rounded-[1.35rem] border border-dashed border-line bg-card px-6 py-12 text-center">
        <p className="font-display text-lg font-semibold">Noch keine Inserate</p>
        <p className="mt-2 text-sm text-muted">Das erste Fahrzeug erscheint hier, sobald es veröffentlicht ist.</p>
        <Link href="/inserieren" className="btn-primary mt-5">
          Fahrzeug inserieren
        </Link>
      </div>
    );
  }

  return (
    <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {offers.map((vehicle) => (
        <li key={vehicle.id}>
          <VehicleCard vehicle={vehicle} marks={marksFor(vehicle.id, marks)} />
        </li>
      ))}
    </ul>
  );
}
