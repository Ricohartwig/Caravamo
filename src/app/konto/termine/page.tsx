export const instant = false;

import Link from "next/link";
import { updateAppointment } from "@/app/actions/konto";
import { Button } from "@/components/ui/button";
import { appointmentKindLabel, appointmentStatusLabel } from "@/lib/konto/labels";
import { requireKontoSession } from "@/lib/konto/session";
import { createPublicSupabaseClient } from "@/lib/supabase/public";

export default async function KontoAppointmentsPage() {
  const { supabase, userId } = await requireKontoSession();
  const { data: appointments } = await supabase.from("appointments").select("*").eq("user_id", userId).order("starts_at");
  const publicClient = createPublicSupabaseClient();
  const locationIds = (appointments ?? []).flatMap((item) => (item.location_id ? [item.location_id] : []));
  const locations = publicClient && locationIds.length
    ? (await publicClient.from("locations_public").select("id, name, street, postal_code, city").in("id", locationIds)).data ?? []
    : [];
  const byLocation = new Map(locations.map((location) => [location.id, location]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Termine und Probefahrten</h1>
        <Link className="underline" href="/konto/termine/ics">Kalender exportieren</Link>
      </div>
      <Link className="underline" href="/konto/termine/checkliste">Besichtigungs-Checkliste herunterladen</Link>
      <ul className="space-y-4">
        {(appointments ?? []).map((item) => {
          const location = item.location_id ? byLocation.get(item.location_id) : null;
          const address = location ? [location.street, location.postal_code, location.city].filter(Boolean).join(", ") : "";
          const maps = address ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}` : null;
          return (
            <li key={item.id} className="border-border space-y-2 rounded-xl border p-4">
              <p className="font-medium">{appointmentKindLabel(item.kind)} · {appointmentStatusLabel(item.status)}</p>
              <p className="tabular-nums">{new Date(item.starts_at).toLocaleString("de-DE")}</p>
              {address ? <p>{address}</p> : null}
              {maps ? <a className="underline" href={maps}>Anfahrt</a> : null}
              <form action={updateAppointment} className="flex flex-wrap gap-2">
                <input type="hidden" name="id" value={item.id} />
                <label className="text-sm">Neuer Zeitpunkt<input type="datetime-local" name="starts_at" className="border-input mt-1 h-11 rounded-lg border px-3" /></label>
                <Button type="submit" variant="outline" className="h-11">Umbuchen</Button>
              </form>
              <form action={updateAppointment}>
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="status" value="cancelled" />
                <Button type="submit" variant="ghost" className="h-11">Absagen</Button>
              </form>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
