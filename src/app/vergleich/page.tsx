"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import type { SearchHit } from "@/lib/search/query-builder";
import { formatEuroFromCents, formatKm, formatKw } from "@/lib/format";
import { formatSearchDate, labelForValue } from "@/lib/search/labels";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("caravamo-vergleich", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("caravamo-vergleich", onStoreChange);
  };
}

function readCompare(): SearchHit[] {
  try {
    const raw = window.localStorage.getItem("caravamo.vergleich");
    return raw ? (JSON.parse(raw) as SearchHit[]) : [];
  } catch {
    return [];
  }
}

const ROWS: Array<{
  key: string;
  label: string;
  value: (item: SearchHit) => string;
}> = [
  { key: "title", label: "Fahrzeug", value: (item) => item.title },
  {
    key: "category",
    label: "Kategorie",
    value: (item) => labelForValue(item.category),
  },
  {
    key: "price",
    label: "Preis",
    value: (item) => formatEuroFromCents(item.priceCents),
  },
  {
    key: "gvw",
    label: "zGG",
    value: (item) =>
      item.gvwKg != null ? `${item.gvwKg.toLocaleString("de-DE")} kg` : "–",
  },
  {
    key: "length",
    label: "Länge",
    value: (item) =>
      item.lengthCm != null ? `${item.lengthCm.toLocaleString("de-DE")} cm` : "–",
  },
  {
    key: "sleeps",
    label: "Schlafplätze",
    value: (item) => (item.sleeps != null ? String(item.sleeps) : "–"),
  },
  {
    key: "year",
    label: "Erstzulassung",
    value: (item) => formatSearchDate(item.firstRegistration) ?? "–",
  },
  {
    key: "km",
    label: "Kilometer",
    value: (item) =>
      item.category === "caravan" ? "–" : (formatKm(item.mileageKm) ?? "–"),
  },
  {
    key: "power",
    label: "Leistung",
    value: (item) =>
      item.category === "caravan" ? "–" : (formatKw(item.enginePowerKw) ?? "–"),
  },
];

export default function ComparePage() {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => JSON.stringify(readCompare()),
    () => "[]",
  );
  const items = useMemo(() => JSON.parse(snapshot) as SearchHit[], [snapshot]);
  const [onlyDiff, setOnlyDiff] = useState(false);

  return (
    <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
      <h1 className="text-3xl font-semibold">Fahrzeugvergleich</h1>
      <label className="mt-4 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={onlyDiff}
          onChange={(event) => setOnlyDiff(event.target.checked)}
        />
        Nur Unterschiede hervorheben
      </label>
      {items.length < 2 ? (
        <p className="text-muted-foreground mt-6">
          Wähle auf der Suchseite mindestens zwei Fahrzeuge.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <tbody>
              {ROWS.map((row) => {
                const values = items.map((item) => row.value(item));
                const differs = new Set(values).size > 1;
                return (
                  <tr
                    key={row.key}
                    className={onlyDiff && differs ? "bg-secondary" : ""}
                  >
                    <th className="border-border border px-3 py-2 text-left">{row.label}</th>
                    {values.map((value, index) => (
                      <td
                        key={`${row.key}-${index}`}
                        className="border-border border px-3 py-2 tabular-nums"
                        data-numeric
                      >
                        {value}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
