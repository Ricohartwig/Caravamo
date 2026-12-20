"use client";

import { useMemo, useState } from "react";
import { calculatePayload } from "@/lib/vdp/payload";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function PayloadCalculator() {
  const [category, setCategory] = useState<"motorhome" | "caravan">("motorhome");
  const [gvw, setGvw] = useState(3500);
  const [mass, setMass] = useState(2900);
  const [weighed, setWeighed] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [waterMode, setWaterMode] = useState<"drive" | "full">("drive");
  const [waterFull, setWaterFull] = useState(100);
  const [luggage, setLuggage] = useState(40);
  const [accessories, setAccessories] = useState(20);
  const [bikes, setBikes] = useState(0);

  const result = useMemo(
    () =>
      calculatePayload({
        gvwKg: gvw,
        weighedActualKg: weighed ? Number(weighed) : null,
        massInRunningOrderKg: mass,
        adults,
        children,
        waterMode,
        waterFullLiters: waterFull,
        bikes,
        awningOrSolarKg: accessories,
        luggageKg: luggage,
      }),
    [gvw, mass, weighed, adults, children, waterMode, waterFull, bikes, accessories, luggage],
  );

  return (
    <form className="grid gap-4" onSubmit={(event) => event.preventDefault()}>
      <fieldset className="grid gap-2">
        <legend className="font-medium">Fahrzeugtyp</legend>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="category"
            checked={category === "motorhome"}
            onChange={() => setCategory("motorhome")}
          />
          Wohnmobil
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="category"
            checked={category === "caravan"}
            onChange={() => setCategory("caravan")}
          />
          Wohnwagen
        </label>
      </fieldset>
      <p className="text-muted-foreground text-sm">
        {category === "caravan"
          ? "Beim Wohnwagen zählen Masse, Wasser, Personen, Gepäck und Zubehör. Motor- und Kilometerwerte gibt es hier nicht."
          : "Beim Wohnmobil zählen zulässige Gesamtmasse, Personen, Wasser, Gepäck und Zubehör."}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Zulässige Gesamtmasse kg" value={gvw} onChange={setGvw} />
        <Field label="Masse in fahrbereitem Zustand kg" value={mass} onChange={setMass} />
        <div>
          <Label htmlFor="weighed">Gewogenes Ist-Gewicht kg</Label>
          <Input
            id="weighed"
            inputMode="numeric"
            className="mt-1 tabular-nums"
            value={weighed}
            onChange={(event) => setWeighed(event.target.value)}
          />
        </div>
        <Field label="Erwachsene" value={adults} onChange={setAdults} />
        <Field label="Kinder" value={children} onChange={setChildren} />
        <Field label="Gepäck kg" value={luggage} onChange={setLuggage} />
        <Field label="Zubehör kg" value={accessories} onChange={setAccessories} />
        <Field label="Fahrräder" value={bikes} onChange={setBikes} />
        <Field label="Frischwasser voll Liter" value={waterFull} onChange={setWaterFull} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={waterMode === "full"}
          onChange={(event) => setWaterMode(event.target.checked ? "full" : "drive")}
        />
        Mit vollem Frischwassertank rechnen
      </label>
      <output className="border-border bg-card rounded-xl border p-4" aria-live="polite">
        <p className="tabular-nums" data-numeric>
          Zuladung: {result.loadKg} kg
        </p>
        <p className="tabular-nums" data-numeric>
          Rest: {result.remainingKg == null ? "unbekannt" : `${result.remainingKg} kg`}
        </p>
        <p>{result.overloaded ? "Überladen." : "Innerhalb der zulässigen Masse."}</p>
      </output>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  const id = label.replace(/\s+/g, "-").toLowerCase();
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        inputMode="numeric"
        className="mt-1 tabular-nums"
        value={value}
        onChange={(event) => onChange(Number(event.target.value) || 0)}
      />
    </div>
  );
}
