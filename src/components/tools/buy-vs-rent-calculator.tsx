"use client";

import { useMemo, useState } from "react";
import { compareBuyVsRent } from "@/lib/tools/buy-vs-rent";
import { formatEuroFromCents } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function BuyVsRentCalculator() {
  const [purchase, setPurchase] = useState(55000);
  const [years, setYears] = useState(5);
  const [residual, setResidual] = useState(55);
  const [tax, setTax] = useState(200);
  const [insurance, setInsurance] = useState(700);
  const [parking, setParking] = useState(480);
  const [maintenance, setMaintenance] = useState(600);
  const [days, setDays] = useState(28);
  const [dayPrice, setDayPrice] = useState(120);

  const result = useMemo(
    () =>
      compareBuyVsRent({
        purchaseCents: purchase * 100,
        years,
        residualPercent: residual,
        taxPerYearCents: tax * 100,
        insurancePerYearCents: insurance * 100,
        parkingPerYearCents: parking * 100,
        maintenancePerYearCents: maintenance * 100,
        rentalDaysPerYear: days,
        rentalPricePerDayCents: dayPrice * 100,
      }),
    [purchase, years, residual, tax, insurance, parking, maintenance, days, dayPrice],
  );

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Num label="Kaufpreis €" value={purchase} onChange={setPurchase} />
        <Num label="Nutzungsjahre" value={years} onChange={setYears} />
        <Num label="Restwert %" value={residual} onChange={setResidual} />
        <Num label="Steuer pro Jahr €" value={tax} onChange={setTax} />
        <Num label="Versicherung pro Jahr €" value={insurance} onChange={setInsurance} />
        <Num label="Stellplatz pro Jahr €" value={parking} onChange={setParking} />
        <Num label="Wartung pro Jahr €" value={maintenance} onChange={setMaintenance} />
        <Num label="Miettage pro Jahr" value={days} onChange={setDays} />
        <Num label="Mietpreis pro Tag €" value={dayPrice} onChange={setDayPrice} />
      </div>
      <p className="text-sm">Orientierung, keine Steuer- oder Rechtsberatung.</p>
      <output className="border-border bg-card grid gap-2 rounded-xl border p-4" aria-live="polite">
        <p className="tabular-nums">Kauf gesamt: {formatEuroFromCents(result.buyTotalCents)}</p>
        <p className="tabular-nums">Miete gesamt: {formatEuroFromCents(result.rentTotalCents)}</p>
        <p>
          {result.cheaper === "gleich"
            ? "Beide Wege liegen gleichauf."
            : result.cheaper === "kauf"
              ? "In diesem Beispiel ist der Kauf günstiger."
              : "In diesem Beispiel ist die Miete günstiger."}
        </p>
      </output>
    </div>
  );
}

function Num({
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
        inputMode="decimal"
        className="mt-1 tabular-nums"
        value={value}
        onChange={(event) => onChange(Number(event.target.value) || 0)}
      />
    </div>
  );
}
