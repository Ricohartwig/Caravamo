"use client";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { openPortal, startSubscription } from "@/actions/account";
import { Button } from "@/components/ui/button";
import { DEALER_PLANS, type PlanId } from "@/config/plans";
import { cents, plural } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Paketwahl nach Fahrzeugzahl. Mit laufendem Paket führt der Wechsel ins Stripe-Kundenportal. */
export function PlanPicker({ current }: { current: PlanId | null }) {
  const [selected, setSelected] = useState<PlanId>(current ?? "haendler-paket-10");
  const [pending, start] = useTransition();
  const plan = DEALER_PLANS.find((p) => p.id === selected)!;
  return (
    <div className="grid gap-6 rounded-lg border p-5 sm:p-7 md:grid-cols-[1fr_17rem] md:gap-10">
      <fieldset>
        <legend className="mb-3 font-display text-xl font-semibold">Wie viele Fahrzeuge möchtest du gleichzeitig zeigen?</legend>
        <div className="grid grid-cols-4 gap-2">
          {DEALER_PLANS.map((p) => (
            <label key={p.id} className={cn("nums grid h-16 cursor-pointer place-items-center rounded-md border font-display text-2xl font-semibold hover:border-primary has-focus-visible:outline-3 has-focus-visible:outline-ring", selected === p.id && "border-primary bg-primary text-white")}>
              <input type="radio" name="paket" value={p.id} checked={selected === p.id} onChange={() => setSelected(p.id)} className="sr-only" />{p.vehicles}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid content-end" aria-live="polite">
        <p className="nums font-display text-5xl leading-none font-semibold">{cents(plan.amount)}</p>
        <p className="mt-2 text-muted-foreground">im Monat inkl. MwSt.<br /><span className="nums">{cents(Math.round(plan.amount / plan.vehicles))} pro Fahrzeug</span></p>
        <Button variant="accent" size="lg" className="mt-5" disabled={pending || selected === current} onClick={() => start(async () => { const r = await startSubscription(selected); if (r && !r.ok) toast.error(r.message); })}>
          {selected === current ? "Dein aktuelles Paket" : current ? "Paket wechseln" : `${plural(plan.vehicles, "Fahrzeug", "Fahrzeuge")} buchen`}
        </Button>
      </div>
    </div>
  );
}

export function PortalButton({ label }: { label: string }) {
  const [pending, start] = useTransition();
  return <Button variant="outline" disabled={pending} onClick={() => start(async () => { const r = await openPortal(); if (r && !r.ok) toast.error(r.message); })}>{label}</Button>;
}
