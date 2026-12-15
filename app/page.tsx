import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, ShieldCheck, Sparkles, Store } from "lucide-react";
import { BrandGrid } from "@/components/BrandGrid";
import { LifestyleWizard, LifestyleWizardLauncher } from "@/components/LifestyleWizard";
import { SearchBox } from "@/components/SearchBox";
import { VehicleCard } from "@/components/VehicleCard";
import { loadCardMarks, marksFor } from "@/lib/account";
import { lifestyleSearchHref, namedLifestylePresets } from "@/lib/lifestyle-presets";
import { countPublicOffers, listNewestOffers } from "@/lib/published-listings";

const categories = [
  {
    href: "/suche?body=Kastenwagen%20(Campervan)",
    title: "Kastenwagen & Campervans",
    image: "/media/browse-van.jpg",
  },
  {
    href: "/suche?body=Teilintegriert",
    title: "Teilintegrierte Wohnmobile",
    image: "/media/hero-camper.jpg",
  },
  {
    href: "/suche?type=Wohnwagen",
    title: "Wohnwagen",
    image: "/media/browse-caravan.jpg",
  },
  {
    href: "/suche?body=Alkoven",
    title: "Alkoven",
    image: "/media/hero-camper.jpg",
  },
  {
    href: "/suche?body=Vollintegriert",
    title: "Vollintegriert",
    image: "/media/browse-van.jpg",
  },
  {
    href: "/suche?type=Dachzelt%2FFaltanh%C3%A4nger",
    title: "Dachzelt & Faltanhänger",
    image: "/media/browse-caravan.jpg",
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
      <section className="relative isolate overflow-hidden bg-pine-deep text-foam">
        <div className="absolute inset-0">
          <Image
            src="/media/hero-camper.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_38%]"
          />
          <div className="hero-veil absolute inset-0" />
        </div>

        <div className="page-shell relative pt-8 sm:pt-11 lg:pt-12">
          <div className="max-w-3xl pb-3 sm:pb-5">
            <p className="motion-rise inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[0.7rem] font-semibold tracking-[0.16em] text-foam/95 uppercase backdrop-blur-sm">
              <span aria-hidden="true" className="text-copper">
                ★
              </span>
              Caravamo · Deutschlands Camper-Markt
            </p>
            <h1 className="motion-rise-delay font-display mt-2.5 text-[1.7rem] leading-tight font-semibold tracking-tight sm:mt-3 sm:text-4xl lg:text-5xl">
              Finde dein mobiles Zuhause.
            </h1>
            <Suspense fallback={<HeroCountFallback />}>
              <HeroCount />
            </Suspense>
          </div>

          <div className="motion-rise-late relative z-10 pb-5 sm:pb-6">
            <Suspense fallback={<SearchBox count={null} />}>
              <HomeSearch />
            </Suspense>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <LifestyleWizardLauncher
                source="home_hero"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-3.5 text-sm font-semibold text-foam backdrop-blur-sm transition hover:bg-white/20"
              >
                <Compass aria-hidden="true" className="size-4 text-copper" />
                Hilfe bei der Suche
              </LifestyleWizardLauncher>
              <p className="text-sm text-foam/75">
                Paar, Familie, 3,5&nbsp;t, Winter oder Autark – in wenigen Schritten zum Preset.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="suchhilfe" className="page-shell scroll-mt-24 py-10 sm:py-12">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div>
            <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-copper-dark uppercase">Suchhilfe</p>
            <h2 className="font-display mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">
              Nicht die Filterwüste – dein Bedarf.
            </h2>
            <p className="mt-2 max-w-xl text-muted">
              Sag uns, wer reist und wie du unterwegs bist. Wir bauen daraus Suchfilter – du kannst danach weiter
              verfeinern.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {namedLifestylePresets.map((preset) => (
                <li key={preset.id}>
                  <Link
                    href={lifestyleSearchHref(
                      {
                        ...preset.answers,
                        usages: [...preset.answers.usages],
                        extras: [...preset.answers.extras],
                      },
                      true,
                    )}
                    className="chip transition hover:border-pine/40"
                  >
                    {preset.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <LifestyleWizard source="home_section" variant="panel" />
        </div>
      </section>

      <section className="page-shell pb-10 sm:pb-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Fahrzeuge nach Marke finden</h2>
            <p className="mt-2 text-muted">
              Challenger, Mini Freestyle und Mooveo zuerst – danach die wichtigsten Hersteller.
            </p>
          </div>
          <Link href="/marken" className="text-sm font-semibold text-pine hover:underline">
            Alle Marken →
          </Link>
        </div>
        <div className="mt-5">
          <BrandGrid limit={12} />
        </div>
      </section>

      <section className="border-y border-line bg-mist/70">
        <div className="page-shell py-10 sm:py-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Nach Fahrzeugtyp stöbern</h2>
              <p className="mt-2 text-muted">Starte mit dem Aufbau, der zu deiner Reise passt.</p>
            </div>
            <Link href="/suche?erweitert=1" className="text-sm font-semibold text-pine hover:underline">
              Alle Typen →
            </Link>
          </div>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <li key={category.href}>
                <Link href={category.href} className="group relative block overflow-hidden rounded-[1.15rem]">
                  <div className="relative aspect-[16/10]">
                    <Image
                      src={category.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-pine-deep/90 via-pine-deep/25 to-transparent" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-4 text-foam sm:p-5">
                    <h3 className="font-display text-lg font-semibold sm:text-xl">{category.title}</h3>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="page-shell py-10 sm:py-12">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Ausgewählte Top-Deals</h2>
            <p className="mt-1.5 text-muted">Frisch eingestellt und sofort verfügbar.</p>
          </div>
          <Link href="/suche" className="hidden text-sm font-semibold text-pine hover:underline sm:inline">
            Alle ansehen →
          </Link>
        </div>
        <Suspense fallback={<p className="mt-5 text-sm text-muted">Inserate werden geladen.</p>}>
          <NewestListings />
        </Suspense>
        <div className="mt-5 sm:hidden">
          <Link href="/suche" className="btn-secondary w-full">
            Alle ansehen
          </Link>
        </div>
      </section>

      <section className="border-y border-line bg-mist/70">
        <div className="page-shell grid gap-3 py-8 sm:grid-cols-3">
          {promises.map((item) => (
            <article key={item.title} className="flex gap-3 rounded-[1.15rem] border border-line bg-card p-4">
              <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-pine" />
              <div>
                <h2 className="font-display text-base font-semibold tracking-tight">{item.title}</h2>
                <p className="mt-1 text-sm leading-6 text-muted">{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="page-shell py-10 sm:py-12">
        <div className="overflow-hidden rounded-[1.35rem] bg-pine-deep px-5 py-8 text-foam sm:px-8 sm:py-9">
          <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                Camper verkaufen. In wenigen Minuten online.
              </h2>
              <p className="mt-2 max-w-2xl text-foam/80">
                Lege ein Inserat an, lade Fotos hoch und erreiche Käufer in ganz Deutschland – privat oder als Händler.
              </p>
            </div>
            <Link href="/inserieren" className="btn-primary h-11 px-5 text-base">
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

async function HeroCount() {
  const count = await countPublicOffers();
  const label =
    count > 0
      ? `Über ${new Intl.NumberFormat("de-DE").format(count)} geprüfte Wohnmobile, Kastenwagen & Wohnwagen von Händlern & Privat.`
      : "Wohnmobile, Wohnwagen, Dachzelte und Kabinen von Privat und Händlern.";

  return <p className="motion-rise-late mt-2.5 max-w-2xl text-sm leading-6 text-foam/85 sm:text-base sm:leading-7">{label}</p>;
}

function HeroCountFallback() {
  return (
    <p className="motion-rise-late mt-2.5 max-w-2xl text-sm leading-6 text-foam/85 sm:text-base sm:leading-7">
      Wohnmobile, Wohnwagen, Dachzelte und Kabinen von Privat und Händlern.
    </p>
  );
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
    <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {offers.map((vehicle, index) => (
        <li key={vehicle.id}>
          <VehicleCard
            vehicle={vehicle}
            marks={marksFor(vehicle.id, marks)}
            badge={index < 2 ? "Top Deal" : index < 4 ? "Neuer Preis" : undefined}
          />
        </li>
      ))}
    </ul>
  );
}
