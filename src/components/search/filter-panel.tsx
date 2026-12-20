"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SearchFilters } from "@/lib/search/schema";

type Props = {
  filters: SearchFilters;
  total: number;
  rentalEnabled: boolean;
  max15Enabled: boolean;
  makes: string[];
  series: string[];
  facets: Record<string, Record<string, number>>;
  onChange: (next: SearchFilters) => void;
  onApply: () => void;
};

function countLabel(
  facets: Record<string, Record<string, number>>,
  group: string,
  key: string,
  label: string,
) {
  const count = facets[group]?.[key];
  return count == null ? label : `${label} (${count})`;
}

function toggleFeature(filters: SearchFilters, code: string) {
  const active = filters.features.includes(code);
  return active
    ? filters.features.filter((item) => item !== code)
    : [...filters.features, code];
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="font-medium">{label}</span>
      {children}
    </label>
  );
}

export function FilterPanel({
  filters,
  total,
  rentalEnabled,
  max15Enabled,
  makes,
  series,
  facets,
  onChange,
  onApply,
}: Props) {
  const set = (patch: Partial<SearchFilters>) => onChange({ ...filters, ...patch });
  const isCaravan = filters.category === "caravan";

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onApply();
      }}
    >
      <details open className="border-border rounded-lg border p-3">
        <summary className="cursor-pointer font-semibold">A · Einstieg</summary>
        <div className="mt-3 grid gap-3">
          <Field label="Angebotsart">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.offer ?? ""}
              onChange={(event) => set({ offer: event.target.value || undefined })}
            >
              <option value="">Alle</option>
              <option value="buy">Kaufen</option>
              <option value="financing">Finanzierung</option>
              {rentalEnabled ? <option value="rent">Miete</option> : null}
            </select>
          </Field>
          <Field label="Hauptkategorie">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.category ?? ""}
              onChange={(event) =>
                set({ category: event.target.value || undefined })
              }
            >
              <option value="">Alle</option>
              <option value="motorhome">{countLabel(facets, "category", "motorhome", "Wohnmobil")}</option>
              <option value="caravan">{countLabel(facets, "category", "caravan", "Wohnwagen")}</option>
              <option value="faltcaravan">Faltcaravan</option>
              <option value="cabin">{countLabel(facets, "category", "cabin", "Wohnkabine")}</option>
              <option value="mobile_home">{countLabel(facets, "category", "mobile_home", "Mobilheim")}</option>
            </select>
          </Field>
          {!isCaravan ? (
            <Field label="Aufbauart">
              <select
                className="border-input h-11 w-full rounded-lg border px-3"
                value={filters.body ?? ""}
                onChange={(event) => set({ body: event.target.value || undefined })}
              >
                <option value="">Alle</option>
                <option value="kastenwagen">Kastenwagen</option>
                <option value="urban_camper">Urban Camper</option>
                <option value="teilintegriert">Teilintegriert</option>
                <option value="vollintegriert">Vollintegriert</option>
                <option value="alkoven">Alkoven</option>
                <option value="4x4">Offroad / 4×4</option>
              </select>
            </Field>
          ) : (
            <Field label="Caravan-Typ">
              <select
                className="border-input h-11 w-full rounded-lg border px-3"
                value={filters.caravanType ?? ""}
                onChange={(event) =>
                  set({ caravanType: event.target.value || undefined })
                }
              >
                <option value="">Alle</option>
                <option value="wohnwagen">Wohnwagen</option>
                <option value="faltcaravan">Faltcaravan</option>
              </select>
            </Field>
          )}
          <Field label="Reiseprofil">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.profil ?? ""}
              onChange={(event) => set({ profil: event.target.value || undefined })}
            >
              <option value="">Alle</option>
              <option value="paar">Zu zweit</option>
              <option value="familie">Familie</option>
              <option value="hund">Mit Hund</option>
              <option value="autark">Autark / Solar</option>
              <option value="winter">Wintercamping</option>
              <option value="bike">Bike / Surf</option>
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.available)}
              onChange={(event) => set({ available: event.target.checked })}
            />
            Sofort verfügbar
          </label>
        </div>
      </details>

      <details className="border-border rounded-lg border p-3">
        <summary className="cursor-pointer font-semibold">B · Preis, Alter, Ort</summary>
        <div className="mt-3 grid gap-3">
          <Field label="Preis von (€)">
            <Input
              inputMode="numeric"
              className="tabular-nums"
              value={filters.minPrice ?? ""}
              onChange={(event) =>
                set({ minPrice: event.target.value ? Number(event.target.value) : undefined })
              }
            />
          </Field>
          <Field label="Preis bis (€)">
            <Input
              inputMode="numeric"
              className="tabular-nums"
              value={filters.maxPrice ?? ""}
              onChange={(event) =>
                set({ maxPrice: event.target.value ? Number(event.target.value) : undefined })
              }
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            {[15000, 30000, 40000, 50000].map((bucket) => (
              <Button
                key={bucket}
                type="button"
                size="sm"
                variant="outline"
                onClick={() => set({ maxPrice: bucket })}
              >
                bis {bucket.toLocaleString("de-DE")} €
              </Button>
            ))}
          </div>
          <Field label="Rate bis (€)">
            <Input
              inputMode="numeric"
              className="tabular-nums"
              value={filters.maxRate ?? ""}
              onChange={(event) =>
                set({ maxRate: event.target.value ? Number(event.target.value) : undefined })
              }
            />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.reduced)}
              onChange={(event) => set({ reduced: event.target.checked })}
            />
            Nur reduziert
          </label>
          <Field label="Rabatt mind. %">
            <Input
              inputMode="numeric"
              className="tabular-nums"
              value={filters.minDiscount ?? ""}
              onChange={(event) =>
                set({
                  minDiscount: event.target.value ? Number(event.target.value) : undefined,
                })
              }
            />
          </Field>
          <Field label="Steuerstatus">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.vat ?? ""}
              onChange={(event) => set({ vat: event.target.value || undefined })}
            >
              <option value="">Alle</option>
              <option value="mwst_ausweisbar">MwSt. ausweisbar</option>
              <option value="diff_25a">§ 25a</option>
              <option value="privat">Privat</option>
            </select>
          </Field>
          <Field label="Zustand">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.condition ?? ""}
              onChange={(event) => set({ condition: event.target.value || undefined })}
            >
              <option value="">Alle</option>
              <option value="new">Neu</option>
              <option value="used">Gebraucht</option>
            </select>
          </Field>
          {max15Enabled ? (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(filters.max15)}
                onChange={(event) => set({ max15: event.target.checked })}
              />
              Max. 15 Jahre
            </label>
          ) : null}
          <Field label="Baujahr von">
            <Input
              inputMode="numeric"
              className="tabular-nums"
              value={filters.yearFrom ?? ""}
              onChange={(event) =>
                set({ yearFrom: event.target.value ? Number(event.target.value) : undefined })
              }
            />
          </Field>
          <Field label="Baujahr bis">
            <Input
              inputMode="numeric"
              className="tabular-nums"
              value={filters.yearTo ?? ""}
              onChange={(event) =>
                set({ yearTo: event.target.value ? Number(event.target.value) : undefined })
              }
            />
          </Field>
          <Field label="Vorbesitzer bis">
            <Input
              inputMode="numeric"
              className="tabular-nums"
              value={filters.maxOwners ?? ""}
              onChange={(event) =>
                set({ maxOwners: event.target.value ? Number(event.target.value) : undefined })
              }
            />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.serviceBook)}
              onChange={(event) => set({ serviceBook: event.target.checked })}
            />
            Scheckheftgepflegt
          </label>
          <Field label="Land">
            <Input
              value={filters.country ?? ""}
              onChange={(event) => set({ country: event.target.value || undefined })}
              placeholder="DE"
            />
          </Field>
          <Field label="Modelljahr">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.modelYear ?? ""}
              onChange={(event) =>
                set({
                  modelYear: event.target.value ? Number(event.target.value) : undefined,
                })
              }
            >
              <option value="">Alle</option>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
              <option value="2027">2027</option>
            </select>
          </Field>
          {!isCaravan ? (
            <Field label="Kilometer bis">
              <Input
                inputMode="numeric"
                className="tabular-nums"
                value={filters.maxKm ?? ""}
                onChange={(event) =>
                  set({ maxKm: event.target.value ? Number(event.target.value) : undefined })
                }
              />
            </Field>
          ) : null}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.accidentFree)}
              onChange={(event) => set({ accidentFree: event.target.checked })}
            />
            Unfallfrei
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.noHail)}
              onChange={(event) => set({ noHail: event.target.checked })}
            />
            Ohne Hagelschaden
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.noMoisture)}
              onChange={(event) => set({ noMoisture: event.target.checked })}
            />
            Ohne Feuchtigkeitsschaden
          </label>
          <Field label="PLZ">
            <Input
              value={filters.zip ?? ""}
              onChange={(event) => set({ zip: event.target.value || undefined })}
            />
          </Field>
          <Field label="Umkreis km">
            <Input
              inputMode="numeric"
              className="tabular-nums"
              value={filters.radius ?? ""}
              onChange={(event) =>
                set({ radius: event.target.value ? Number(event.target.value) : undefined })
              }
            />
          </Field>
          <Field label="Bundesland">
            <Input
              value={filters.state ?? ""}
              onChange={(event) => set({ state: event.target.value || undefined })}
            />
          </Field>
          <Field label="Route Start">
            <Input
              value={filters.routeFrom ?? ""}
              onChange={(event) => set({ routeFrom: event.target.value || undefined })}
            />
          </Field>
          <Field label="Route Ziel">
            <Input
              value={filters.routeTo ?? ""}
              onChange={(event) => set({ routeTo: event.target.value || undefined })}
            />
          </Field>
          <Field label="Korridor km">
            <Input
              inputMode="numeric"
              className="tabular-nums"
              value={filters.corridor ?? ""}
              onChange={(event) =>
                set({ corridor: event.target.value ? Number(event.target.value) : undefined })
              }
            />
          </Field>
          <Field label="Marke">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.make ?? ""}
              onChange={(event) =>
                set({ make: event.target.value || undefined, series: undefined })
              }
            >
              <option value="">Alle</option>
              {makes.map((make) => (
                <option key={make} value={make}>
                  {make}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Baureihe">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.series ?? ""}
              onChange={(event) => set({ series: event.target.value || undefined })}
              disabled={!filters.make}
            >
              <option value="">Alle</option>
              {series.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </details>

      <details className="border-border rounded-lg border p-3">
        <summary className="cursor-pointer font-semibold">C · Maße, Gewicht, Führerschein</summary>
        <div className="mt-3 grid gap-3">
          <Field label="Länge bis">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.maxLength ?? ""}
              onChange={(event) =>
                set({
                  maxLength: event.target.value ? Number(event.target.value) : undefined,
                })
              }
            >
              <option value="">Alle</option>
              <option value="500">≤ 5,0 m</option>
              <option value="599">≤ 5,99 m</option>
              <option value="650">≤ 6,5 m</option>
              <option value="700">≤ 7,0 m</option>
              <option value="750">≤ 7,5 m</option>
            </select>
          </Field>
          <Field label="Breite bis cm">
            <Input
              inputMode="numeric"
              className="tabular-nums"
              value={filters.maxWidth ?? ""}
              onChange={(event) =>
                set({ maxWidth: event.target.value ? Number(event.target.value) : undefined })
              }
            />
          </Field>
          <Field label="Höhe bis cm">
            <Input
              inputMode="numeric"
              className="tabular-nums"
              value={filters.maxHeight ?? ""}
              onChange={(event) =>
                set({ maxHeight: event.target.value ? Number(event.target.value) : undefined })
              }
            />
          </Field>
          <Field label="Innenstehhöhe ab cm">
            <Input
              inputMode="numeric"
              className="tabular-nums"
              value={filters.minInterior ?? ""}
              onChange={(event) =>
                set({ minInterior: event.target.value ? Number(event.target.value) : undefined })
              }
            />
          </Field>
          <Field label="zGG bis kg">
            <Input
              inputMode="numeric"
              className="tabular-nums"
              value={filters.maxGvw ?? ""}
              onChange={(event) =>
                set({ maxGvw: event.target.value ? Number(event.target.value) : undefined })
              }
            />
          </Field>
          <p className="text-muted-foreground text-xs">
            Über 3,5 t gelten Maut, Tempo 100 und Lkw-Überholverbot. Über 7,5 t ist ein
            Fahrtenschreiber Pflicht. Klasse B gilt in Deutschland aktuell bis 3.500 kg.
            Code 96.02 / 4,25 t ist noch nicht umgesetzt.
          </p>
          <Field label="Reale Zuladung ab kg">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.minPayload ?? ""}
              onChange={(event) =>
                set({
                  minPayload: event.target.value ? Number(event.target.value) : undefined,
                })
              }
            >
              <option value="">Alle</option>
              <option value="300">300 kg</option>
              <option value="400">400 kg</option>
              <option value="500">500 kg</option>
              <option value="750">750 kg</option>
              <option value="1000">1.000 kg</option>
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.weighed)}
              onChange={(event) => set({ weighed: event.target.checked })}
            />
            Gewogenes Ist-Gewicht vorhanden
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.uprating)}
              onChange={(event) => set({ uprating: event.target.checked })}
            />
            Auflastung möglich
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.downrating)}
              onChange={(event) => set({ downrating: event.target.checked })}
            />
            Ablastung auf 3,5 t möglich
          </label>
          {!isCaravan ? (
            <Field label="Anhängelast ab kg">
              <Input
                inputMode="numeric"
                className="tabular-nums"
                value={filters.minTow ?? ""}
                onChange={(event) =>
                  set({ minTow: event.target.value ? Number(event.target.value) : undefined })
                }
              />
            </Field>
          ) : (
            <Field label="Stützlast bis kg">
              <Input
                inputMode="numeric"
                className="tabular-nums"
                value={filters.maxNose ?? ""}
                onChange={(event) =>
                  set({ maxNose: event.target.value ? Number(event.target.value) : undefined })
                }
              />
            </Field>
          )}
          <Field label="Führerschein">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.license ?? ""}
              onChange={(event) => set({ license: event.target.value || undefined })}
            >
              <option value="">Alle</option>
              {isCaravan ? (
                <>
                  <option value="B">B</option>
                  <option value="B96">B96</option>
                  <option value="BE">BE</option>
                </>
              ) : (
                <>
                  <option value="B">B</option>
                  <option value="B9602">B 96.02 (in DE noch nicht gültig)</option>
                  <option value="C1">C1</option>
                  <option value="C">C</option>
                  <option value="3">Kl. 3</option>
                </>
              )}
            </select>
          </Field>
        </div>
      </details>

      <details className="border-border rounded-lg border p-3">
        <summary className="cursor-pointer font-semibold">D · Grundriss, Schlafen, Bad</summary>
        <div className="mt-3 grid gap-3">
          <Field label="Gurtplätze ab">
            <Input
              inputMode="numeric"
              className="tabular-nums"
              value={filters.minBelts ?? ""}
              onChange={(event) =>
                set({ minBelts: event.target.value ? Number(event.target.value) : undefined })
              }
            />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.isofix)}
              onChange={(event) => set({ isofix: event.target.checked })}
            />
            Isofix
          </label>
          <Field label="Schlafplätze ab">
            <Input
              inputMode="numeric"
              className="tabular-nums"
              value={filters.sleeps ?? ""}
              onChange={(event) =>
                set({ sleeps: event.target.value ? Number(event.target.value) : undefined })
              }
            />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.noConversion)}
              onChange={(event) => set({ noConversion: event.target.checked })}
            />
            Keine Umbau-Sitzgruppe nötig
          </label>
          <Field label="Bettform">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.beds ?? ""}
              onChange={(event) => set({ beds: event.target.value || undefined })}
            >
              <option value="">Alle</option>
              <option value="einzelbett">Einzelbett</option>
              <option value="hubbett">Hubbett</option>
              <option value="franz">Französisch</option>
              <option value="querbett">Querbett</option>
              <option value="stockbett">Stockbett</option>
              <option value="franz">Französisches Bett</option>
            </select>
          </Field>
          <Field label="Mindest-Bettlänge cm">
            <Input
              inputMode="numeric"
              className="tabular-nums"
              value={filters.minBedLength ?? ""}
              onChange={(event) =>
                set({ minBedLength: event.target.value ? Number(event.target.value) : undefined })
              }
            />
          </Field>
          <Field label="Kühlschrank">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.fridge ?? ""}
              onChange={(event) => set({ fridge: event.target.value || undefined })}
            >
              <option value="">Alle</option>
              <option value="compressor">Kompressor</option>
              <option value="absorption">Absorber</option>
            </select>
          </Field>
          <Field label="Kühlschrank ab Liter">
            <Input
              inputMode="numeric"
              className="tabular-nums"
              value={filters.minFridge ?? ""}
              onChange={(event) =>
                set({ minFridge: event.target.value ? Number(event.target.value) : undefined })
              }
            />
          </Field>
          <Field label="Bad">
            <Input
              value={filters.bath ?? ""}
              onChange={(event) => set({ bath: event.target.value || undefined })}
            />
          </Field>
          <Field label="WC">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.wc ?? ""}
              onChange={(event) => set({ wc: event.target.value || undefined })}
            >
              <option value="">Alle</option>
              <option value="cassette">Kassette</option>
              <option value="ttt">TTT</option>
              <option value="festtank">Festtank</option>
              <option value="sog">SOG</option>
            </select>
          </Field>
        </div>
      </details>

      {!isCaravan ? (
        <details className="border-border rounded-lg border p-3">
          <summary className="cursor-pointer font-semibold">E · Wohnmobil-Technik</summary>
          <div className="mt-3 grid gap-3">
            <Field label="Basisfahrzeug">
              <Input
                value={filters.chassis ?? ""}
                onChange={(event) => set({ chassis: event.target.value || undefined })}
              />
            </Field>
            <Field label="Antrieb">
              <select
                className="border-input h-11 w-full rounded-lg border px-3"
                value={filters.drivetrain ?? ""}
                onChange={(event) => set({ drivetrain: event.target.value || undefined })}
              >
                <option value="">Alle</option>
                <option value="fwd">Front</option>
                <option value="rwd">Heck</option>
                <option value="awd">Allrad</option>
              </select>
            </Field>
            <Field label="Kraftstoff">
              <select
                className="border-input h-11 w-full rounded-lg border px-3"
                value={filters.fuel ?? ""}
                onChange={(event) => set({ fuel: event.target.value || undefined })}
              >
                <option value="">Alle</option>
                <option value="diesel">Diesel</option>
                <option value="petrol">Benzin</option>
                <option value="electric">Elektro</option>
              </select>
            </Field>
            <Field label="Getriebe">
              <select
                className="border-input h-11 w-full rounded-lg border px-3"
                value={filters.transmission ?? ""}
                onChange={(event) =>
                  set({ transmission: event.target.value || undefined })
                }
              >
                <option value="">Alle</option>
                <option value="manual">Schaltung</option>
                <option value="automatic">Automatik</option>
              </select>
            </Field>
            <Field label="Abgasnorm">
              <Input
                value={filters.emission ?? ""}
                onChange={(event) => set({ emission: event.target.value || undefined })}
                placeholder="euro_6d"
              />
            </Field>
            <Field label="Umweltplakette">
              <select
                className="border-input h-11 w-full rounded-lg border px-3"
                value={filters.badge ?? ""}
                onChange={(event) => set({ badge: event.target.value || undefined })}
              >
                <option value="">Alle</option>
                <option value="green">Grün</option>
              </select>
            </Field>
            <Field label="Leistung ab PS">
              <Input
                inputMode="numeric"
                className="tabular-nums"
                value={filters.minPs ?? ""}
                onChange={(event) =>
                  set({ minPs: event.target.value ? Number(event.target.value) : undefined })
                }
              />
            </Field>
            <Field label="Hubraum ab ccm">
              <Input
                inputMode="numeric"
                className="tabular-nums"
                value={filters.minCcm ?? ""}
                onChange={(event) =>
                  set({ minCcm: event.target.value ? Number(event.target.value) : undefined })
                }
              />
            </Field>
            <Field label="Steuertrieb">
              <select
                className="border-input h-11 w-full rounded-lg border px-3"
                value={filters.timing ?? ""}
                onChange={(event) => set({ timing: event.target.value || undefined })}
              >
                <option value="">Alle</option>
                <option value="chain">Steuerkette</option>
                <option value="belt">Zahnriemen</option>
              </select>
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={filters.features.includes("luftfederung")}
                onChange={() => set({ features: toggleFeature(filters, "luftfederung") })}
              />
              Luftfederung
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={filters.features.includes("gsr2_notbrems")}
                onChange={() => set({ features: toggleFeature(filters, "gsr2_notbrems") })}
              />
              GSR II Notbremsassistent
            </label>
            <Field label="Leistung ab kW">
              <Input
                inputMode="numeric"
                className="tabular-nums"
                value={filters.minKw ?? ""}
                onChange={(event) =>
                  set({ minKw: event.target.value ? Number(event.target.value) : undefined })
                }
              />
            </Field>
            <p className="text-muted-foreground text-xs">
              GSR-II-Assistenzsysteme werden ab 07/2026 erfasst.
            </p>
          </div>
        </details>
      ) : null}

      {isCaravan || filters.category === "faltcaravan" ? (
        <details className="border-border rounded-lg border p-3">
          <summary className="cursor-pointer font-semibold">F · Wohnwagen</summary>
          <div className="mt-3 grid gap-3">
            <Field label="Achsen">
              <select
                className="border-input h-11 w-full rounded-lg border px-3"
                value={filters.axles ?? ""}
                onChange={(event) =>
                  set({ axles: event.target.value ? Number(event.target.value) : undefined })
                }
              >
                <option value="">Alle</option>
                <option value="1">Einachser</option>
                <option value="2">Tandem</option>
              </select>
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(filters.tempo100)}
                onChange={(event) => set({ tempo100: event.target.checked })}
              />
              100-km/h-Zulassung
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(filters.mover)}
                onChange={(event) => set({ mover: event.target.checked })}
              />
              Mover
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(filters.aks)}
                onChange={(event) => set({ aks: event.target.checked })}
              />
              AKS
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(filters.atc)}
                onChange={(event) => set({ atc: event.target.checked })}
              />
              ATC
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(filters.grpRoof)}
                onChange={(event) => set({ grpRoof: event.target.checked })}
              />
              GFK-Dach
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(filters.grpWalls)}
                onChange={(event) => set({ grpWalls: event.target.checked })}
              />
              GFK-Seitenwände
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(filters.awning)}
                onChange={(event) => set({ awning: event.target.checked })}
              />
              Inklusive Vorzelt oder Sackmarkise
            </label>
            <Field label="Aufbaulänge ab cm">
              <Input
                inputMode="numeric"
                className="tabular-nums"
                value={filters.minBodyLength ?? ""}
                onChange={(event) =>
                  set({
                    minBodyLength: event.target.value ? Number(event.target.value) : undefined,
                  })
                }
              />
            </Field>
            <Field label="Gesamtlänge bis cm">
              <Input
                inputMode="numeric"
                className="tabular-nums"
                value={filters.maxTotalLength ?? ""}
                onChange={(event) =>
                  set({
                    maxTotalLength: event.target.value ? Number(event.target.value) : undefined,
                  })
                }
              />
            </Field>
            <Field label="Umlaufmaß ab cm">
              <Input
                inputMode="numeric"
                className="tabular-nums"
                value={filters.minAwning ?? ""}
                onChange={(event) =>
                  set({
                    minAwning: event.target.value ? Number(event.target.value) : undefined,
                  })
                }
              />
            </Field>
          </div>
        </details>
      ) : null}

      <details className="border-border rounded-lg border p-3">
        <summary className="cursor-pointer font-semibold">G · Autarkie und Winter</summary>
        <div className="mt-3 grid gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.g607)}
              onChange={(event) => set({ g607: event.target.checked })}
            />
            G 607 gültig
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.dampTest)}
              onChange={(event) => set({ dampTest: event.target.checked })}
            />
            Dichtigkeitsprüfung gültig
          </label>
          <Field label="Solar">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.solarMin ?? ""}
              onChange={(event) =>
                set({ solarMin: event.target.value ? Number(event.target.value) : undefined })
              }
            >
              <option value="">Alle</option>
              <option value="100">ab 100 Wp</option>
              <option value="200">ab 200 Wp</option>
              <option value="400">ab 400 Wp</option>
              <option value="800">ab 800 Wp</option>
            </select>
          </Field>
          <Field label="Bordbatterie">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.batteryMin ?? ""}
              onChange={(event) =>
                set({ batteryMin: event.target.value ? Number(event.target.value) : undefined })
              }
            >
              <option value="">Alle</option>
              <option value="100">ab 100 Ah</option>
              <option value="200">ab 200 Ah</option>
              <option value="300">ab 300 Ah</option>
              <option value="600">ab 600 Ah</option>
            </select>
          </Field>
          <p className="text-muted-foreground text-xs">
            Solar- und Batteriestufen greifen auf die hinterlegte Ausstattung Solar bzw. LiFePO4.
          </p>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.inverter)}
              onChange={(event) => set({ inverter: event.target.checked })}
            />
            Wechselrichter
          </label>
          <Field label="Heizung">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.heating ?? ""}
              onChange={(event) => set({ heating: event.target.value || undefined })}
            >
              <option value="">Alle</option>
              <option value="gas">Truma Gas</option>
              <option value="diesel">Diesel</option>
              <option value="alde">Alde</option>
              <option value="klima">Klima</option>
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.winter)}
              onChange={(event) => set({ winter: event.target.checked })}
            />
            Winterfest / Doppelboden
          </label>
        </div>
      </details>

      <details className="border-border rounded-lg border p-3">
        <summary className="cursor-pointer font-semibold">H · Anbieter und Ausstattung</summary>
        <div className="mt-3 grid gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.dealerTrust)}
              onChange={(event) => set({ dealerTrust: event.target.checked })}
            />
            Nur KYBC-geprüfte Händler
          </label>
          <Field label="Bewertung ab">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.minRating ?? ""}
              onChange={(event) =>
                set({
                  minRating: event.target.value ? Number(event.target.value) : undefined,
                })
              }
            >
              <option value="">Alle</option>
              <option value="4">4,0</option>
              <option value="4.5">4,5</option>
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.dealerContract)}
              onChange={(event) => set({ dealerContract: event.target.checked })}
            />
            Vertragshändler
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.warranty)}
              onChange={(event) => set({ warranty: event.target.checked })}
            />
            Mit Garantie
          </label>
          {[
            ["markise", "Markise"],
            ["fahrradtraeger", "Fahrradträger"],
            ["heckgarage", "Heckgarage"],
            ["sat", "SAT"],
            ["tv", "TV"],
          ].map(([code, label]) => (
            <label key={code} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={filters.features.includes(code)}
                onChange={() => set({ features: toggleFeature(filters, code) })}
              />
              {label}
            </label>
          ))}
          <Field label="Werkstattleistung">
            <select
              className="border-input h-11 w-full rounded-lg border px-3"
              value={filters.service ?? ""}
              onChange={(event) => set({ service: event.target.value || undefined })}
            >
              <option value="">Alle</option>
              <option value="werkstatt">Werkstatt</option>
              <option value="g607">G-607-Prüfung</option>
            </select>
          </Field>
          {rentalEnabled ? (
            <div className="grid gap-3">
              <Field label="Miete von">
                <Input
                  type="date"
                  value={filters.rentFrom ?? ""}
                  onChange={(event) => set({ rentFrom: event.target.value || undefined })}
                />
              </Field>
              <Field label="Miete bis">
                <Input
                  type="date"
                  value={filters.rentTo ?? ""}
                  onChange={(event) => set({ rentTo: event.target.value || undefined })}
                />
              </Field>
            </div>
          ) : null}
        </div>
      </details>

      <fieldset className="space-y-2">
        <legend className="font-semibold">Ausschluss</legend>
        {[
          ["ohne_hubbett", "ohne Hubbett"],
          ["kein_mietruecklaeufer", "kein Mietrückläufer"],
          ["keine_querbetten", "keine Querbetten"],
        ].map(([value, label]) => {
          const active = filters.exclude.includes(value);
          return (
            <button
              key={value}
              type="button"
              className={`rounded-full border px-3 py-1 text-sm ${active ? "bg-primary text-primary-foreground" : ""}`}
              aria-pressed={active}
              onClick={() =>
                set({
                  exclude: active
                    ? filters.exclude.filter((item) => item !== value)
                    : [...filters.exclude, value],
                })
              }
            >
              {label}
            </button>
          );
        })}
      </fieldset>

      <Button type="submit" variant="cta" className="w-full tabular-nums" data-numeric>
        {total} Treffer anzeigen
      </Button>
      <Label className="sr-only">Filter anwenden</Label>
    </form>
  );
}
