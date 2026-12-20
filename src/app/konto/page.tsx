export const instant = false;

import Link from "next/link";
import { MerklisteSync } from "@/components/konto/merkliste-sync";
import { requireKontoSession } from "@/lib/konto/session";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { formatEuroFromCents } from "@/lib/format";
import { appointmentKindLabel } from "@/lib/konto/labels";

export default async function KontoOverviewPage() {
  const { supabase, userId } = await requireKontoSession();
  const publicClient = createPublicSupabaseClient();
  const [{ data: searches }, { data: recent }, { data: saved }, { data: conversations }, { data: appointments }] = await Promise.all([
    supabase.from("saved_searches").select("id, name, confirmed_at, frequency").eq("user_id", userId),
    supabase.from("recently_viewed_vehicles").select("vehicle_id, viewed_at").eq("user_id", userId).order("viewed_at", { ascending: false }).limit(6),
    supabase.from("saved_vehicles").select("vehicle_id").eq("user_id", userId),
    supabase.from("conversations").select("id").eq("buyer_user_id", userId),
    supabase.from("appointments").select("id, starts_at, kind, status").eq("user_id", userId).gte("starts_at", new Date().toISOString()).order("starts_at").limit(5),
  ]);

  const vehicleIds = [...new Set([...(recent ?? []).map((row) => row.vehicle_id), ...(saved ?? []).map((row) => row.vehicle_id)])];
  const vehicles = publicClient && vehicleIds.length > 0
    ? (await publicClient.from("vehicles_public").select("id, slug, title, price_cents, previous_price_cents, status").in("id", vehicleIds)).data ?? []
    : [];
  const byId = new Map(vehicles.map((vehicle) => [vehicle.id, vehicle]));
  const drops = (saved ?? []).flatMap((row) => {
    const vehicle = byId.get(row.vehicle_id);
    if (!vehicle?.previous_price_cents || vehicle.price_cents == null) return [];
    if (vehicle.price_cents >= vehicle.previous_price_cents) return [];
    return [vehicle];
  });

  const conversationIds = (conversations ?? []).map((row) => row.id);
  const unread = conversationIds.length
    ? (await supabase.from("messages").select("id").in("conversation_id", conversationIds).neq("sender_user_id", userId).is("read_at", null)).data ?? []
    : [];

  return (
    <div className="space-y-8">
      <MerklisteSync />
      <h1 className="text-3xl font-semibold">Kauf-Cockpit</h1>
      <section>
        <h2 className="text-xl font-semibold">Aktive Suchaufträge</h2>
        <ul className="mt-2 space-y-1">
          {(searches ?? []).filter((item) => item.confirmed_at && item.frequency !== "pausiert").map((item) => (
            <li key={item.id}><Link className="underline" href="/konto/suchauftraege">{item.name ?? "Suchauftrag"}</Link></li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Zuletzt angesehen</h2>
        <ul className="mt-2 space-y-1">
          {(recent ?? []).map((row) => {
            const vehicle = byId.get(row.vehicle_id);
            return vehicle?.slug ? <li key={row.vehicle_id}><Link className="underline" href={`/fahrzeug/${vehicle.slug}`}>{vehicle.title}</Link></li> : null;
          })}
        </ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Preisänderungen auf der Merkliste</h2>
        <ul className="mt-2 space-y-1">
          {drops.map((vehicle) => (
            <li key={vehicle.id ?? vehicle.slug}>
              <span className="bg-cta text-cta-foreground mr-2 rounded px-2 py-0.5 text-xs">Preissenkung</span>
              {vehicle.title}: {formatEuroFromCents(vehicle.price_cents)}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Offene Händlerantworten</h2>
        <p><Link className="underline" href="/konto/nachrichten">{unread.length} ungelesene Nachrichten</Link></p>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Nächste Termine</h2>
        <ul className="mt-2 space-y-1">
          {(appointments ?? []).map((item) => (
            <li key={item.id}>{appointmentKindLabel(item.kind)} · {new Date(item.starts_at).toLocaleString("de-DE")}</li>
          ))}
        </ul>
      </section>
      <p><Link className="underline" href="/konto/garage">Zur Garage und zum Camper-Profil</Link></p>
    </div>
  );
}
