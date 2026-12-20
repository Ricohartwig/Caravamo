"use client";

import { useState } from "react";
import { saveDealerVehicle } from "@/app/actions/dealer";
import { Button } from "@/components/ui/button";

export function VehicleWizard({
  locations,
  initial,
}: {
  locations: Array<{ id: string; name: string }>;
  initial?: {
    id?: string;
    category?: string;
    title?: string;
    make?: string | null;
    model?: string | null;
    series?: string | null;
    price_cents?: number | null;
    length_cm?: number | null;
    gvw_kg?: number | null;
    sleeps?: number | null;
    description?: string | null;
    location_id?: string | null;
  };
}) {
  const [category, setCategory] = useState(initial?.category === "caravan" ? "caravan" : "motorhome");
  const [make, setMake] = useState(initial?.make ?? "");
  const [series, setSeries] = useState(initial?.series ?? "");
  return (
    <form action={saveDealerVehicle} className="grid gap-3 sm:grid-cols-2">
      <label className="text-sm sm:col-span-2">Baureihen-Vorlage
        <select
          className="border-input mt-1 h-11 w-full rounded-lg border px-3"
          defaultValue=""
          onChange={(event) => {
            const [nextMake, nextSeries] = event.target.value.split("|");
            if (nextMake) setMake(nextMake);
            if (nextSeries) setSeries(nextSeries);
          }}
        >
          <option value="">Keine Vorlage</option>
          <option value="Pössl|Roadcamp">Pössl Roadcamp</option>
          <option value="Hobby|Excellent">Hobby Excellent</option>
          <option value="Knaus|Deseo">Knaus Deseo · Ausstattungspaket Familie</option>
        </select>
      </label>
      {initial?.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <label className="text-sm">Kategorie
        <select name="category" value={category} onChange={(event) => setCategory(event.target.value)} className="border-input mt-1 h-11 w-full rounded-lg border px-3">
          <option value="motorhome">Wohnmobil</option>
          <option value="caravan">Wohnwagen</option>
        </select>
      </label>
      <label className="text-sm">Filiale
        <select name="location_id" defaultValue={initial?.location_id ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3">
          <option value="">ohne Filiale</option>
          {locations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}
        </select>
      </label>
      <label className="text-sm">Titel<input name="title" defaultValue={initial?.title ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
      <label className="text-sm">Marke<input name="make" value={make} onChange={(event) => setMake(event.target.value)} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
      <label className="text-sm">Baureihe<input name="series" value={series} onChange={(event) => setSeries(event.target.value)} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
      <label className="text-sm">Modell<input name="model" defaultValue={initial?.model ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
      <label className="text-sm">Preis Euro<input name="price" type="number" defaultValue={initial?.price_cents != null ? initial.price_cents / 100 : ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
      <label className="text-sm">Länge cm<input name="length_cm" type="number" defaultValue={initial?.length_cm ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
      <label className="text-sm">zGG kg<input name="gvw_kg" type="number" defaultValue={initial?.gvw_kg ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
      <label className="text-sm">Schlafplätze<input name="sleeps" type="number" defaultValue={initial?.sleeps ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
      {category === "motorhome" ? (
        <>
          <label className="text-sm">Aufbau<input name="body_type" className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
          <label className="text-sm">Leistung kW<input name="power_kw" type="number" className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
          <label className="text-sm">Kraftstoff<input name="fuel" className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
          <label className="text-sm">Getriebe<input name="transmission" className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
          <label className="text-sm">Kilometer<input name="mileage_km" type="number" className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        </>
      ) : (
        <>
          <label className="text-sm">Wohnwagen-Typ<input name="caravan_type" defaultValue="wohnwagen" className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
          <label className="text-sm">Stützlast kg<input name="nose_weight_kg" type="number" className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        </>
      )}
      <label className="text-sm sm:col-span-2">Beschreibung<textarea name="description" defaultValue={initial?.description ?? ""} className="border-input mt-1 min-h-24 w-full rounded-lg border px-3 py-2" /></label>
      <p className="text-muted-foreground text-sm sm:col-span-2">Vorlage: Baureihe und Ausstattungspaket können nach dem Speichern über den Klon und die Ausstattung ergänzt werden. Wohnwagen erhalten keine Motorfelder.</p>
      <Button type="submit" variant="cta" className="h-11">Entwurf speichern</Button>
    </form>
  );
}
