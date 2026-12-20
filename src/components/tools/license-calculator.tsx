"use client";

import { useMemo, useState } from "react";
import {
  matchCaravanToTowVehicle,
  motorhomeLicenseLights,
} from "@/lib/vdp/license";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const LIGHT = { green: "geeignet", yellow: "prüfen", red: "nicht ausreichend" } as const;

export function LicenseCalculator() {
  const [mode, setMode] = useState<"motorhome" | "caravan">("motorhome");
  const [gvw, setGvw] = useState(3500);
  const [caravanGvw, setCaravanGvw] = useState(1500);
  const [towMass, setTowMass] = useState(1800);
  const [towCapacity, setTowCapacity] = useState(1600);
  const [nose, setNose] = useState(75);
  const [train, setTrain] = useState(3500);

  const lights = useMemo(() => {
    if (mode === "motorhome") return motorhomeLicenseLights(gvw);
    return matchCaravanToTowVehicle({
      caravanGvwKg: caravanGvw,
      noseWeightKg: nose,
      tow: {
        towCapacityBrakedKg: towCapacity,
        noseWeightKg: nose,
        maxWeightKg: towMass,
        curbWeightKg: towMass,
        grossTrainWeightKg: train,
      },
    }).license;
  }, [mode, gvw, caravanGvw, towMass, towCapacity, nose, train]);

  return (
    <div className="grid gap-4">
      <fieldset className="grid gap-2">
        <legend className="font-medium">Prüfung</legend>
        <label className="flex items-center gap-2">
          <input type="radio" checked={mode === "motorhome"} onChange={() => setMode("motorhome")} />
          Wohnmobil B, C1, C und Klasse 3
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" checked={mode === "caravan"} onChange={() => setMode("caravan")} />
          Wohnwagen-Gespann B, B96 und BE
        </label>
      </fieldset>
      <p className="text-sm">
        Die Richtlinie (EU) 2025/2205 zu 4,25 t und Code 96.02 ist in Deutschland noch nicht
        umgesetzt. Klasse B gilt derzeit bis 3.500 kg. Der Status B 96.02 ist deshalb nur ein Hinweis.
      </p>
      {mode === "motorhome" ? (
        <NumberField label="Zulässige Gesamtmasse kg" value={gvw} onChange={setGvw} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <NumberField label="Wohnwagen zGG kg" value={caravanGvw} onChange={setCaravanGvw} />
          <NumberField label="Zugfahrzeug Masse kg" value={towMass} onChange={setTowMass} />
          <NumberField label="Anhängelast gebremst kg" value={towCapacity} onChange={setTowCapacity} />
          <NumberField label="Stützlast kg" value={nose} onChange={setNose} />
          <NumberField label="Zuggesamtmasse kg" value={train} onChange={setTrain} />
        </div>
      )}
      <ul className="space-y-2">
        {lights
          .filter((item) =>
            mode === "motorhome"
              ? ["B", "B96", "C1", "C", "3"].includes(item.license)
              : ["B", "B96", "BE"].includes(item.license),
          )
          .map((item) => (
            <li key={item.license} className="border-border rounded-lg border px-3 py-2 text-sm">
              <strong>{item.license === "B96" && mode === "motorhome" ? "B 96.02" : item.license}</strong>
              {": "}
              {LIGHT[item.light]}. {item.reason}
            </li>
          ))}
      </ul>
    </div>
  );
}

function NumberField({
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
