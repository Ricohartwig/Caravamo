import Link from "next/link";
import { bulkVehicleAction } from "@/app/actions/dealer";
import { Button } from "@/components/ui/button";
import { requireDealerSession } from "@/lib/dealer/session";
import { formatEuroFromCents } from "@/lib/format";
import { dealerVehicleStatusLabel } from "@/lib/konto/labels";

export const instant = false;

export default async function DealerVehiclesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const session = await requireDealerSession();
  if (!session.organization) return null;
  const params = await searchParams;
  let query = session.supabase
    .from("vehicles")
    .select("id, title, status, price_cents, category, is_top, export_paused")
    .eq("organization_id", session.organization.id)
    .order("updated_at", { ascending: false });
  if (params.status) query = query.eq("status", params.status as "active");
  const { data } = await query;
  const rows = (data ?? []).filter((row) => !params.q || row.title.toLowerCase().includes(params.q.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Bestand</h1>
        <Link className="underline" href="/haendler-dashboard/fahrzeuge/neu">Fahrzeug anlegen</Link>
      </div>
      <form className="flex flex-wrap gap-2">
        <input name="q" defaultValue={params.q ?? ""} placeholder="Suche" className="border-input h-11 rounded-lg border px-3" />
        <select name="status" defaultValue={params.status ?? ""} className="border-input h-11 rounded-lg border px-3">
          <option value="">Alle Status</option>
          {["draft", "pending", "active", "reserved", "sold", "archived"].map((status) => <option key={status} value={status}>{dealerVehicleStatusLabel(status)}</option>)}
        </select>
        <Button type="submit" variant="outline" className="h-11">Filtern</Button>
      </form>
      <form action={bulkVehicleAction} className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Button name="bulk" value="price_minus_2" variant="outline" className="h-11">Preis −2 %</Button>
          <Button name="bulk" value="pause_export" variant="outline" className="h-11">Export pausieren</Button>
          <Button name="bulk" value="top" variant="outline" className="h-11">Top-Tag</Button>
          <select name="status" className="border-input h-11 rounded-lg border px-3">
            {["draft", "pending", "active", "reserved", "sold", "archived"].map((status) => <option key={status} value={status}>{dealerVehicleStatusLabel(status)}</option>)}
          </select>
          <Button name="bulk" value="status" variant="outline" className="h-11">Status ändern</Button>
        </div>
        <table className="w-full text-left text-sm">
          <thead><tr><th>Auswahl</th><th>Fahrzeug</th><th>Status</th><th>Preis</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-border border-t">
                <td><input type="checkbox" name="vehicle_id" value={row.id} /></td>
                <td><Link className="underline" href={`/haendler-dashboard/fahrzeuge/${row.id}`}>{row.title}</Link>{row.is_top ? " · Top" : ""}{row.export_paused ? " · Export pausiert" : ""}</td>
                <td>{dealerVehicleStatusLabel(row.status)}</td>
                <td className="tabular-nums">{formatEuroFromCents(row.price_cents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </form>
    </div>
  );
}
