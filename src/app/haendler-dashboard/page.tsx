import Link from "next/link";
import { averageStandingDays } from "@/lib/dealer/metrics";
import { requireDealerSession } from "@/lib/dealer/session";
import { formatEuroFromCents } from "@/lib/format";

export const instant = false;

export default async function DealerCockpitPage() {
  const session = await requireDealerSession();
  if (!session.organization) return null;
  const orgId = session.organization.id;
  const [{ data: vehicles }, { data: leads }, { data: events }] = await Promise.all([
    session.supabase.from("vehicles").select("id, title, status, price_cents, published_at, series, model_year, make").eq("organization_id", orgId),
    session.supabase.from("leads").select("id, channel, stage, vehicle_id").eq("organization_id", orgId),
    session.supabase.from("listing_events").select("event_type, vehicle_id").eq("organization_id", orgId),
  ]);

  const active = (vehicles ?? []).filter((item) => item.status === "active").length;
  const paused = (vehicles ?? []).filter((item) => item.status === "draft" || item.status === "pending" || item.status === "reserved").length;
  const sold = (vehicles ?? []).filter((item) => item.status === "sold").length;
  const impressions = (events ?? []).filter((item) => item.event_type === "impression").length;
  const views = (events ?? []).filter((item) => item.event_type === "vdp_view").length;
  const ctr = impressions === 0 ? 0 : Math.round((views / impressions) * 1000) / 10;
  const channels = new Map<string, number>();
  for (const lead of leads ?? []) channels.set(lead.channel ?? "unbekannt", (channels.get(lead.channel ?? "unbekannt") ?? 0) + 1);

  const avgStanding = averageStandingDays(
    (vehicles ?? []).filter((item) => item.status === "active").map((item) => item.published_at),
  );

  const { data: marketRows } = await session.supabase
    .from("vehicles_public")
    .select("series, model_year, price_cents")
    .in("status", ["active", "reserved"]);
  const peers = (vehicles ?? []).filter((item) => item.price_cents != null && (item.status === "active" || item.status === "reserved"));
  const market = peers.map((item) => {
    const same = (marketRows ?? []).filter((peer) => peer.series === item.series && peer.model_year === item.model_year && peer.price_cents != null);
    const avg = same.reduce((sum, peer) => sum + (peer.price_cents ?? 0), 0) / Math.max(1, same.length);
    const delta = item.price_cents == null ? 0 : (item.price_cents - avg) / avg;
    const tone = delta <= -0.03 ? "grün" : delta >= 0.05 ? "rot" : "gelb";
    return { ...item, tone };
  });

  const leadCounts = new Map<string, number>();
  for (const lead of leads ?? []) {
    if (lead.vehicle_id) leadCounts.set(lead.vehicle_id, (leadCounts.get(lead.vehicle_id) ?? 0) + 1);
  }
  const ranked = [...(vehicles ?? [])].sort((a, b) => (leadCounts.get(b.id) ?? 0) - (leadCounts.get(a.id) ?? 0));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Cockpit</h1>
        <Link className="underline" href="/haendler-dashboard/export">CSV exportieren</Link>
      </div>
      <ul className="grid gap-3 sm:grid-cols-3">
        <li className="border-border rounded-xl border p-3">Aktiv {active}</li>
        <li className="border-border rounded-xl border p-3">Pausiert {paused}</li>
        <li className="border-border rounded-xl border p-3">Verkauft {sold}</li>
        <li className="border-border rounded-xl border p-3">Impressionen {impressions}</li>
        <li className="border-border rounded-xl border p-3">VDP-Aufrufe {views}</li>
        <li className="border-border rounded-xl border p-3 tabular-nums">CTR {ctr} %</li>
        <li className="border-border rounded-xl border p-3">Ø Standzeit {avgStanding} Tage</li>
        <li className="border-border rounded-xl border p-3">Leads {(leads ?? []).length}</li>
        <li className="border-border rounded-xl border p-3">Ø Antwort {session.organization.avg_response_minutes ?? "–"} Min.</li>
      </ul>
      <section>
        <h2 className="text-xl font-semibold">Leads nach Kanal</h2>
        <ul>{[...channels.entries()].map(([channel, count]) => <li key={channel}>{channel === "form" || channel === "message" ? "Formular" : channel === "callback" ? "Rückruf" : channel === "viewing" ? "Besichtigung" : channel === "trade_in" ? "Inzahlungnahme" : channel === "phone" ? "Telefon" : channel}: {count}</li>)}</ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Preis-Position</h2>
        <ul className="space-y-1 text-sm">
          {market.slice(0, 8).map((item) => (
            <li key={item.id}>{item.title}: {formatEuroFromCents(item.price_cents)} · {item.tone}</li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Top- und Flop-Inserate</h2>
        <p className="text-sm">Top: {ranked[0]?.title ?? "–"} · Flop: {ranked.at(-1)?.title ?? "–"}</p>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Conversion-Funnel</h2>
        <p className="text-sm">Impressionen {impressions} → Aufrufe {views} → Leads {(leads ?? []).length} → Gewonnen {(leads ?? []).filter((lead) => lead.stage === "won").length}</p>
      </section>
    </div>
  );
}
