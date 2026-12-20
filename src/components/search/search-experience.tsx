"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FilterPanel } from "@/components/search/filter-panel";
import { SearchMap } from "@/components/search/search-map";
import { SearchResultCard } from "@/components/search/SearchResultCard";
import { Button } from "@/components/ui/button";
import type { SearchHit, SearchResult } from "@/lib/search/query-builder";
import { labelForFilter, labelForValue } from "@/lib/search/labels";
import {
  activeFilterEntries,
  sanitizeSearchFilters,
  serializeSearchFilters,
  type SearchFilters,
} from "@/lib/search/schema";

const COMPARE_KEY = "caravamo.vergleich";

function readCompare(): SearchHit[] {
  try {
    const raw = window.localStorage.getItem(COMPARE_KEY);
    return raw ? (JSON.parse(raw) as SearchHit[]) : [];
  } catch {
    return [];
  }
}

function subscribeCompare(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("caravamo-vergleich", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("caravamo-vergleich", onStoreChange);
  };
}

export function SearchExperience({
  initialFilters,
  result,
  rentalEnabled,
  max15Enabled,
}: {
  initialFilters: SearchFilters;
  result: SearchResult;
  rentalEnabled: boolean;
  max15Enabled: boolean;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(initialFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [previewTotal, setPreviewTotal] = useState(result.total);
  const compareSnapshot = useSyncExternalStore(
    subscribeCompare,
    () => JSON.stringify(readCompare()),
    () => "[]",
  );
  const compare = useMemo(
    () => JSON.parse(compareSnapshot) as SearchHit[],
    [compareSnapshot],
  );
  const view = draft.view ?? "grid";
  const sheetRef = useRef<HTMLDivElement>(null);
  const filterButtonRef = useRef<HTMLButtonElement>(null);

  const makes = useMemo(
    () => Object.keys(result.facets.make ?? {}).sort((a, b) => a.localeCompare(b, "de")),
    [result.facets.make],
  );
  const series = useMemo(
    () => Object.keys(result.facets.series ?? {}).sort((a, b) => a.localeCompare(b, "de")),
    [result.facets.series],
  );

  function updateDraft(next: SearchFilters) {
    const normalized =
      next.category === "faltcaravan"
        ? { ...next, category: "caravan", caravanType: "faltcaravan" }
        : next;
    setDraft(sanitizeSearchFilters(normalized));
  }

  function apply(next = draft) {
    const clean = sanitizeSearchFilters({ ...next, page: next.page ?? 1 });
    const query = serializeSearchFilters(clean).toString();
    router.push(query ? `/suche?${query}` : "/suche");
  }

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const query = serializeSearchFilters(sanitizeSearchFilters(draft)).toString();
      void fetch(`/api/search/count?${query}`)
        .then((response) => response.json())
        .then((payload: { total?: number }) => {
          if (typeof payload.total === "number") setPreviewTotal(payload.total);
        })
        .catch(() => undefined);
    }, 250);
    return () => window.clearTimeout(handle);
  }, [draft]);

  function addCompare(hit: SearchHit) {
    const current = readCompare();
    const next = current.some((item) => item.id === hit.id)
      ? current.filter((item) => item.id !== hit.id)
      : current.length >= 4
        ? current
        : [...current, hit];
    window.localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("caravamo-vergleich"));
  }

  useEffect(() => {
    if (!filtersOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFiltersOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const sheet = sheetRef.current;
    const opener = filterButtonRef.current;
    const focusable = sheet?.querySelector<HTMLElement>("button, input, select, textarea, a[href]");
    focusable?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !sheet) return;
      const nodes = [...sheet.querySelectorAll<HTMLElement>("button, input, select, textarea, a[href]")].filter(
        (node) => !node.hasAttribute("disabled"),
      );
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", trap);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keydown", trap);
      opener?.focus();
    };
  }, [filtersOpen]);

  const chips = activeFilterEntries(initialFilters);

  return (
    <div className={`mx-auto grid w-full max-w-7xl gap-6 px-4 py-8 ${sidebarOpen ? "lg:grid-cols-[18rem_1fr]" : "lg:grid-cols-1"}`}>
      {sidebarOpen ? (
        <aside className="hidden lg:sticky lg:top-4 lg:block lg:max-h-[calc(100vh-2rem)] lg:overflow-auto">
          <Button type="button" variant="outline" className="mb-3" onClick={() => setSidebarOpen(false)}>
            Filter einklappen
          </Button>
          <FilterPanel
            filters={draft}
            total={previewTotal}
            rentalEnabled={rentalEnabled}
            max15Enabled={max15Enabled}
            makes={makes}
            series={series}
            facets={result.facets}
            onChange={updateDraft}
            onApply={() => apply({ ...draft, page: 1 })}
          />
        </aside>
      ) : (
        <div className="hidden lg:block">
          <Button type="button" variant="outline" onClick={() => setSidebarOpen(true)}>
            Filter ausklappen
          </Button>
        </div>
      )}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-semibold">Fahrzeugsuche</h1>
          <p className="tabular-nums" data-numeric>
            {result.total} Treffer
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {chips.map(([key, value]) => (
            <button
              key={key}
              type="button"
              className="bg-secondary rounded-full px-3 py-1 text-sm"
              onClick={() => {
                const next = { ...initialFilters, page: 1 };
                if (key === "features" || key === "exclude" || key === "equipment") {
                  next[key] = [];
                } else {
                  delete next[key as keyof SearchFilters];
                }
                apply(next);
              }}
            >
              {labelForFilter(key)}: {labelForValue(value)}
              {key === "minPrice" || key === "maxPrice" || key === "maxRate" ? " €" : ""} ×
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            ref={filterButtonRef}
            type="button"
            variant="outline"
            className="lg:hidden"
            onClick={() => setFiltersOpen(true)}
          >
            Filter
          </Button>
          {(["grid", "list", "split"] as const).map((item) => (
            <Button
              key={item}
              type="button"
              variant={view === item ? "default" : "outline"}
              onClick={() => apply({ ...draft, view: item })}
            >
              {item === "grid" ? "Raster" : item === "list" ? "Liste" : "Karte"}
            </Button>
          ))}
          <label className="flex items-center gap-2 text-sm">
            Sortierung
            <select
              className="border-input h-11 rounded-lg border px-3"
              value={draft.sort ?? "relevance"}
              onChange={(event) =>
                apply({ ...draft, sort: event.target.value as SearchFilters["sort"] })
              }
            >
              <option value="relevance">Relevanz</option>
              <option value="price_asc">Preis aufsteigend</option>
              <option value="price_desc">Preis absteigend</option>
              <option value="newest">Neueste</option>
              {draft.category !== "caravan" ? (
                <option value="km_asc">Niedrigster km-Stand</option>
              ) : null}
              <option value="year_desc">Jüngstes Baujahr</option>
              <option value="distance_asc">Kürzeste Entfernung</option>
              <option value="length_asc">Kürzeste Länge</option>
              <option value="payload_desc">Höchste Zuladung</option>
              <option value="sleeps_desc">Meiste Schlafplätze</option>
              <option value="gvw_asc">Geringstes zGG</option>
              <option value="discount_desc">Größte Preissenkung</option>
            </select>
          </label>
        </div>
        {view === "split" ? (
          <div className="grid gap-4 xl:grid-cols-2">
            <div className="space-y-4">
              {result.items.map((hit) => (
                <SearchResultCard
                  key={hit.id}
                  hit={hit}
                  compared={compare.some((item) => item.id === hit.id)}
                  onCompare={addCompare}
                />
              ))}
            </div>
            <SearchMap items={result.items} route={result.route} />
          </div>
        ) : (
          <div className={view === "list" ? "space-y-3" : "grid gap-4 md:grid-cols-2"}>
            {result.items.map((hit) => (
              <SearchResultCard
                key={hit.id}
                hit={hit}
                compared={compare.some((item) => item.id === hit.id)}
                onCompare={addCompare}
              />
            ))}
          </div>
        )}
        {result.total > result.pageSize ? (
          <div className="flex gap-2">
            {result.page > 1 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => apply({ ...draft, page: result.page - 1 })}
              >
                Zurück
              </Button>
            ) : null}
            {result.page * result.pageSize < result.total ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => apply({ ...draft, page: result.page + 1 })}
              >
                Weiter
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      {filtersOpen ? (
        <div
          className="fixed inset-0 z-50 bg-black/40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter"
          onKeyDown={(event) => {
            if (event.key === "Escape") setFiltersOpen(false);
          }}
        >
          <div
            ref={sheetRef}
            className="bg-card absolute inset-x-0 bottom-0 max-h-[85vh] overflow-auto rounded-t-2xl p-4"
          >
            <div className="mb-3 flex justify-between">
              <p className="font-semibold">Filter</p>
              <Button type="button" variant="outline" onClick={() => setFiltersOpen(false)}>
                Schließen
              </Button>
            </div>
            <FilterPanel
              filters={draft}
              total={previewTotal}
              rentalEnabled={rentalEnabled}
              max15Enabled={max15Enabled}
              makes={makes}
              series={series}
              facets={result.facets}
              onChange={updateDraft}
              onApply={() => {
                apply({ ...draft, page: 1 });
                setFiltersOpen(false);
              }}
            />
          </div>
        </div>
      ) : null}

      {compare.length >= 2 ? (
        <div className="border-border bg-card fixed inset-x-0 bottom-0 z-40 border-t p-3">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <p className="tabular-nums" data-numeric>
              {compare.length} Fahrzeuge im Vergleich
            </p>
            <Button asChild>
              <Link href="/vergleich">Vergleich öffnen</Link>
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
