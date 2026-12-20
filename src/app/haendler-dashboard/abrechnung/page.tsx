import { openCustomerPortal, saveBillingVat, startSubscriptionCheckout } from "@/app/actions/billing";
import { Button } from "@/components/ui/button";
import { requireDealerSession } from "@/lib/dealer/session";
import { formatEuroFromCents } from "@/lib/format";
import { decideReverseCharge } from "@/lib/stripe/reverse-charge";
import { stripeConnectPlaceholder, stripeIdentityPlaceholder } from "@/lib/stripe/connect";
import { featureFlags } from "@/lib/feature-flags";

export const instant = false;

export default async function DealerBillingPage({
  searchParams,
}: {
  searchParams: Promise<{ hinweis?: string }>;
}) {
  const session = await requireDealerSession(["owner", "accounting"]);
  if (!session.organization) return null;
  const params = await searchParams;
  const [{ data: plans }, { data: subscription }, { data: invoices }, { data: einvoices }, { data: location }] = await Promise.all([
    session.supabase.from("tariff_plans").select("*").eq("is_active", true).order("monthly_price_cents"),
    session.supabase.from("subscriptions").select("id, status, tariff_plan_id, current_period_end").eq("organization_id", session.organization.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    session.supabase.from("invoices").select("id, amount_cents, status, issued_at").eq("organization_id", session.organization.id).order("created_at", { ascending: false }),
    session.supabase.from("e_invoices").select("id, status, format, xml_r2_private_key, pdf_r2_private_key").eq("organization_id", session.organization.id),
    session.supabase.from("locations").select("country").eq("organization_id", session.organization.id).limit(1).maybeSingle(),
  ]);
  const buyerCountry = location?.country ?? "DE";
  const tax = decideReverseCharge({
    sellerCountry: "DE",
    buyerCountry,
    vatId: session.organization.vat_id,
    viesValid: Boolean(session.organization.vies_checked_at),
  });
  const connect = stripeConnectPlaceholder(null, featureFlags.rental);
  const identity = stripeIdentityPlaceholder(false);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Abrechnung</h1>
      {params.hinweis === "stripe" ? <p className="text-sm">Stripe ist in dieser Umgebung nicht konfiguriert.</p> : null}
      {params.hinweis === "tarif" ? <p className="text-sm">Für diesen Tarif fehlt die Stripe-Price-ID. Die Tarifpflege synchronisiert Produkte und Preise.</p> : null}
      {params.hinweis === "portal" ? <p className="text-sm">Das Customer Portal braucht eine Stripe-Kundennummer und konfigurierte Schlüssel.</p> : null}
      <p className="text-sm">E-Rechnungsversand ist ab 01.01.2027 Pflicht bei mehr als 800.000 € Vorjahresumsatz 2026 und ab 01.01.2028 für alle inländischen B2B-Umsätze. BMF-Hinweis vom 15.10.2026 zum Vorsteuerabzug.</p>
      <p className="text-sm">Abo-Status: {subscription?.status ?? "kein Abo"}.</p>
      <p className="rounded-xl border border-border p-3 text-sm font-medium">SEPA-Lastschrift ist die Vorzugsoption: 0,35 € fix statt prozentualer Kartengebühr.</p>
      <p className="text-sm">{tax.note}</p>
      <form action={saveBillingVat} className="flex gap-2">
        <input name="vat_id" defaultValue={session.organization.vat_id ?? ""} placeholder="USt-IdNr." className="border-input h-11 rounded-lg border px-3" />
        <Button type="submit" variant="outline" className="h-11">USt-IdNr. speichern</Button>
      </form>
      <form action={openCustomerPortal}>
        <Button type="submit" variant="outline" className="h-11">Customer Portal öffnen</Button>
      </form>
      <ul className="space-y-3">
        {(plans ?? []).map((plan) => (
          <li key={plan.id} className="border-border rounded-xl border p-3">
            <p className="font-medium">{plan.name} · {formatEuroFromCents(plan.monthly_price_cents)}</p>
            <form action={startSubscriptionCheckout}>
              <input type="hidden" name="plan_id" value={plan.id} />
              <input type="hidden" name="buyer_country" value={buyerCountry} />
              <Button type="submit" variant="cta" className="mt-2 h-11">Mit SEPA abonnieren</Button>
            </form>
          </li>
        ))}
      </ul>
      <section>
        <h2 className="text-xl font-semibold">Offene Posten</h2>
        <ul className="text-sm">{(invoices ?? []).map((invoice) => <li key={invoice.id}>{formatEuroFromCents(invoice.amount_cents)} · {invoice.status}</li>)}</ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">E-Rechnungs-Archiv</h2>
        <p className="text-sm">Stripe Invoicing erzeugt keine EN-16931-Datei. XML und PDF-Lesehilfe liegen im privaten Archiv.</p>
        <ul className="text-sm">
          {(einvoices ?? []).map((invoice) => (
            <li key={invoice.id}>
              {invoice.format} · {invoice.status}
              {invoice.xml_r2_private_key ? <> · <a className="underline" href={`/api/einvoice/${invoice.id}?kind=xml`}>XML</a></> : null}
              {invoice.pdf_r2_private_key ? <> · <a className="underline" href={`/api/einvoice/${invoice.id}?kind=pdf`}>PDF</a></> : null}
            </li>
          ))}
        </ul>
      </section>
      <p className="text-sm">{connect.note}</p>
      <p className="text-sm">{identity.note}</p>
    </div>
  );
}
