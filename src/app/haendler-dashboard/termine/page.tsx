import Link from "next/link";
import { decideAppointment, saveLocationHours } from "@/app/actions/dealer";
import { Button } from "@/components/ui/button";
import { requireDealerSession } from "@/lib/dealer/session";
import { appointmentStatusLabel } from "@/lib/konto/labels";

export const instant = false;

export default async function DealerAppointmentsPage() {
  const session = await requireDealerSession();
  if (!session.organization) return null;
  const [{ data: appointments }, { data: locations }] = await Promise.all([
    session.supabase.from("appointments").select("*").eq("organization_id", session.organization.id).order("starts_at"),
    session.supabase.from("locations").select("id, name, sales_hours, workshop_hours").eq("organization_id", session.organization.id),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Kalender und Termine</h1>
        <Link className="underline" href="/haendler-dashboard/termine/ics">ICS-Sync</Link>
      </div>
      {(locations ?? []).map((location) => (
        <form key={location.id} action={saveLocationHours} className="border-border grid gap-2 rounded-xl border p-3 sm:grid-cols-2">
          <input type="hidden" name="id" value={location.id} />
          <p className="sm:col-span-2 font-medium">{location.name}</p>
          <label className="text-sm">Verkauf<input name="sales_hours" defaultValue={typeof location.sales_hours === "object" && location.sales_hours && "text" in location.sales_hours ? String(location.sales_hours.text) : ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
          <label className="text-sm">Werkstatt<input name="workshop_hours" defaultValue={typeof location.workshop_hours === "object" && location.workshop_hours && "text" in location.workshop_hours ? String(location.workshop_hours.text) : ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
          <Button type="submit" variant="outline" className="h-11">Öffnungszeiten speichern</Button>
        </form>
      ))}
      <ul className="space-y-3">
        {(appointments ?? []).map((item) => (
          <li key={item.id} className="border-border rounded-xl border p-3 text-sm">
            <p>{appointmentStatusLabel(item.status)} · {new Date(item.starts_at).toLocaleString("de-DE")}</p>
            <form action={decideAppointment} className="mt-2 flex gap-2">
              <input type="hidden" name="id" value={item.id} />
              <Button name="status" value="confirmed" variant="cta" className="h-11">Bestätigen</Button>
              <Button name="status" value="cancelled" variant="outline" className="h-11">Absagen</Button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
