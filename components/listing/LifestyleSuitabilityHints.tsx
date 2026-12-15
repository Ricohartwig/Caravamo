"use client";

import { useState } from "react";
import type { UseFormGetValues, UseFormSetValue } from "react-hook-form";
import { Compass } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import {
  listingSuitabilityChips,
  type ListingSuitabilityId,
} from "@/lib/lifestyle-presets";
import type { ListingFormInput } from "@/lib/listing-schema";

type Props = {
  setValue: UseFormSetValue<ListingFormInput>;
  getValues: UseFormGetValues<ListingFormInput>;
};

const sectionHints: Record<string, string> = {
  wohnen: "Wichtig für Paar- & Familien-Matching im Such-Wizard",
  masse: "Gewicht entscheidet über 3,5-t-Filter und Führerschein B",
  autarkie: "Solar & WR matchen den Autark-Preset",
  wasser: "Heizung & Isolation matchen Winter-Suchen",
};

export function LifestyleSuitabilityHints({ setValue, getValues }: Props) {
  const [selected, setSelected] = useState<ListingSuitabilityId[]>([]);

  function toggle(id: ListingSuitabilityId) {
    const chip = listingSuitabilityChips.find((entry) => entry.id === id);
    if (!chip) return;

    const nextSelected = selected.includes(id)
      ? selected.filter((entry) => entry !== id)
      : [...selected, id];
    setSelected(nextSelected);

    if (!selected.includes(id)) {
      applySuggestions(chip);
      appendDescriptionHint(chip.descriptionHint);
      trackEvent("listing_suitability_chip", { chip: id });
    }
  }

  function applySuggestions(chip: (typeof listingSuitabilityChips)[number]) {
    for (const [key, value] of Object.entries(chip.suggest)) {
      const current = getValues(key as keyof ListingFormInput);
      if (typeof value === "boolean") {
        if (!current) setValue(key as keyof ListingFormInput, value as never, { shouldDirty: true });
        continue;
      }
      if (typeof value === "string") {
        if (!current || current === "") setValue(key as keyof ListingFormInput, value as never, { shouldDirty: true });
      }
    }
    if (chip.id === "b35") {
      const gross = getValues("gross_weight_kg");
      if (!gross) setValue("gross_weight_kg", "3500", { shouldDirty: true });
    }
  }

  function appendDescriptionHint(hint: string) {
    const current = getValues("description")?.trim() ?? "";
    if (current.includes(hint)) return;
    const next = current ? `${current}\n\n${hint}` : hint;
    setValue("description", next, { shouldDirty: true });
  }

  return (
    <section className="rounded-2xl border border-pine/20 bg-gradient-to-br from-sand/80 to-card p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid size-9 place-items-center rounded-xl bg-pine text-foam">
          <Compass aria-hidden="true" className="size-4" />
        </span>
        <div>
          <h2 className="font-display text-base font-semibold tracking-tight">Für wen geeignet?</h2>
          <p className="mt-1 text-sm leading-6 text-muted">
            Wähle passende Chips – wir markieren die Felder, die Käufer im Lifestyle-Wizard filtern, und ergänzen
            kurze Hinweise in der Beschreibung.
          </p>
        </div>
      </div>
      <ul className="mt-4 flex flex-wrap gap-2">
        {listingSuitabilityChips.map((chip) => {
          const active = selected.includes(chip.id);
          return (
            <li key={chip.id}>
              <button type="button" onClick={() => toggle(chip.id)} aria-pressed={active}
                className={`chip transition ${active ? "chip-active" : "hover:border-pine/40"}`}>
                {chip.label}
              </button>
            </li>
          );
        })}
      </ul>
      {selected.length > 0 ? (
        <div className="mt-4 rounded-xl border border-line bg-card/80 px-3.5 py-3">
          <p className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">Empfohlene Angaben</p>
          <ul className="mt-2 space-y-1.5 text-sm text-ink">
            {uniqueRecommendations(selected).map((item) => (
              <li key={item} className="flex gap-2">
                <span aria-hidden="true" className="text-copper">•</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

export function lifestyleSectionHint(sectionId: string): string | null {
  return sectionHints[sectionId] ?? null;
}

function uniqueRecommendations(selected: ListingSuitabilityId[]): string[] {
  const labels: string[] = [];
  for (const id of selected) {
    const chip = listingSuitabilityChips.find((entry) => entry.id === id);
    if (!chip) continue;
    for (const field of chip.recommend) {
      const label = fieldLabel(field);
      if (!labels.includes(label)) labels.push(label);
    }
  }
  return labels;
}

function fieldLabel(field: string): string {
  const map: Record<string, string> = {
    sleeping_places: "Schlafplätze",
    bed_types: "Bettentyp",
    belted_seats: "Sitzplätze mit Gurt",
    seating_group: "Sitzgruppe",
    heating: "Heizung",
    waste_tank_heated: "Abwassertank isoliert/beheizt",
    climate: "Klimatisierung",
    has_solar: "Solaranlage",
    solar_wp: "Solarleistung",
    has_inverter: "Wechselrichter",
    battery_ah: "Aufbaubatterie",
    battery_type: "Batterietyp",
    gross_weight_kg: "Zulässiges Gesamtgewicht",
    curb_weight_kg: "Leergewicht",
    weight_adjusted: "Auf-/Ablastung",
  };
  return map[field] ?? field;
}
