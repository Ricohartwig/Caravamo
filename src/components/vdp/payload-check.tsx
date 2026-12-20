"use client";

import { useEffect, useMemo, useState } from "react";
import { calculatePayload } from "@/lib/vdp/payload";
import {
  matchCaravanToTowVehicle,
  motorhomeLicenseLights,
  type Light,
} from "@/lib/vdp/license";

const LIGHT: Record<Light, string> = {
  green: "geeignet",
  yellow: "prüfen",
  red: "nicht ausreichend",
};

export function PayloadCheck({
  category,
  gvwKg,
  weighedActualKg,
  massKg,
  noseWeightKg,
}: {
  category: string | null;
  gvwKg: number | null;
  weighedActualKg: number | null;
  massKg: number | null;
  noseWeightKg: number | null;
}) {
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [waterMode, setWaterMode] = useState<"drive" | "full">("drive");
  const [bikes, setBikes] = useState(0);
  const [extra, setExtra] = useState(0);
  const [luggage, setLuggage] = useState(40);
  const [towCapacity, setTowCapacity] = useState(2000);
  const [towNose, setTowNose] = useState(90);
  const [towMass, setTowMass] = useState(2200);
  const [towCurb, setTowCurb] = useState(2200);
  const [towTrain, setTowTrain] = useState(4200);
  const [garageName, setGarageName] = useState<string | null>(null);

  const [licenseClasses, setLicenseClasses] = useState<string[]>([]);

  useEffect(() => {
    if (!document.cookie.includes("-auth-token")) return;
    void fetch("/api/garage")
      .then((response) => response.json())
      .then((payload: {
        garage: {
          name: string;
          tow_capacity_braked_kg: number | null;
          nose_weight_kg: number | null;
          max_weight_kg: number | null;
          curb_weight_kg: number | null;
          gross_train_weight_kg: number | null;
        } | null;
        profile: {
          license_classes: string[];
          household_adults: number | null;
          household_kids: number | null;
          target_luggage_kg: number | null;
        } | null;
      }) => {
        if (payload.profile?.household_adults != null) setAdults(payload.profile.household_adults);
        if (payload.profile?.household_kids != null) setChildren(payload.profile.household_kids);
        if (payload.profile?.target_luggage_kg != null) setLuggage(payload.profile.target_luggage_kg);
        if (payload.profile?.license_classes) setLicenseClasses(payload.profile.license_classes);
        if (category !== "caravan" || !payload.garage) return;
        setGarageName(payload.garage.name);
        if (payload.garage.tow_capacity_braked_kg != null) {
          setTowCapacity(payload.garage.tow_capacity_braked_kg);
        }
        if (payload.garage.nose_weight_kg != null) setTowNose(payload.garage.nose_weight_kg);
        if (payload.garage.max_weight_kg != null) setTowMass(payload.garage.max_weight_kg);
        if (payload.garage.curb_weight_kg != null) setTowCurb(payload.garage.curb_weight_kg);
        if (payload.garage.gross_train_weight_kg != null) {
          setTowTrain(payload.garage.gross_train_weight_kg);
        }
      })
      .catch(() => undefined);
  }, [category]);
  const result = useMemo(
    () =>
      calculatePayload({
        gvwKg,
        weighedActualKg,
        massInRunningOrderKg: massKg,
        adults,
        children,
        waterMode,
        waterFullLiters: 100,
        bikes,
        awningOrSolarKg: extra,
        luggageKg: luggage,
      }),
    [gvwKg, weighedActualKg, massKg, adults, children, waterMode, bikes, extra, luggage],
  );
  const caravanMatch =
    category === "caravan"
      ? matchCaravanToTowVehicle({
          caravanGvwKg: gvwKg,
          noseWeightKg,
          tow: {
            towCapacityBrakedKg: towCapacity,
            noseWeightKg: towNose,
            maxWeightKg: towMass,
            curbWeightKg: towCurb,
            grossTrainWeightKg: towTrain,
          },
        })
      : null;
  const lights = caravanMatch?.license ?? motorhomeLicenseLights(gvwKg);

  return (
    <section className="border-border space-y-3 rounded-xl border p-4">
      <h2 className="text-xl font-semibold">
        {category === "caravan" ? "Zuladung des Wohnwagens und Gespannprüfung" : "Zuladung und Führerschein"}
      </h2>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="text-sm">Erwachsene<input className="border-input mt-1 h-11 w-full rounded-lg border px-3 tabular-nums" type="number" value={adults} onChange={(event) => setAdults(Number(event.target.value))} /></label>
        <label className="text-sm">Kinder<input className="border-input mt-1 h-11 w-full rounded-lg border px-3 tabular-nums" type="number" value={children} onChange={(event) => setChildren(Number(event.target.value))} /></label>
        <label className="text-sm">Wasser
          <select className="border-input mt-1 h-11 w-full rounded-lg border px-3" value={waterMode} onChange={(event) => setWaterMode(event.target.value as "drive" | "full")}>
            <option value="drive">Fahrzustand</option>
            <option value="full">voll</option>
          </select>
        </label>
        <label className="text-sm">Fahrräder<input className="border-input mt-1 h-11 w-full rounded-lg border px-3 tabular-nums" type="number" value={bikes} onChange={(event) => setBikes(Number(event.target.value))} /></label>
        <label className="text-sm">Markise/Solar kg<input className="border-input mt-1 h-11 w-full rounded-lg border px-3 tabular-nums" type="number" value={extra} onChange={(event) => setExtra(Number(event.target.value))} /></label>
        <label className="text-sm">Gepäck kg<input className="border-input mt-1 h-11 w-full rounded-lg border px-3 tabular-nums" type="number" value={luggage} onChange={(event) => setLuggage(Number(event.target.value))} /></label>
      </div>
      <p className="tabular-nums" data-numeric>
        Restzuladung {result.remainingKg ?? "–"} kg
        {result.baseSource === "weighed" ? " · gewogenes Ist-Gewicht" : " · Masse in fahrbereitem Zustand"}
      </p>
      {result.overloaded ? (
        <p className="text-sm font-medium">Warnung: Die Beladung überschreitet die zulässige Gesamtmasse.</p>
      ) : null}
      {category === "caravan" ? (
        <div className="grid gap-2 sm:grid-cols-3">
          <label className="text-sm">Anhängelast gebremst, Feld O.1<input className="border-input mt-1 h-11 w-full rounded-lg border px-3" type="number" value={towCapacity} onChange={(event) => setTowCapacity(Number(event.target.value))} /></label>
          <label className="text-sm">Stützlast Zugfahrzeug<input className="border-input mt-1 h-11 w-full rounded-lg border px-3" type="number" value={towNose} onChange={(event) => setTowNose(Number(event.target.value))} /></label>
          <label className="text-sm">zGG Zugfahrzeug<input className="border-input mt-1 h-11 w-full rounded-lg border px-3" type="number" value={towMass} onChange={(event) => setTowMass(Number(event.target.value))} /></label>
          <p className="text-sm sm:col-span-3">
            {garageName
              ? `Abgleich mit gespeichertem Zugfahrzeug ${garageName}.`
              : "Ohne Anmeldung trägst du das Zugfahrzeug selbst ein. Eine gespeicherte Garage wird nur bei bestehender Sitzung geladen."}{" "}
            Anhängelast {caravanMatch?.towOk ? "passt" : "reicht nicht"}, Stützlast {caravanMatch?.noseOk ? "passt" : "reicht nicht"}, Zuggewicht {caravanMatch?.trainOk ? "passt" : "reicht nicht"}.
          </p>
        </div>
      ) : null}
      {licenseClasses.length > 0 ? (
        <p className="text-sm">Gespeicherte Führerscheinklassen: {licenseClasses.join(", ")}.</p>
      ) : null}
      <ul className="grid gap-2 sm:grid-cols-2">
        {lights.map((item) => (
          <li key={item.license} className="text-sm">
            <strong>{item.license}</strong>: {LIGHT[item.light]} — {item.reason}
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground text-sm">
        EU-Richtlinie (EU) 2025/2205 zu Klasse B bis 4,25 t und Code 96.02 ist in Deutschland noch nicht umgesetzt. Die Umsetzungsfrist endet am 26.11.2028, die Anwendung spätestens am 26.11.2029. Für alternative Antriebe kann eine Sonderregel gelten, für Verbrenner ist voraussichtlich eine Schulung nötig, grob 300–500 €. Über 3,5 t gelten Lkw-Überholverbot, Tempo 100 auf der Autobahn und höhere Maut.
      </p>
    </section>
  );
}
