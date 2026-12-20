import { saveSystemStatus, saveUnitEconomics } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { requireAdminSession } from "@/lib/admin/session";
import { countCreatedToday } from "@/lib/dealer/metrics";
import { formatEuroFromCents } from "@/lib/format";

export const instant = false;

export default async function AdminCockpitPage() {
  const session = await requireAdminSession();
  const [{ data: subscriptions }, { data: plans }, { data: vehicles }, { data: leads }, { data: imports }, { data: statuses }, { data: pending }, { data: openDsa }, { data: webhooks }] = await Promise.all([
    session.supabase.from("subscriptions").select("id, status, tariff_plan_id"),
    session.supabase.from("tariff_plans").select("id, monthly_price_cents"),
    session.supabase.from("vehicles").select("id, category, status"),
    session.supabase.from("leads").select("id, created_at, stage"),
    session.supabase.from("dms_import_logs").select("id, error_count, imported_count"),
    session.supabase.from("system_status").select("component, status, details"),
    session.supabase.from("vehicles").select("id").eq("status", "pending"),
    session.supabase.from("dsa_tickets").select("id").eq("status", "open"),
    session.supabase.from("stripe_webhook_events").select("event_id").is("processed_at", null),
  ]);
  const priceByPlan = new Map((plans ?? []).map((plan) => [plan.id, plan.monthly_price_cents ?? 0]));
  const activeSubs = (subscriptions ?? []).filter((item) => item.status === "active");
  const canceled = (subscriptions ?? []).filter((item) => item.status === "canceled").length;
  const mrr = activeSubs.reduce((sum, item) => sum + (priceByPlan.get(item.tariff_plan_id) ?? 0), 0);
  const motorhomes = (vehicles ?? []).filter((item) => item.category === "motorhome" && item.status === "active").length;
  const caravans = (vehicles ?? []).filter((item) => item.category === "caravan" && item.status === "active").length;
  const importErrors = (imports ?? []).reduce((sum, item) => sum + item.error_count, 0);
  const imported = (imports ?? []).reduce((sum, item) => sum + item.imported_count, 0);
  const churnBase = activeSubs.length + canceled;
  const economics = (statuses ?? []).find((item) => item.component === "unit_economics")?.details;
  const costs = economics && typeof economics === "object" && !Array.isArray(economics) ? economics : {};
  const costTotal = Number(costs.vercel_eur ?? 0) + Number(costs.supabase_eur ?? 0) + Number(costs.r2_eur ?? 0);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Executive Cockpit</h1>
      <ul className="grid gap-3 sm:grid-cols-3">
        <li className="border-border rounded-xl border p-3">MRR {formatEuroFromCents(mrr)}</li>
        <li className="border-border rounded-xl border p-3">ARR {formatEuroFromCents(mrr * 12)}</li>
        <li className="border-border rounded-xl border p-3">ARPU {formatEuroFromCents(activeSubs.length ? Math.round(mrr / activeSubs.length) : 0)}</li>
        <li className="border-border rounded-xl border p-3">Churn {churnBase ? Math.round((canceled / churnBase) * 100) : 0} %</li>
        <li className="border-border rounded-xl border p-3">Aktive Abos {activeSubs.length}</li>
        <li className="border-border rounded-xl border p-3">Wohnmobile {motorhomes}</li>
        <li className="border-border rounded-xl border p-3">Wohnwagen {caravans}</li>
        <li className="border-border rounded-xl border p-3">Leads/Tag {countCreatedToday((leads ?? []).map((lead) => lead.created_at))}</li>
        <li className="border-border rounded-xl border p-3">DMS-Fehlerquote {imported + importErrors === 0 ? 0 : Math.round((importErrors / (imported + importErrors)) * 100)} %</li>
        <li className="border-border rounded-xl border p-3">Queue {(pending ?? []).length + (openDsa ?? []).length + (webhooks ?? []).length}</li>
      </ul>
      <p className="text-sm">Funnel: Inserate {(vehicles ?? []).length} → Leads {(leads ?? []).length} → gewonnen {(leads ?? []).filter((lead) => lead.stage === "won").length}</p>
      <form action={saveUnitEconomics} className="grid gap-2 sm:grid-cols-3">
        <label className="text-sm">Vercel-Verbrauch Euro<input name="vercel" type="number" step="0.01" defaultValue={Number(costs.vercel_eur ?? 0)} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Supabase-Verbrauch Euro<input name="supabase" type="number" step="0.01" defaultValue={Number(costs.supabase_eur ?? 0)} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">R2-Verbrauch Euro<input name="r2" type="number" step="0.01" defaultValue={Number(costs.r2_eur ?? 0)} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <p className="text-sm sm:col-span-3">Kosten {costTotal.toFixed(2)} € gegen MRR {formatEuroFromCents(mrr)}.</p>
        <Button type="submit" variant="outline" className="h-11">Unit Economics speichern</Button>
      </form>
      <ul className="space-y-2">
        {(statuses ?? []).filter((item) => item.component !== "unit_economics").map((item) => (
          <li key={item.component}>
            <form action={saveSystemStatus} className="flex gap-2">
              <input type="hidden" name="component" value={item.component} />
              <span className="inline-flex h-11 items-center">{item.component}</span>
              <select name="status" defaultValue={item.status} className="border-input h-11 rounded-lg border px-3">
                <option value="ok">ok</option>
                <option value="degraded">degraded</option>
                <option value="down">down</option>
              </select>
              <Button type="submit" variant="outline" className="h-11">Status setzen</Button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
