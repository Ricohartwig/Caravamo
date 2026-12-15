import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Compass, Star } from "lucide-react";
import { LifestyleWizardLauncher } from "@/components/LifestyleWizard";
import { bodyTypes } from "@/lib/listing-options";
import { weightLimitKg } from "@/lib/filters";
import { listManufacturers } from "@/lib/manufacturers";

const popularSearches = [
  { href: "/suche?body=Kastenwagen%20(Campervan)&length_max=600", label: "Kastenwagen unter 6 m" },
  { href: "/suche?type=Wohnwagen&price_max=25000", label: "Wohnwagen bis 25.000 €" },
  { href: "/suche?body=Teilintegriert&sleep_min=4", label: "Teilintegriert ab 4 Personen" },
  { href: "/suche?weight_max=3500", label: "bis 3,5 t Führerschein B" },
  { href: "/suche?body=Alkoven", label: "Alkoven Familienmobil" },
] as const;

const priceOptions = [15000, 25000, 35000, 50000, 75000, 100000, 150000, 200000, 300000] as const;

const homeBodies = [
  ...bodyTypes.Wohnmobil.slice(0, 4),
  ...bodyTypes.Wohnwagen.slice(0, 2),
] as const;

const homeScript = `
(function () {
  var form = document.getElementById("home-search");
  if (!form || form.getAttribute("data-ready") === "1") return;
  form.setAttribute("data-ready", "1");
  var typeField = document.getElementById("home-type");
  var bodyField = document.getElementById("home-body");
  var tabs = form.querySelectorAll("[data-home-tab]");
  var bodySelect = document.getElementById("home-body-select");
  function applyTab(tab) {
    var kind = tab.getAttribute("data-home-tab") || "";
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].setAttribute("aria-pressed", tabs[i] === tab ? "true" : "false");
      tabs[i].classList.toggle("is-active", tabs[i] === tab);
    }
    if (!typeField || !bodyField) return;
    if (kind === "wohnwagen") {
      typeField.value = "Wohnwagen";
      bodyField.value = "";
    } else if (kind === "kasten") {
      typeField.value = "Wohnmobil";
      bodyField.value = "Kastenwagen (Campervan)";
      if (bodySelect) bodySelect.value = "Kastenwagen (Campervan)";
    } else {
      typeField.value = "Wohnmobil";
      bodyField.value = "";
    }
  }
  for (var t = 0; t < tabs.length; t++) {
    tabs[t].addEventListener("click", function (event) {
      event.preventDefault();
      applyTab(event.currentTarget);
    });
  }
  if (bodySelect && bodyField) {
    bodySelect.addEventListener("change", function () {
      bodyField.value = bodySelect.value;
      if (bodySelect.value === "Kastenwagen (Campervan)" && typeField) {
        typeField.value = "Wohnmobil";
      }
    });
  }
  var sleepButtons = form.querySelectorAll("[data-sleep]");
  var sleepField = document.getElementById("home-sleep");
  for (var s = 0; s < sleepButtons.length; s++) {
    sleepButtons[s].addEventListener("click", function (event) {
      event.preventDefault();
      var button = event.currentTarget;
      var value = button.getAttribute("data-sleep") || "";
      var already = sleepField && sleepField.value === value;
      if (sleepField) sleepField.value = already ? "" : value;
      for (var i = 0; i < sleepButtons.length; i++) {
        var pressed = !already && sleepButtons[i] === button;
        sleepButtons[i].setAttribute("aria-pressed", pressed ? "true" : "false");
      }
    });
  }
  var weightButtons = form.querySelectorAll("[data-weight]");
  var weightField = document.getElementById("home-weight");
  for (var w = 0; w < weightButtons.length; w++) {
    weightButtons[w].addEventListener("click", function (event) {
      event.preventDefault();
      var button = event.currentTarget;
      var value = button.getAttribute("data-weight") || "";
      var already = weightField && weightField.value === value;
      if (weightField) weightField.value = already ? "" : value;
      for (var i = 0; i < weightButtons.length; i++) {
        var pressed = !already && weightButtons[i] === button;
        weightButtons[i].setAttribute("aria-pressed", pressed ? "true" : "false");
      }
    });
  }
  form.addEventListener("submit", function () {
    var fields = form.elements;
    for (var i = 0; i < fields.length; i++) {
      var field = fields[i];
      if (!field.name || field.type === "submit" || field.type === "button") continue;
      if (field.value === "") field.disabled = true;
    }
  });
  var first = form.querySelector('[data-home-tab="wohnmobil"]');
  if (first) applyTab(first);
})();
`;

