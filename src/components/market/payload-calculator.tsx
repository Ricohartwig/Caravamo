"use client";
import { useState } from "react";
import { Field, Input } from "@/components/ui/form";
import { num } from "@/lib/format";
import { calcPayload } from "@/lib/payload";
import { cn } from "@/lib/utils";

const FIELDS = [
  { key: "gvw", label: "Zulässiges Gesamtgewicht in kg", hint: "Fahrzeugschein F.1", start: 3500 },
  { key: "mass", label: "Masse in fahrbereitem Zustand in kg", hint: "Fahrzeugschein G", start: 2950 },
  { key: "adults", label: "Erwachsene mit Fahrer", start: 2 }, { key: "children", label: "Kinder", start: 0 },
  { key: "water", label: "Frischwasser in Litern", hint: "Nur, was nicht schon in G steckt", start: 40 }, { key: "luggage", label: "Gepäck, Vorräte, Möbel in kg", start: 150 },
  { key: "bikes", label: "Fahrräder mit Träger in kg", hint: "Zwei E-Bikes wiegen schnell 50 kg", start: 0 }, { key: "extras", label: "Nachgerüstete Extras in kg", hint: "Markise, Solar, Batterie", start: 40 },
] as const;
type Key = (typeof FIELDS)[number]["key"];

export function PayloadCalculator() {
  const [values, setValues] = useState(() => Object.fromEntries(FIELDS.map((f) => [f.key, String(f.start)])) as Record<Key, string>);
  const n = Object.fromEntries(FIELDS.map((f) => [f.key, Math.max(0, Number(values[f.key].replace(/\D/g, "")) || 0)])) as Record<Key, number>;
  const r = calcPayload(n);
  const valid = n.gvw > n.mass && n.mass > 0;
  const over = r.rest < 0, tight = !over && r.worstCaseRest < 0;
  return (
    <div className="not-prose my-6 grid gap-6 rounded-lg border p-5 sm:p-7 md:grid-cols-[1fr_15rem]">
      <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2 sm:gap-y-1.5">
        {FIELDS.map((f) => <Field key={f.key} className="sm:row-span-3 sm:mb-2.5 sm:grid-rows-subgrid sm:content-normal sm:[&>label]:self-end" label={f.label} hint={"hint" in f ? f.hint : undefined}>{(p) => <Input {...p} inputMode="numeric" value={values[f.key]} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))} />}</Field>)}
      </div>
      <div aria-live="polite" className={cn("content-start rounded-md p-5", !valid ? "bg-muted" : over ? "bg-destructive-soft" : tight ? "bg-warning-soft" : "bg-success-soft")}>
        {!valid ? <p>Das zulässige Gesamtgewicht muss höher sein als die Masse in fahrbereitem Zustand.</p> : <>
          <p className="font-medium">{over ? "Überladen um" : "Reserve"}</p>
          <p className="nums font-display text-5xl leading-tight font-semibold">{num(Math.abs(r.rest))} kg</p>
          <p className="mt-3 text-[1rem]">{over ? "So darfst du nicht losfahren. Lass etwas zu Hause oder such ein Fahrzeug mit mehr Zuladung." : tight ? `Vorsicht: Wiegt das Fahrzeug 5 % mehr als angegeben, bist du um ${num(-r.worstCaseRest)} kg überladen. Fahr zur Sicherheit auf die Waage.` : "Auch wenn das Fahrzeug 5 % mehr wiegt als angegeben, bleibst du im Rahmen."}</p>
          <p className="nums mt-3 text-[0.95rem]">Zuladung {num(r.available)} kg, geplant {num(r.load)} kg</p>
        </>}
      </div>
    </div>
  );
}
