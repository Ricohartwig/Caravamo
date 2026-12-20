export const instant = false;

import Link from "next/link";
import { removeSavedVehicle, updateSavedVehicle } from "@/app/actions/konto";
import { CompareHandoff } from "@/components/konto/compare-handoff";
import { MerklisteSync } from "@/components/konto/merkliste-sync";
import { Button } from "@/components/ui/button";
import { formatEuroFromCents } from "@/lib/format";
import { vehicleStatusLabel } from "@/lib/konto/labels";
import { requireKontoSession } from "@/lib/konto/session";
import { createPublicSupabaseClient } from "@/lib/supabase/public";

export default async function KontoMerklistePage() {
  const { supabase, userId } = await requireKontoSession();
  const { data: saved } = await supabase.from("saved_vehicles").select("*").eq("user_id", userId).order("created_at", { ascending: false });
  const publicClient = createPublicSupabaseClient();
  const ids = (saved ?? []).map((row) => row.vehicle_id);
  const vehicles = publicClient && ids.length
    ? (await publicClient.from("vehicles_public").select("id, slug, title, status, price_cents, previous_price_cents, category, gvw_kg, length_cm, sleeps, first_registration").in("id", ids)).data ?? []
    : [];
  const byId = new Map(vehicles.map((vehicle) => [vehicle.id, vehicle]));
  const compareItems = (saved ?? []).slice(0, 4).flatMap((row) => {
    const vehicle = byId.get(row.vehicle_id);
    if (!vehicle?.id || !vehicle.slug || !vehicle.title) return [];
    return [{
      id: vehicle.id,
      slug: vehicle.slug,
      title: vehicle.title,
      category: vehicle.category,
      priceCents: vehicle.price_cents,
      gvwKg: vehicle.gvw_kg,
      lengthCm: vehicle.length_cm,
      sleeps: vehicle.sleeps,
      firstRegistration: vehicle.first_registration,
      mileageKm: null,
      enginePowerKw: null,
    }];
  });

  return (
    <div className="space-y-6">
      <MerklisteSync />
      <h1 className="text-3xl font-semibold">Mein Parkplatz</h1>
      <CompareHandoff items={compareItems} />
      <ul className="space-y-4">
        {(saved ?? []).map((row) => {
          const vehicle = byId.get(row.vehicle_id);
          const dropped = vehicle?.previous_price_cents != null && vehicle.price_cents != null && vehicle.price_cents < vehicle.previous_price_cents;
          return (
            <li key={row.id} className="border-border space-y-3 rounded-xl border p-4">
              <p className="font-medium">
                {vehicle?.slug ? <Link href={`/fahrzeug/${vehicle.slug}`} className="underline">{vehicle.title}</Link> : "Fahrzeug"}
              </p>
              <p className="text-sm">{vehicleStatusLabel(vehicle?.status ?? null)} · {formatEuroFromCents(vehicle?.price_cents ?? null)}</p>
              {dropped ? <p className="bg-cta text-cta-foreground inline-block rounded px-2 py-0.5 text-xs">Preissenkung</p> : null}
              {vehicle?.previous_price_cents != null ? <p className="text-sm tabular-nums">Vorher {formatEuroFromCents(vehicle.previous_price_cents)}</p> : null}
              <form action={updateSavedVehicle} className="grid gap-2 sm:grid-cols-3">
                <input type="hidden" name="id" value={row.id} />
                <label className="text-sm">Notiz<input name="note" defaultValue={row.note ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
                <label className="text-sm">Ordner<input name="folder" defaultValue={row.folder ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
                <label className="text-sm">Sterne<input name="stars" type="number" min={0} max={5} defaultValue={row.stars ?? 0} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
                <Button type="submit" variant="outline" className="h-11">Speichern</Button>
              </form>
              <form action={removeSavedVehicle}>
                <input type="hidden" name="id" value={row.id} />
                <Button type="submit" variant="ghost" className="h-11">Entfernen</Button>
              </form>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
