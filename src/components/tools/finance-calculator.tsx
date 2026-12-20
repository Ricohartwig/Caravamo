"use client";

import { useMemo, useState } from "react";
import { buildAmortizationSchedule } from "@/lib/vdp/finance";
import { formatEuroFromCents } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function FinanceCalculator() {
  const [price, setPrice] = useState(45000);
  const [down, setDown] = useState(5000);
  const [months, setMonths] = useState(60);
  const [balloon, setBalloon] = useState(8000);
  const [rate, setRate] = useState(5.9);

  const result = useMemo(
    () =>
      buildAmortizationSchedule({
        priceCents: Math.round(price * 100),
        downPaymentCents: Math.round(down * 100),
        months,
        balloonCents: Math.round(balloon * 100),
        annualRate: rate / 100,
      }),
    [price, down, months, balloon, rate],
  );

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <EuroField label="Kaufpreis €" value={price} onChange={setPrice} />
        <EuroField label="Anzahlung €" value={down} onChange={setDown} />
        <EuroField label="Laufzeit Monate" value={months} onChange={setMonths} />
        <EuroField label="Schlussrate €" value={balloon} onChange={setBalloon} />
        <EuroField label="Sollzins %" value={rate} onChange={setRate} />
      </div>
      <p className="text-sm">Unverbindliche Beispielrechnung. Keine Finanzierungszusage und keine Steuerberatung.</p>
      <output className="border-border bg-card rounded-xl border p-4" aria-live="polite">
        <p className="tabular-nums" data-numeric>
          Monatsrate: {result.monthlyCents == null ? "–" : formatEuroFromCents(result.monthlyCents)}
        </p>
        <p className="tabular-nums" data-numeric>
          Gesamtkosten: {result.totalCents == null ? "–" : formatEuroFromCents(result.totalCents)}
        </p>
      </output>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="mb-2 text-left font-medium">Tilgungsplan</caption>
          <thead>
            <tr>
              <th scope="col">Monat</th>
              <th scope="col">Rate</th>
              <th scope="col">Zins</th>
              <th scope="col">Tilgung</th>
              <th scope="col">Rest</th>
            </tr>
          </thead>
          <tbody>
            {result.rows.slice(0, 24).map((row) => (
              <tr key={row.month}>
                <td className="tabular-nums">{row.month}</td>
                <td className="tabular-nums">{formatEuroFromCents(row.paymentCents)}</td>
                <td className="tabular-nums">{formatEuroFromCents(row.interestCents)}</td>
                <td className="tabular-nums">{formatEuroFromCents(row.principalCents)}</td>
                <td className="tabular-nums">{formatEuroFromCents(row.balanceCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {result.rows.length > 24 ? (
          <p className="text-muted-foreground mt-2 text-sm">
            Angezeigt sind die ersten 24 von {result.rows.length} Monaten.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function EuroField({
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
