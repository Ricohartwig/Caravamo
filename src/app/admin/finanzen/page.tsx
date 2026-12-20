import { creditInvoice, replayWebhook, retryEInvoice, savePromoCode, saveTariffPlan, syncTariffs } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { requireAdminSession } from "@/lib/admin/session";
import { formatEuroFromCents } from "@/lib/format";
import { featureFlags } from "@/lib/feature-flags";

export const instant = false;

export default async function AdminFinancePage() {
  const session = await requireAdminSession(["super_admin", "finance"]);
  const [{ data: plans }, { data: invoices }, { data: disputes }, { data: einvoices }, { data: dac7 }, { data: promos }] = await Promise.all([
    session.supabase.from("tariff_plans").select("*").order("monthly_price_cents"),
    session.supabase.from("invoices").select("id, amount_cents, status, organization_id").order("created_at", { ascending: false }).limit(20),
    session.supabase.from("disputes").select("id, status, reason, fee_cents, stripe_dispute_id"),
    session.supabase.from("e_invoices").select("id, status, format, validator_status"),
    session.supabase.from("dac7_records").select("id, reporting_year, submitted_at"),
    session.supabase.from("promo_codes").select("id, code, percent_off, is_active"),
  ]);
  const datev = ["beleg;betrag_cent;status", ...(invoices ?? []).map((invoice) => `${invoice.id};${invoice.amount_cents};${invoice.status}`)].join("\n");
  const dac7Csv = ["id;jahr;eingereicht", ...(dac7 ?? []).map((row) => `${row.id};${row.reporting_year};${row.submitted_at ?? ""}`)].join("\n");

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Finanzen und E-Rechnungen</h1>
      <p className="text-sm">Versandpflicht ab 01.01.2027 bei mehr als 800.000 € Vorjahresumsatz 2026. Ab 01.01.2028 gelten alle inländischen B2B-Umsätze. BMF-Hinweis vom 15.10.2026 zum Vorsteuerabzug.</p>
      <form action={syncTariffs}>
        <Button type="submit" variant="outline" className="h-11">Tarife mit Stripe synchronisieren</Button>
      </form>
      {(plans ?? []).map((plan) => (
        <form key={plan.id} action={saveTariffPlan} className="border-border grid gap-2 rounded-xl border p-3 sm:grid-cols-4">
          <input type="hidden" name="id" value={plan.id} />
          <p className="text-sm sm:col-span-4">{plan.code}</p>
          <input name="name" defaultValue={plan.name} className="border-input h-11 rounded-lg border px-3" />
          <input name="monthly_price_cents" type="number" defaultValue={plan.monthly_price_cents ?? 0} className="border-input h-11 rounded-lg border px-3" />
          <input name="listing_quota" type="number" defaultValue={plan.listing_quota ?? 0} className="border-input h-11 rounded-lg border px-3" />
          <input name="stripe_price_id" defaultValue={plan.stripe_price_id ?? ""} placeholder="Stripe Price" className="border-input h-11 rounded-lg border px-3" />
          <label className="text-sm"><input type="checkbox" name="is_active" defaultChecked={plan.is_active} /> aktiv</label>
          <Button type="submit" variant="outline" className="h-11">Tarif speichern</Button>
        </form>
      ))}
      <form action={savePromoCode} className="flex gap-2">
        <input name="code" placeholder="Promo-Code" className="border-input h-11 rounded-lg border px-3" />
        <input name="percent_off" type="number" placeholder="Prozent" className="border-input h-11 rounded-lg border px-3" />
        <Button type="submit" variant="outline" className="h-11">Promo anlegen</Button>
      </form>
      <ul className="text-sm">{(promos ?? []).map((promo) => <li key={promo.id}>{promo.code} · {promo.percent_off ?? 0} %</li>)}</ul>
      <section>
        <h2 className="text-xl font-semibold">Dunning und offene Posten</h2>
        <ul className="text-sm">{(invoices ?? []).filter((invoice) => invoice.status === "payment_failed" || invoice.status === "open").map((invoice) => <li key={invoice.id}>{formatEuroFromCents(invoice.amount_cents)} · {invoice.status}</li>)}</ul>
        <h2 className="mt-4 text-xl font-semibold">Stornos und Gutschriften</h2>
        {(invoices ?? []).map((invoice) => (
          <form key={invoice.id} action={creditInvoice} className="mt-2 flex gap-2 text-sm">
            <input type="hidden" name="id" value={invoice.id} />
            <span>{formatEuroFromCents(invoice.amount_cents)} · {invoice.status}</span>
            <Button type="submit" variant="outline" className="h-11">Gutschrift</Button>
          </form>
        ))}
      </section>
      <section>
        <h2 className="text-xl font-semibold">Disputes</h2>
        <ul className="text-sm">{(disputes ?? []).map((dispute) => <li key={dispute.id}>{dispute.stripe_dispute_id} · {dispute.status} · Gebühr {formatEuroFromCents(dispute.fee_cents)}</li>)}</ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">EN-16931-Queue</h2>
        {(einvoices ?? []).map((invoice) => (
          <form key={invoice.id} action={retryEInvoice} className="mt-2 flex gap-2 text-sm">
            <input type="hidden" name="id" value={invoice.id} />
            <span>{invoice.format} · {invoice.status} · {invoice.validator_status}</span>
            <Button type="submit" variant="outline" className="h-11">Erneut prüfen</Button>
          </form>
        ))}
      </section>
      <a className="underline" href={`data:text/csv;charset=utf-8,${encodeURIComponent(datev)}`}>DATEV-CSV</a>
      <section>
        <h2 className="text-xl font-semibold">DAC7</h2>
        <p className="text-sm">BZSt-Export zum 31.01. {featureFlags.rental || featureFlags.c2c ? "Transaktionen sind freigeschaltet." : "Nur aktiv, wenn Kauf oder Miete verbindlich läuft."}</p>
        {featureFlags.rental || featureFlags.c2c ? <a className="underline" href={`data:text/csv;charset=utf-8,${encodeURIComponent(dac7Csv)}`}>DAC7-Jahresexport</a> : null}
      </section>
      <form action={replayWebhook}>
        <input type="hidden" name="event_id" value="manual" />
        <Button type="submit" variant="outline" className="h-11">Webhook-Replay vormerken</Button>
      </form>
    </div>
  );
}
