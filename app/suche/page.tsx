import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Compass, LayoutGrid, List, X } from "lucide-react";
import { saveSearch } from "@/actions/account";
import { LifestyleWizardLauncher } from "@/components/LifestyleWizard";
import { SearchShell } from "@/components/SearchFilters";
import { VehicleCard } from "@/components/VehicleCard";
import { loadCardMarks, marksFor } from "@/lib/account";
import {
  filterChips,
  parseFilters,
  searchHref,
  searchTitle,
  wantsExpandedFilters,
  type VehicleFilters,
} from "@/lib/filters";
import { formatOfferCount } from "@/lib/format";
import { searchOfferPage } from "@/lib/published-listings";
import { offerSorts, parseOfferSort, parseSearchPage, searchPageHref, searchPageSize, type OfferSort } from "@/lib/search-query";

export const metadata: Metadata = {
  title: "Fahrzeuge suchen",
  description: "Durchsuchen Sie Inserate nach Marke, Typ und Preis.",
};

export default function SuchePage({ searchParams }: PageProps<"/suche">) {
  return (
    <div className="page-shell py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Finde dein mobiles Zuhause.</h1>
          <p className="mt-3 max-w-2xl text-muted">
            Verfeinere links nach Fahrzeugart, Marke, Preis und Ausstattung – rechts erscheinen passende Angebote.
          </p>
        </div>
        <LifestyleWizardLauncher source="search_header" className="btn-secondary gap-2">
          <Compass aria-hidden="true" className="size-4 text-copper" />
          Hilfe bei der Suche
        </LifestyleWizardLauncher>
      </div>
      <Suspense fallback={<SearchFallback />}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SearchResults({
  searchParams,
}: {
  searchParams: PageProps<"/suche">["searchParams"];
}) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const sort = parseOfferSort(params.sort);
  const page = parseSearchPage(params.page);
  const [results, marks] = await Promise.all([
    searchOfferPage(filters, page, sort),
    loadCardMarks(searchPageHref(filters, sort, page)),
  ]);
  const chips = filterChips(filters);
  const pages = Math.max(1, Math.ceil(results.total / searchPageSize));

  return (
    <SearchShell
      key={searchHref(filters)}
      filters={filters}
      sort={sort}
      startOpen={wantsExpandedFilters(params.erweitert ?? "1", filters)}
      resultCount={results.total}
    >
      <section aria-label="Suchergebnisse">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <p className="text-sm text-muted">
              <span className="font-display text-lg font-semibold text-ink">{formatOfferCount(results.total)}</span>
              {pages > 1 ? ` · Seite ${Math.min(page, pages)} von ${pages}` : ""}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <SortForm filters={filters} sort={sort} />
              <span className="hidden items-center gap-1 rounded-xl border border-line bg-card p-1 sm:inline-flex" aria-hidden="true">
                <span className="inline-flex size-9 items-center justify-center rounded-lg bg-sand text-pine">
                  <LayoutGrid className="size-4" />
                </span>
                <span className="inline-flex size-9 items-center justify-center rounded-lg text-muted">
                  <List className="size-4" />
                </span>
              </span>
            </div>
          </div>

          {chips.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {chips.map((chip) => (
                <li key={chip.id}>
                  <Link href={chip.href} className="chip chip-active gap-1.5 pr-2">
                    {chip.label}
                    <X aria-hidden="true" className="size-3.5 opacity-70" />
                    <span className="sr-only">entfernen</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/suche" className="text-sm font-semibold text-copper-dark hover:underline">
                  Alle zurücksetzen
                </Link>
              </li>
            </ul>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.1rem] border border-dashed border-pine/25 bg-sand/60 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-ink">Noch keine Filter gesetzt</p>
                <p className="mt-0.5 text-sm text-muted">Starte mit dem Lifestyle-Wizard statt der Filterwüste.</p>
              </div>
              <LifestyleWizardLauncher source="search_empty_filters" className="btn-primary gap-2">
                <Compass aria-hidden="true" className="size-4" />
                Suchhilfe starten
              </LifestyleWizardLauncher>
            </div>
          )}

          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted">
            <li className="inline-flex items-center gap-1.5">
              <CheckCircle2 aria-hidden="true" className="size-4 text-pine" />
              Gas- & Dichtigkeitsprüfung
            </li>
            <li className="inline-flex items-center gap-1.5">
              <CheckCircle2 aria-hidden="true" className="size-4 text-pine" />
              Händlergarantie
            </li>
            <li className="inline-flex items-center gap-1.5">
              <CheckCircle2 aria-hidden="true" className="size-4 text-pine" />
              Sofort reisebereit
            </li>
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.1rem] border border-line bg-card/80 px-4 py-3">
            <SaveSearchForm filters={filters} />
          </div>
        </div>

        {results.total === 0 ? (
          <div className="mt-5 rounded-[1.35rem] border border-dashed border-line bg-card px-6 py-12 text-center">
            <h2 className="font-display text-lg font-semibold">Keine Fahrzeuge für diese Auswahl</h2>
            <p className="mt-2 text-sm text-muted">
              Zu diesen Filtern liegt kein Inserat vor. Setzen Sie die Filter zurück oder wählen Sie eine andere Kombination.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Link href="/suche" className="btn-primary">
                Alle Angebote zeigen
              </Link>
              <LifestyleWizardLauncher source="search_no_results" className="btn-secondary gap-2">
                <Compass aria-hidden="true" className="size-4 text-copper" />
                Neue Suche mit Wizard
              </LifestyleWizardLauncher>
            </div>
          </div>
        ) : results.offers.length === 0 ? (
          <div className="mt-5 rounded-[1.35rem] border border-dashed border-line bg-card px-6 py-12 text-center">
            <h2 className="font-display text-lg font-semibold">Diese Seite gibt es nicht</h2>
            <Link href={searchPageHref(filters, sort, 1)} className="btn-primary mt-5">
              Zur ersten Seite
            </Link>
          </div>
        ) : (
          <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {results.offers.map((vehicle, index) => (
              <li key={vehicle.id}>
                <VehicleCard
                  vehicle={vehicle}
                  marks={marksFor(vehicle.id, marks)}
                  badge={index === 0 ? "Top Deal" : index === 1 ? "Bester Preis" : undefined}
                />
              </li>
            ))}
          </ul>
        )}
        <SearchPager filters={filters} sort={sort} page={page} pages={pages} />
      </section>
    </SearchShell>
  );
}

function SortForm({ filters, sort }: { filters: VehicleFilters; sort: OfferSort }) {
  const params = new URLSearchParams(searchHref(filters).split("?")[1] ?? "");

  return (
    <form action="/suche" method="get" className="flex flex-wrap items-center gap-2">
      {[...params.entries()].map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <label htmlFor="suche-sort" className="text-sm font-medium">
        Sortieren nach
      </label>
      <select
        id="suche-sort"
        name="sort"
        key={sort}
        defaultValue={sort}
        className="field-control mt-0 h-11 py-2 text-sm"
      >
        {offerSorts.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      <button type="submit" className="btn-secondary h-11">
        Anwenden
      </button>
      <script
        dangerouslySetInnerHTML={{
          __html: `(function(){var select=document.getElementById("suche-sort");if(!select||select.getAttribute("data-ready")==="1")return;select.setAttribute("data-ready","1");select.addEventListener("change",function(){if(select.form)select.form.requestSubmit();});})();`,
        }}
      />
    </form>
  );
}

function SearchPager({
  filters,
  sort,
  page,
  pages,
}: {
  filters: VehicleFilters;
  sort: OfferSort;
  page: number;
  pages: number;
}) {
  if (pages <= 1) {
    return null;
  }

  const current = Math.min(Math.max(page, 1), pages);
  const start = Math.max(1, Math.min(current - 2, pages - 4));
  const numbers = Array.from({ length: Math.min(5, pages) }, (_, index) => start + index).filter((number) => number <= pages);

  return (
    <nav aria-label="Seiten" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      {current > 1 ? <PageLink href={searchPageHref(filters, sort, current - 1)}>Zurück</PageLink> : null}
      {numbers.map((number) => (
        <PageLink key={number} href={searchPageHref(filters, sort, number)} current={number === current}>
          {number}
        </PageLink>
      ))}
      {current < pages ? (
        <PageLink href={searchPageHref(filters, sort, current + 1)}>Nächste Seite</PageLink>
      ) : null}
    </nav>
  );
}

function PageLink({ href, current = false, children }: { href: string; current?: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={`inline-flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-semibold ${
        current ? "bg-pine text-foam" : "border border-line bg-card hover:bg-sand"
      }`}
    >
      {children}
    </Link>
  );
}

function SaveSearchForm({ filters }: { filters: VehicleFilters }) {
  const params = new URLSearchParams(searchHref(filters).split("?")[1] ?? "");

  return (
    <form action={saveSearch} className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
      {[...params.entries()].map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <label className="sr-only" htmlFor="suche-name">
        Name der Suche
      </label>
      <input
        id="suche-name"
        name="name"
        defaultValue={searchTitle(filters)}
        maxLength={80}
        className="field-control mt-0 h-11 min-w-48 flex-1 py-2 text-sm"
      />
      <button type="submit" className="btn-secondary h-11 shrink-0">
        Suche speichern
      </button>
    </form>
  );
}

function SearchFallback() {
  return (
    <p className="mt-6 text-sm text-muted" role="status">
      Angebote werden geladen.
    </p>
  );
}