export function SearchBox({ count }: { count: number | null }) {
  const ctaLabel =
    count === null
      ? "Fahrzeuge anzeigen"
      : `${new Intl.NumberFormat("de-DE").format(count)} Fahrzeuge anzeigen`;

  return (
    <div className="overflow-hidden rounded-[1.35rem] border border-line bg-card shadow-[0_22px_60px_rgba(15,26,22,0.14)]">
      <div className="flex items-end gap-1 overflow-x-auto border-b border-line px-3 pt-2 [scrollbar-width:none] sm:px-5 [&::-webkit-scrollbar]:hidden">
        <TabButton id="wohnmobil" label="Wohnmobile" pressed />
        <TabButton id="wohnwagen" label="Wohnwagen" />
        <TabButton
          id="kasten"
          label={
            <>
              <span className="sm:hidden">Kastenwagen</span>
              <span className="hidden sm:inline">Kastenwagen & Campervans</span>
            </>
          }
        />
        <Link
          href="/inserieren"
          className="mb-px ml-auto inline-flex h-11 shrink-0 items-center px-3 text-sm font-semibold text-muted transition hover:text-copper-dark"
        >
          Verkaufen
        </Link>
      </div>

      <form id="home-search" action="/suche" method="get" aria-label="Fahrzeugsuche" className="p-4 sm:p-5">
        <input id="home-type" type="hidden" name="type" defaultValue="Wohnmobil" />
        <input id="home-body" type="hidden" name="body" defaultValue="" />
        <input id="home-sleep" type="hidden" name="sleep_min" defaultValue="" />
        <input id="home-weight" type="hidden" name="weight_max" defaultValue="" />

        <div className="grid gap-3 lg:grid-cols-[repeat(6,minmax(0,1fr))_auto] lg:items-end">
          <label className="block text-[0.7rem] font-semibold tracking-[0.08em] text-muted uppercase">
            Fahrzeugtyp
            <select id="home-body-select" defaultValue="" className="field-control mt-1.5 h-12 py-2 text-sm">
              <option value="">Alle Typen</option>
              {homeBodies.map((body) => (
                <option key={body} value={body}>
                  {body.replace(/ \(.*\)$/, "")}
                </option>
              ))}
            </select>
          </label>

          <label htmlFor="home-brand" className="block text-[0.7rem] font-semibold tracking-[0.08em] text-muted uppercase">
            Marke & Modell
            <input
              id="home-brand"
              name="brand"
              list="marken-vorschlaege"
              placeholder="Alle Marken"
              className="field-control mt-1.5 h-12 py-2 text-sm"
            />
          </label>

          <label htmlFor="home-price" className="block text-[0.7rem] font-semibold tracking-[0.08em] text-muted uppercase">
            Preis bis
            <select id="home-price" name="price_max" defaultValue="" className="field-control mt-1.5 h-12 py-2 text-sm">
              <option value="">Beliebig</option>
              {priceOptions.map((price) => (
                <option key={price} value={price}>
                  {price.toLocaleString("de-DE")} €
                </option>
              ))}
            </select>
          </label>

          <fieldset className="min-w-0">
            <legend className="text-[0.7rem] font-semibold tracking-[0.08em] text-muted uppercase">Schlafplätze</legend>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              <ToggleButton dataAttr="data-sleep" value="2" label="ab 2 Pers." />
              <ToggleButton dataAttr="data-sleep" value="4" label="ab 4 Pers." />
            </div>
          </fieldset>

          <fieldset className="min-w-0">
            <legend className="text-[0.7rem] font-semibold tracking-[0.08em] text-muted uppercase">
              Zul. Gesamtgewicht
            </legend>
            <div className="mt-1.5 grid grid-cols-1 gap-1.5">
              <ToggleButton dataAttr="data-weight" value={String(weightLimitKg)} label="bis 3,5 t" />
            </div>
          </fieldset>

          <label htmlFor="home-city" className="block text-[0.7rem] font-semibold tracking-[0.08em] text-muted uppercase">
            Ort
            <input
              id="home-city"
              name="city"
              placeholder="z. B. Hamburg"
              className="field-control mt-1.5 h-12 py-2 text-sm"
            />
          </label>

          <button type="submit" className="btn-primary h-12 w-full gap-2 px-4 text-sm lg:min-w-[13.5rem]">
            <span className="truncate">{ctaLabel}</span>
            <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-3">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
            <Star aria-hidden="true" className="size-3.5 text-copper" />
            Beliebte Suchen
          </p>
          {popularSearches.map((entry) => (
            <Link key={entry.href} href={entry.href} className="text-xs font-semibold text-pine hover:underline">
              {entry.label}
            </Link>
          ))}
          <LifestyleWizardLauncher
            source="home_searchbox"
            className="inline-flex items-center gap-1 text-xs font-semibold text-pine hover:underline"
          >
            <Compass aria-hidden="true" className="size-3.5" />
            Hilfe bei der Suche
          </LifestyleWizardLauncher>
          <Link href="/suche?erweitert=1" className="ml-auto text-xs font-semibold text-copper-dark hover:underline">
            Alle Filter öffnen
          </Link>
        </div>

        <datalist id="marken-vorschlaege">
          {listManufacturers().map((entry) => (
            <option key={entry.slug} value={entry.name} />
          ))}
        </datalist>
        <script dangerouslySetInnerHTML={{ __html: homeScript }} />
      </form>
    </div>
  );
}

function TabButton({
  id,
  label,
  pressed = false,
}: {
  id: string;
  label: ReactNode;
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      data-home-tab={id}
      aria-pressed={pressed ? "true" : "false"}
      className={`home-tab relative -mb-px inline-flex h-11 shrink-0 items-center px-3 text-sm font-semibold whitespace-nowrap text-muted transition hover:text-ink aria-[pressed=true]:text-copper-dark ${pressed ? "is-active" : ""}`}
    >
      {label}
    </button>
  );
}

function ToggleButton({
  dataAttr,
  value,
  label,
}: {
  dataAttr: "data-sleep" | "data-weight";
  value: string;
  label: string;
}) {
  const props = { [dataAttr]: value } as Record<string, string>;
  return (
    <button
      type="button"
      {...props}
      aria-pressed="false"
      className="inline-flex h-12 items-center justify-center rounded-[0.85rem] border border-line bg-mist px-2 text-center text-xs font-semibold text-ink transition hover:border-pine/40 hover:bg-card aria-[pressed=true]:border-copper aria-[pressed=true]:bg-[color-mix(in_srgb,var(--copper)_12%,white)] aria-[pressed=true]:text-copper-dark"
    >
      {label}
    </button>
  );
}
