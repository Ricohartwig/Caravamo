import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { SlidersHorizontal, X } from "lucide-react";
import { BedGlyph, type BedGlyphKind } from "@/components/BedGlyph";
import { BodyGlyph, type BodyGlyphKind } from "@/components/BodyGlyph";
import {
  bedFilterOptions,
  bodyTypes,
  conditions,
  fuels,
  listingCategories,
  transmissions,
} from "@/lib/listing-options";
import {
  filterLabels,
  weightLimitKg,
  weightSliderMaxKg,
  type VehicleFilters,
} from "@/lib/filters";
import {
  listManufacturers,
  manufacturerHref,
  manufacturerLogoPath,
} from "@/lib/manufacturers";

const fieldClassName = "field-control";
const weightSliderMinKg = 750;

const layoutStyle = `
.search-open-only {
  display: none;
}
.search-pair,
.search-scroll {
  display: contents;
}
.search-advanced {
  display: none;
}
.search-advanced > summary {
  list-style: none;
}
.search-advanced > summary::-webkit-details-marker {
  display: none;
}
.price-histogram {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 2.25rem;
  margin-bottom: 0.35rem;
}
.price-histogram span {
  flex: 1;
  border-radius: 3px 3px 0 0;
  background: color-mix(in srgb, var(--pine) 28%, var(--sand));
  height: var(--h, 40%);
}
#filter-expand:focus-visible ~ .search-layout [data-expand-toggle] {
  outline: 2px solid var(--color-pine);
  outline-offset: 2px;
}
#filter-expand:checked ~ .search-layout .search-open-only {
  display: flex;
}
#filter-expand:checked ~ .search-layout .search-advanced {
  display: block;
}
#filter-expand:checked ~ .search-layout .search-closed-only {
  display: none;
}
#filter-expand:checked ~ .search-layout .search-form {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin-bottom: 0;
  overflow: hidden;
  padding: 0;
}
#filter-expand:checked ~ .search-layout .search-scroll {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 0.85rem 0.85rem 0.25rem;
}
#filter-expand:checked ~ .search-layout .search-pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}
#filter-expand:checked ~ .search-layout:has([name="type"][value="Wohnwagen"]:checked) .search-motor,
#filter-expand:checked ~ .search-layout:has([name="type"][value="Dachzelt/Faltanhänger"]:checked) .search-motor,
#filter-expand:checked ~ .search-layout:has([name="type"][value="Kabine"]:checked) .search-motor,
#filter-expand:checked ~ .search-layout:has([name="type"][value="Dachzelt/Faltanhänger"]:checked) .search-living,
#filter-expand:checked ~ .search-layout:has([name="type"][value="Dachzelt/Faltanhänger"]:checked) .search-exterior,
#filter-expand:checked ~ .search-layout:has([name="type"][value="Wohnmobil"]:checked) [data-body-cat]:not([data-body-cat="Wohnmobil"]),
#filter-expand:checked ~ .search-layout:has([name="type"][value="Wohnwagen"]:checked) [data-body-cat]:not([data-body-cat="Wohnwagen"]),
#filter-expand:checked ~ .search-layout:has([name="type"][value="Dachzelt/Faltanhänger"]:checked) [data-body-cat]:not([data-body-cat="Dachzelt/Faltanhänger"]),
#filter-expand:checked ~ .search-layout:has([name="type"][value="Kabine"]:checked) [data-body-cat]:not([data-body-cat="Kabine"]) {
  display: none;
}
@media (min-width: 1024px) {
  #filter-expand:checked ~ .search-layout {
    display: grid;
    grid-template-columns: 20.5rem minmax(0, 1fr);
    align-items: start;
    column-gap: 1.15rem;
  }
  #filter-expand:checked ~ .search-layout .search-form {
    position: sticky;
    top: 4.75rem;
    max-height: calc(100vh - 5.75rem);
    border-radius: 1.15rem;
    box-shadow: 0 10px 30px rgba(15, 26, 22, 0.06);
  }
}
@media (max-width: 1023px) {
  #filter-expand:checked ~ .search-backdrop {
    display: block;
  }
  #filter-expand:checked ~ .search-layout .search-form {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    z-index: 60;
    width: min(100%, 26rem);
    max-width: 100%;
    border-radius: 0;
    box-shadow: 8px 0 30px rgba(15, 26, 22, 0.12);
    padding-top: env(safe-area-inset-top, 0px);
  }
}
`;

