import type { Metadata } from "next";
import Link from "next/link";
import { PlanPicker } from "@/components/account/plan-picker";
import { Button } from "@/components/ui/button";
import { DEALER_FEATURES, DEALER_PLANS, PRIVATE_IMAGES, PURCHASES, RUNTIME_DAYS } from "@/config/plans";
import { cents, plural } from "@/lib/format";

export const metadata: Metadata = { title: "Verkaufen und Preise", description: `Wohnmobil verkaufen: privat für ${cents(PURCHASES.inserat.amount.private)} pro Inserat, Händler-Pakete ab ${cents(DEALER_PLANS[0].amount)} im Monat.`, alternates: { canonical: "/preise" } };

export default function Pricing() {
  const p = PURCHASES;
  return (
    <div className="container-page py-9 lg:py-14">
      <h1 className="max-w-3xl text-[clamp(2.2rem,5vw,3.4rem)]">Was es kostet, dein Fahrzeug zu verkaufen</h1>
      <section className="mt-10 grid gap-8 rounded-lg bg-muted p-6 sm:p-9 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
        <div>
          <h2 className="text-3xl">Privat</h2>
          <p className="nums mt-4 font-display text-6xl leading-none font-semibold">{cents(p.inserat.amount.private)}</p>
          <p className="mt-2 text-muted-foreground">pro Inserat, {RUNTIME_DAYS} Tage online, einmalig</p>
          <ul className="mt-5 grid list-disc gap-1.5 pl-5"><li>Bis zu {PRIVATE_IMAGES} Bilder</li><li>Alle Filter: Grundriss, Gewicht, Maße, Ausstattung</li><li>Anfragen per E-Mail, deine Adresse bleibt verborgen</li><li>Kein Abo, keine Provision</li></ul>
          <Button asChild variant="accent" size="lg" className="mt-6"><Link href="/konto/inserate/neu">Entwurf anlegen</Link></Button>
          <p className="mt-2 text-[0.95rem] text-muted-foreground">Bezahlt wird erst beim Veröffentlichen.</p>
        </div>
        <div><h3 className="text-2xl">Extras für dein Inserat</h3>
          <dl className="mt-3 divide-y divide-input/50 border-y border-input/50">{[{ ...p.medien, price: p.medien.amount.private }, { ...p.top, price: p.top.amount.private }, { name: "Verlängern", description: `Weitere ${RUNTIME_DAYS} Tage, auch nach Ablauf`, price: p.inserat.amount.private }].map((u) => <div key={u.name} className="grid grid-cols-[1fr_auto] gap-x-5 py-4"><dt className="font-semibold">{u.name}</dt><dd className="nums row-span-2 font-display text-2xl font-semibold">{cents(u.price)}</dd><dd className="text-muted-foreground">{u.description}</dd></div>)}</dl>
        </div>
      </section>
      <section id="haendler" className="mt-14 scroll-mt-20">
        <h2 className="text-3xl">Händler</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">Du zahlst nur nach der Zahl deiner Fahrzeuge. Alle Funktionen sind in jedem Paket enthalten, kündigen kannst du zum Ende jedes Monats.</p>
        <div className="mt-6"><PlanPicker current={null} /></div>
        <div className="mt-7 grid gap-8 md:grid-cols-2">
          <div><h3 className="text-xl">In jedem Paket</h3><ul className="mt-2 grid list-disc gap-1.5 pl-5">{DEALER_FEATURES.map((f) => <li key={f}>{f}</li>)}</ul><p className="mt-4 text-muted-foreground">Einzelnes Fahrzeug ohne Paket: {cents(p.inserat.amount.dealer)} für {RUNTIME_DAYS} Tage.</p></div>
          <table className="nums h-fit w-full"><caption className="sr-only">Alle Händler-Pakete</caption><thead><tr className="border-b text-left text-muted-foreground"><th className="py-2 font-medium">Paket</th><th className="py-2 text-right font-medium">im Monat</th><th className="py-2 text-right font-medium">pro Fahrzeug</th></tr></thead><tbody>{DEALER_PLANS.map((x) => <tr key={x.id} className="border-b"><th scope="row" className="py-2 text-left font-medium">{plural(x.vehicles, "Fahrzeug", "Fahrzeuge")}</th><td className="py-2 text-right font-semibold">{cents(x.amount)}</td><td className="py-2 text-right text-muted-foreground">{cents(Math.round(x.amount / x.vehicles))}</td></tr>)}</tbody></table>
        </div>
      </section>
      <p className="mt-10 text-[0.95rem] text-muted-foreground">Alle Preise inkl. MwSt.</p>
    </div>
  );
}
