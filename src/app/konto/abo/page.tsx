import { redirect } from "next/navigation";
import { PlanPicker, PortalButton } from "@/components/account/plan-picker";
import { Notice } from "@/components/ui/badge";
import { DEALER_FEATURES, getPlan, PURCHASES } from "@/config/plans";
import { hasActivePlan, requireAccount } from "@/lib/data/account";
import { isDemo } from "@/lib/env";
import { cents, day } from "@/lib/format";

export const metadata = { title: "Paket und Rechnungen" };

export default async function Billing({ searchParams }: { searchParams: Promise<{ zahlung?: string }> }) {
  const [account, { zahlung }] = await Promise.all([requireAccount("/konto/abo"), searchParams]);
  if (!account.dealer) redirect("/konto");
  const active = hasActivePlan(account), s = account.subscription, plan = active ? getPlan(s!.plan) : null;
  return (
    <>
      <h1 className="text-4xl">Paket und Rechnungen</h1>
      {zahlung === "ok" && !active && <Notice tone="success" title="Danke für deine Buchung." className="mt-5">Dein Paket wird gerade freigeschaltet. Lade die Seite in ein paar Sekunden neu.</Notice>}
      {plan && s && (
        <section className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-md bg-muted px-5 py-4">
          <div><p className="font-display text-xl font-semibold">Paket für {plan.vehicles} Fahrzeuge</p><p className="text-muted-foreground">{cents(plan.amount)} im Monat{s.currentPeriodEnd && (s.cancelAtPeriodEnd ? `, gekündigt zum ${day(s.currentPeriodEnd)}` : `, nächste Abbuchung am ${day(s.currentPeriodEnd)}`)}</p></div>
          <PortalButton label="Rechnungen, Zahlungsart, Kündigung" />
        </section>
      )}
      {s?.status === "past_due" && <Notice tone="danger" title="Die letzte Abbuchung hat nicht geklappt." className="mt-4">Aktualisiere deine Zahlungsart, damit deine Fahrzeuge online bleiben.</Notice>}
      {!plan && account.hasBillingProfile && !isDemo && <div className="mt-5"><PortalButton label="Frühere Rechnungen ansehen" /></div>}
      <h2 className="mt-9 mb-4 text-2xl">{plan ? "Anderes Paket wählen" : "Paket buchen"}</h2>
      <PlanPicker current={plan?.id ?? null} />
      <ul className="mt-6 grid list-disc gap-1.5 pl-5">{DEALER_FEATURES.map((f) => <li key={f}>{f}</li>)}</ul>
      <p className="mt-5 max-w-2xl text-muted-foreground">Du verkaufst nur ab und zu? Ein Einzelinserat kostet {cents(PURCHASES.inserat.amount.dealer)} für 30 Tage und lässt sich im letzten Schritt des Inserats buchen.</p>
    </>
  );
}