const filterScript = `
(function () {
  var form = document.getElementById("search-filters");
  var expand = document.getElementById("filter-expand");
  if (!form || !expand || form.getAttribute("data-ready") === "1") return;
  form.setAttribute("data-ready", "1");
  var weight = document.getElementById("filter-weight");
  var label = document.getElementById("filter-weight-label");
  var preset = document.getElementById("filter-weight-preset");
  var max = ${weightSliderMaxKg};
  var limit = ${weightLimitKg};
  function text(value) {
    if (value >= max) return "alle Gewichte";
    var formatted = value.toLocaleString("de-DE");
    return value === limit ? formatted + " kg, Führerschein B" : formatted + " kg";
  }
  function paint() {
    if (!weight || !label) return;
    var value = Number(weight.value);
    var current = text(value);
    label.textContent = current;
    weight.setAttribute("aria-valuenow", String(value));
    weight.setAttribute("aria-valuetext", current);
    if (preset) preset.setAttribute("aria-pressed", value === limit ? "true" : "false");
  }
  function bindRange(rangeId, inputId, clearAtEnd) {
    var range = document.getElementById(rangeId);
    var input = document.getElementById(inputId);
    if (!range || !input) return;
    function fromRange() {
      var atEnd = clearAtEnd && Number(range.value) >= Number(range.max);
      var atStart = !clearAtEnd && Number(range.value) <= Number(range.min);
      input.value = atEnd || atStart ? "" : range.value;
    }
    range.addEventListener("input", fromRange);
    input.addEventListener("input", function () {
      if (input.value) range.value = input.value;
    });
  }
  function lockScroll() {
    var mobile = window.matchMedia("(max-width: 1023px)").matches;
    document.documentElement.classList.toggle("overflow-hidden", expand.checked && mobile);
  }
  function mark() {
    var open = expand.checked ? "true" : "false";
    var toggles = form.querySelectorAll("[data-expand-toggle]");
    for (var i = 0; i < toggles.length; i++) toggles[i].setAttribute("aria-expanded", open);
    lockScroll();
  }
  if (weight) weight.addEventListener("input", paint);
  if (preset && weight) {
    preset.addEventListener("click", function () {
      weight.value = String(limit);
      paint();
    });
  }
  var weightTags = form.querySelectorAll("[data-weight-tag]");
  for (var wt = 0; wt < weightTags.length; wt++) {
    weightTags[wt].addEventListener("click", function (event) {
      event.preventDefault();
      if (!weight) return;
      var value = event.currentTarget.getAttribute("data-weight-tag") || "";
      if (value === "clear") {
        weight.value = String(max);
      } else {
        weight.value = value;
      }
      paint();
    });
  }
  bindRange("filter-price-range", "filter-price-max", true);
  bindRange("filter-year-range", "filter-year-min", false);
  bindRange("filter-km-range", "filter-km-max", true);
  expand.addEventListener("change", mark);
  window.addEventListener("resize", lockScroll);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && expand.checked) {
      expand.checked = false;
      expand.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
  form.addEventListener("submit", function () {
    var hidden = form.querySelector('input[type="hidden"][name="erweitert"]');
    if (expand.checked && hidden) hidden.disabled = true;
    var fields = form.elements;
    for (var i = 0; i < fields.length; i++) {
      var field = fields[i];
      if (!field.name || field.type === "hidden" || field.type === "submit" || field.type === "button") continue;
      if (field === expand) continue;
      var unlimited = field.name === "weight_max" && Number(field.value) >= max;
      if (unlimited || field.value === "") field.disabled = true;
    }
  });
  mark();
})();
`;

const histogramHeights = [28, 42, 55, 70, 88, 76, 64, 48, 36, 30, 24, 18];

export function SearchShell({
  filters,
  startOpen,
  sort = "neueste",
  resultCount,
  children,
}: {
  filters: VehicleFilters;
  startOpen: boolean;
  sort?: string;
  resultCount?: number | null;
  children: ReactNode;
}) {
  const extra = advancedCount(filters);
  const updateLabel =
    resultCount == null
      ? "Treffer aktualisieren"
      : `${new Intl.NumberFormat("de-DE").format(resultCount)} Treffer aktualisieren`;

  return (
    <div className="mt-4">
      <style>{layoutStyle}</style>
      <input
        id="filter-expand"
        name="erweitert"
        type="checkbox"
        value="1"
        form="search-filters"
        defaultChecked={startOpen}
        className="sr-only"
        aria-label="Weitere Filter"
      />
      <label htmlFor="filter-expand" className="search-backdrop fixed inset-0 z-50 hidden bg-ink/40">
        <span className="sr-only">Filter schließen</span>
      </label>
      <div className="search-layout">
        <form
          id="search-filters"
          action="/suche"
          method="get"
          aria-label="Filter"
          className="search-form mb-6 grid gap-3 rounded-[1.15rem] border border-line bg-card p-4 shadow-[0_1px_2px_rgba(15,26,22,0.04)] sm:grid-cols-2 lg:grid-cols-3"
        >
          <input type="hidden" name="erweitert" value="0" />
          <input type="hidden" name="sort" value={sort} />
          <div className="search-open-only shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-3">
            <h2 className="text-base font-semibold">Suche verfeinern</h2>
            <div className="flex items-center gap-1">
              <a href="/suche" className="rounded-lg px-2 py-1.5 text-sm font-semibold text-copper-dark hover:bg-sand">
                Zurücksetzen
              </a>
              <label
                htmlFor="filter-expand"
                data-expand-toggle=""
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-2 text-sm font-semibold hover:bg-sand lg:hidden"
              >
                <X aria-hidden="true" className="size-4" />
                <span className="sr-only">Schließen</span>
              </label>
            </div>
          </div>

          <div className="search-scroll">
            <CategoryButtons value={filters.type} />
            <TextField id="filter-brand" name="brand" label="Marke" defaultValue={filters.brand} />
            <TextField id="filter-model" name="model" label="Modell" defaultValue={filters.model} />

            <div className="search-pair">
              <TextField
                id="filter-price-min"
                name="price_min"
                label="Preis von"
                defaultValue={filters.priceMin ?? ""}
                numeric
              />
              <TextField
                id="filter-price-max"
                name="price_max"
                label="Preis bis"
                defaultValue={filters.priceMax ?? ""}
                numeric
              />
            </div>

            <BrandChips brand={filters.brand} />
            <BodyTiles body={filters.body} />

            <section className="search-advanced space-y-3 border-t border-line pt-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">Preisverteilung</h3>
                <span className="text-xs text-muted">
                  {filters.priceMax !== null
                    ? `bis ${filters.priceMax.toLocaleString("de-DE")} €`
                    : "beliebig"}
                </span>
              </div>
              <div className="price-histogram" aria-hidden="true">
                {histogramHeights.map((height, index) => (
                  <span key={index} style={{ ["--h" as string]: `${height}%` }} />
                ))}
              </div>
              <label htmlFor="filter-price-range" className="block text-xs text-muted">
                Regler Preis bis
                <input
                  id="filter-price-range"
                  type="range"
                  min={0}
                  max={300000}
                  step={1000}
                  defaultValue={filters.priceMax ?? 300000}
                  className="mt-2 w-full accent-copper"
                />
              </label>
            </section>

            <section className="search-advanced search-living space-y-3 border-t border-line pt-4">
              <h3 className="text-sm font-semibold">Schlafplätze</h3>
              <div className="flex flex-wrap gap-2">
                <PillRadio name="sleep_min" value="" label="Egal" defaultChecked={filters.sleepMin === null} />
                {[2, 4, 6].map((places) => (
                  <PillRadio
                    key={places}
                    name="sleep_min"
                    value={String(places)}
                    label={`ab ${places}`}
                    defaultChecked={filters.sleepMin === places}
                  />
                ))}
              </div>
              <BedTiles bed={filters.bed} />
            </section>

            <section className="search-advanced space-y-3 border-t border-line pt-4">
              <h3 className="text-sm font-semibold">Zul. Gesamtgewicht</h3>
              <WeightField value={filters.weightMax} />
            </section>

            <details className="search-advanced rounded-xl border border-line px-3 py-2" open>
              <summary className="cursor-pointer text-sm font-semibold">Basisdaten</summary>
              <div className="mt-3 space-y-4">
                <fieldset>
                  <legend className="text-sm font-medium">Fahrzeugzustand</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <PillRadio name="condition" value="" label="Alle" defaultChecked={filters.condition === ""} />
                    {conditions.map((condition) => (
                      <PillRadio
                        key={condition}
                        name="condition"
                        value={condition}
                        label={condition}
                        defaultChecked={filters.condition === condition}
                      />
                    ))}
                  </div>
                </fieldset>
                <div className="search-pair">
                  <TextField
                    id="filter-year-min"
                    name="year_min"
                    label="Erstzulassung von"
                    defaultValue={filters.yearMin ?? ""}
                    numeric
                  />
                  <TextField
                    id="filter-year-max"
                    name="year_max"
                    label="Erstzulassung bis"
                    defaultValue={filters.yearMax ?? ""}
                    numeric
                  />
                </div>
                <label htmlFor="filter-year-range" className="block text-sm text-muted">
                  Erstzulassung ab
                  <input
                    id="filter-year-range"
                    type="range"
                    min={1990}
                    max={2030}
                    step={1}
                    defaultValue={filters.yearMin ?? 1990}
                    className="mt-2 w-full accent-pine"
                  />
                </label>
                <div className="search-motor">
                  <div className="grid grid-cols-2 gap-3">
                    <TextField
                      id="filter-km-min"
                      name="mileage_min"
                      label="Kilometer von"
                      defaultValue={filters.mileageMin ?? ""}
                      numeric
                    />
                    <TextField
                      id="filter-km-max"
                      name="mileage_max"
                      label="Kilometer bis"
                      defaultValue={filters.mileageMax ?? ""}
                      numeric
                    />
                  </div>
                  <label htmlFor="filter-km-range" className="mt-3 block text-sm text-muted">
                    Kilometer bis
                    <input
                      id="filter-km-range"
                      type="range"
                      min={0}
                      max={200000}
                      step={5000}
                      defaultValue={filters.mileageMax ?? 200000}
                      className="mt-2 w-full accent-pine"
                    />
                  </label>
                </div>
              </div>
            </details>

            <section className="search-advanced search-motor space-y-3 border-t border-line pt-4">
              <h3 className="text-sm font-semibold">Antrieb & Getriebe</h3>
              <div className="flex flex-wrap gap-2">
                <PillRadio name="fuel" value="" label="Alle" defaultChecked={filters.fuel === ""} />
                {fuels.map((fuel) => (
                  <PillRadio
                    key={fuel}
                    name="fuel"
                    value={fuel}
                    label={fuel}
                    defaultChecked={filters.fuel === fuel}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <PillRadio
                  name="transmission"
                  value=""
                  label="Alle Getriebe"
                  defaultChecked={filters.transmission === ""}
                />
                {transmissions.map((transmission) => (
                  <PillRadio
                    key={transmission}
                    name="transmission"
                    value={transmission}
                    label={transmission}
                    defaultChecked={filters.transmission === transmission}
                  />
                ))}
              </div>
              <TextField
                id="filter-power"
                name="power_min"
                label="Leistung ab PS"
                defaultValue={filters.powerMin ?? ""}
                numeric
              />
            </section>

            <details className="search-advanced rounded-xl border border-line px-3 py-2">
              <summary className="cursor-pointer text-sm font-semibold">Maße</summary>
              <div className="mt-3 search-pair">
                <TextField
                  id="filter-length-min"
                  name="length_min"
                  label="Länge von, cm"
                  defaultValue={filters.lengthMin ?? ""}
                  numeric
                />
                <TextField
                  id="filter-length-max"
                  name="length_max"
                  label="Länge bis, cm"
                  defaultValue={filters.lengthMax ?? ""}
                  numeric
                />
              </div>
            </details>

            <details className="search-advanced rounded-xl border border-line px-3 py-2">
              <summary className="cursor-pointer text-sm font-semibold">Standort und Anbieter</summary>
              <div className="mt-3 space-y-4">
                <TextField id="filter-city" name="city" label="Ort oder PLZ" defaultValue={filters.city} />
                <fieldset>
                  <legend className="text-sm font-medium">Anbieter</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <PillRadio name="seller" value="" label="Alle" defaultChecked={filters.seller === ""} />
                    <PillRadio
                      name="seller"
                      value="haendler"
                      label="Händler"
                      defaultChecked={filters.seller === "haendler"}
                    />
                    <PillRadio
                      name="seller"
                      value="privat"
                      label="Privat"
                      defaultChecked={filters.seller === "privat"}
                    />
                  </div>
                </fieldset>
              </div>
            </details>

            <fieldset className="search-advanced border-t border-line pt-4">
              <legend className="text-sm font-semibold">Ausstattung</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                <EquipCheck name="solar" label="Solaranlage" defaultChecked={filters.solar} />
                <EquipCheck name="inverter" label="Wechselrichter" defaultChecked={filters.inverter} />
                <EquipCheck name="bike" label="Fahrradträger" defaultChecked={filters.bike} />
                <EquipCheck name="hitch" label="Anhängerkupplung" defaultChecked={filters.hitch} />
                <span className="search-exterior contents">
                  <EquipCheck name="awning" label="Markise" defaultChecked={filters.awning} />
                  <EquipCheck name="air" label="Luftfederung" defaultChecked={filters.air} />
                </span>
                <span className="search-living contents">
                  <EquipCheck
                    name="climate"
                    label="Dachklimaanlage"
                    value="Dachklimaanlage"
                    defaultChecked={filters.climate === "Dachklimaanlage"}
                  />
                  <EquipCheck name="heater" label="Standheizung" defaultChecked={filters.heater} />
                  <EquipCheck name="shower" label="separate Dusche" defaultChecked={filters.shower} />
                  <EquipCheck name="toilet" label="WC" defaultChecked={filters.toilet} />
                  <EquipCheck name="seating" label="Rundsitzgruppe" defaultChecked={filters.seating} />
                </span>
                <EquipCheck name="sat" label="SAT-TV" defaultChecked={filters.sat} />
              </div>
            </fieldset>

            <div className="search-closed-only flex flex-col gap-2 sm:flex-row lg:flex-col">
              <button type="submit" className="btn-primary h-12 flex-1">
                Suchen
              </button>
              <label
                htmlFor="filter-expand"
                data-expand-toggle=""
                className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold hover:bg-sand"
              >
                <SlidersHorizontal aria-hidden="true" className="size-4" />
                Weitere Filter
                {extra > 0 ? <span className="text-muted">{extra}</span> : null}
              </label>
            </div>
          </div>

          <div className="search-open-only mt-auto shrink-0 flex-col border-t border-line bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <button type="submit" className="btn-primary h-12 w-full">
              {updateLabel}
            </button>
            <label
              htmlFor="filter-expand"
              data-expand-toggle=""
              className="mt-2 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-xl text-sm font-medium text-muted hover:text-foreground lg:hidden"
            >
              Einklappen
            </label>
          </div>
        </form>
        <div className="min-w-0">{children}</div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: filterScript }} />
    </div>
  );
}

function CategoryButtons({ value }: { value: string }) {
  const options = [
    { value: "Wohnmobil", label: "Wohnmobile" },
    { value: "Wohnwagen", label: "Wohnwagen" },
    { value: "Dachzelt/Faltanhänger", label: "Dachzelte" },
    { value: "Kabine", label: "Kabinen" },
  ] as const;

  return (
    <fieldset className="sm:col-span-2 lg:col-span-1">
      <legend className="text-sm font-semibold">Fahrzeugart</legend>
      <div className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-1">
        <CategoryButton value="" label="Alle Arten" checked={value === ""} />
        {options.map((option) => (
          <CategoryButton
            key={option.value}
            value={option.value}
            label={option.label}
            checked={value === option.value}
          />
        ))}
      </div>
    </fieldset>
  );
}

function CategoryButton({ value, label, checked }: { value: string; label: string; checked: boolean }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-line bg-mist/50 px-3 py-2.5 text-sm font-semibold transition has-[:checked]:border-copper has-[:checked]:bg-[color-mix(in_srgb,var(--copper)_12%,white)] has-[:checked]:text-copper-dark">
      <span>{label}</span>
      <input type="radio" name="type" value={value} defaultChecked={checked} className="size-4 accent-copper" />
    </label>
  );
}

function BrandChips({ brand }: { brand: string }) {
  const brands = listManufacturers().slice(0, 12);

  return (
    <section className="search-advanced space-y-2 border-t border-line pt-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Marken</h3>
        <Link href="/marken" className="text-xs font-semibold text-pine hover:underline">
          Alle
        </Link>
      </div>
      <ul className="grid grid-cols-3 gap-2">
        {brands.map((entry) => {
          const active = brand.toLocaleLowerCase("de-DE") === entry.name.toLocaleLowerCase("de-DE");
          return (
            <li key={entry.slug}>
              <Link
                href={manufacturerHref(entry)}
                title={entry.name}
                className={`flex h-14 items-center justify-center rounded-xl border bg-card px-2 transition hover:border-pine/40 ${
                  active ? "border-copper bg-[color-mix(in_srgb,var(--copper)_10%,white)]" : "border-line"
                }`}
              >
                <span className="relative block h-8 w-full">
                  <Image
                    src={manufacturerLogoPath(entry)}
                    alt={entry.name}
                    fill
                    sizes="80px"
                    className="object-contain"
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const bodyGlyphs: Partial<Record<string, BodyGlyphKind>> = {
  Teilintegriert: "teil",
  Vollintegriert: "voll",
  Alkoven: "alkoven",
  "Kastenwagen (Campervan)": "kasten",
};

const bedGlyphs: Record<(typeof bedFilterOptions)[number], BedGlyphKind> = {
  Doppelbett: "doppel",
  "Französisches Bett": "franzoesisch",
  "Kingsize-Bett": "kingsize",
  Einzelbetten: "einzel",
  Etagenbett: "etagen",
  "Etagenbett (3er)": "etagen3",
  Hubbett: "hub",
  "Ohne Hubbett": "ohne-hub",
  Alkovenbett: "alkoven",
  Schlafdach: "schlafdach",
};

function BedTiles({ bed }: { bed: string }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">Bettentyp / Grundriss</legend>
      <div className="mt-2">
        <PillRadio name="bed" value="" label="Alle Betten" defaultChecked={bed === ""} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {bedFilterOptions.map((option) => (
          <label
            key={option}
            className="flex min-w-0 cursor-pointer flex-col items-center gap-2 rounded-xl border border-line bg-card px-1.5 py-3 text-center text-[0.7rem] leading-snug font-medium text-pine transition has-[:checked]:border-pine has-[:checked]:bg-sand sm:px-2 sm:text-xs"
          >
            <BedGlyph kind={bedGlyphs[option]} className="h-10 w-[3.35rem] shrink-0 text-pine" />
            <input
              type="radio"
              name="bed"
              value={option}
              defaultChecked={bed === option}
              className="sr-only"
            />
            <span className="max-w-full break-words hyphens-auto">{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function BodyTiles({ body }: { body: string }) {
  return (
    <fieldset className="search-advanced border-t border-line pt-4">
      <legend className="text-sm font-semibold">Fahrzeugtyp</legend>
      <div className="mt-2">
        <PillRadio name="body" value="" label="Alle" defaultChecked={body === ""} />
      </div>
      {listingCategories.map((category) => (
        <div key={category} data-body-cat={category} className="mt-3">
          <p className="text-xs font-medium text-muted">{category}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {bodyTypes[category].map((entry) => {
              const glyph = bodyGlyphs[entry];
              return (
                <label
                  key={entry}
                  className="flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border border-line bg-card px-2 py-2.5 text-center text-[0.7rem] font-semibold leading-tight text-pine transition has-[:checked]:border-pine has-[:checked]:bg-sand"
                >
                  {glyph ? <BodyGlyph kind={glyph} className="h-7 w-12 shrink-0 text-pine" /> : null}
                  <input
                    type="radio"
                    name="body"
                    value={entry}
                    defaultChecked={body === entry}
                    className="sr-only"
                  />
                  {entry.replace(/ \(.*\)$/, "")}
                </label>
              );
            })}
          </div>
        </div>
      ))}
    </fieldset>
  );
}

function TextField({
  id,
  name,
  label,
  defaultValue,
  numeric = false,
}: {
  id: string;
  name: string;
  label: string;
  defaultValue: string | number;
  numeric?: boolean;
}) {
  return (
    <label htmlFor={id} className="block text-sm font-medium">
      {label}
      <input
        id={id}
        name={name}
        inputMode={numeric ? "numeric" : undefined}
        defaultValue={defaultValue}
        className={fieldClassName}
      />
    </label>
  );
}

function EquipCheck({
  name,
  label,
  defaultChecked,
  value = "1",
}: {
  name: string;
  label: string;
  defaultChecked: boolean;
  value?: string;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold has-[:checked]:border-copper has-[:checked]:bg-[color-mix(in_srgb,var(--copper)_12%,white)] has-[:checked]:text-copper-dark">
      <input
        type="checkbox"
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        className="size-3.5 accent-copper"
      />
      {label}
    </label>
  );
}

function PillRadio({
  name,
  value,
  label,
  defaultChecked,
}: {
  name: string;
  value: string;
  label: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold has-[:checked]:border-copper has-[:checked]:bg-[color-mix(in_srgb,var(--copper)_12%,white)] has-[:checked]:text-copper-dark">
      <input type="radio" name={name} value={value} defaultChecked={defaultChecked} className="sr-only" />
      {label}
    </label>
  );
}

function WeightField({ value }: { value: number | null }) {
  const initial = value ?? weightSliderMaxKg;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          data-weight-tag="clear"
          className="inline-flex h-9 items-center rounded-full border border-line px-3 text-xs font-semibold hover:bg-sand"
        >
          Beliebig
        </button>
        <button
          id="filter-weight-preset"
          type="button"
          data-weight-tag={String(weightLimitKg)}
          aria-pressed={initial === weightLimitKg}
          className="inline-flex h-9 items-center rounded-full border border-line px-3 text-xs font-semibold hover:bg-sand aria-pressed:border-copper aria-pressed:bg-[color-mix(in_srgb,var(--copper)_12%,white)] aria-pressed:text-copper-dark"
        >
          bis 3,5 t
        </button>
      </div>
      <label htmlFor="filter-weight" className="mt-3 block text-sm font-medium">
        Genau einstellen
        <span id="filter-weight-label" className="mt-1 block text-sm font-normal text-muted">
          {weightText(initial)}
        </span>
        <input
          id="filter-weight"
          type="range"
          min={weightSliderMinKg}
          max={weightSliderMaxKg}
          step={50}
          defaultValue={initial}
          aria-valuemin={weightSliderMinKg}
          aria-valuemax={weightSliderMaxKg}
          aria-valuenow={initial}
          aria-valuetext={weightText(initial)}
          name="weight_max"
          className="mt-3 w-full accent-pine"
        />
      </label>
    </div>
  );
}

function advancedCount(filters: VehicleFilters): number {
  const basic = filterLabels({
    ...filters,
    body: "",
    yearMin: null,
    yearMax: null,
    mileageMin: null,
    mileageMax: null,
    condition: "",
    city: "",
    seller: "",
    weightMax: null,
    lengthMin: null,
    lengthMax: null,
    powerMin: null,
    solar: false,
    inverter: false,
    awning: false,
    air: false,
    fuel: "",
    transmission: "",
    bed: "",
    climate: "",
    sleepMin: null,
    heater: false,
    shower: false,
    toilet: false,
    seating: false,
    sat: false,
    bike: false,
    hitch: false,
  });
  return Math.max(0, filterLabels(filters).length - basic.length);
}

function weightText(value: number): string {
  if (value >= weightSliderMaxKg) {
    return "alle Gewichte";
  }

  const formatted = value.toLocaleString("de-DE");
  return value === weightLimitKg ? `${formatted} kg, Führerschein B` : `${formatted} kg`;
}
