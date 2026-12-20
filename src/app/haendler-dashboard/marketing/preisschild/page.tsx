import { requireDealerSession } from "@/lib/dealer/session";
import { formatEuroFromCents } from "@/lib/format";
import { qrSvg } from "@/lib/vdp/qr";

export const instant = false;

export default async function PriceTagPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const session = await requireDealerSession();
  if (!session.organization) return null;
  const { id } = await searchParams;
  if (!id) return <p>Fahrzeug fehlt.</p>;
  const { data: vehicle } = await session.supabase
    .from("vehicles")
    .select("id, slug, title, price_cents, registration_class, condition")
    .eq("id", id)
    .eq("organization_id", session.organization.id)
    .maybeSingle();
  if (!vehicle) return <p>Fahrzeug nicht gefunden.</p>;
  const url = `https://caravamo.example/fahrzeug/${vehicle.slug}`;
  const svg = qrSvg(url);

  return (
    <article className="space-y-4">
      <h1 className="text-3xl font-semibold">{vehicle.title}</h1>
      <p className="text-2xl font-semibold tabular-nums">{formatEuroFromCents(vehicle.price_cents)}</p>
      {svg ? <div className="h-40 w-40" dangerouslySetInnerHTML={{ __html: svg }} /> : null}
      <p className="text-sm">QR-Code zur Caravamo-Fahrzeugseite: {url}</p>
      {vehicle.registration_class === "M1_PKW" && vehicle.condition === "new" ? (
        <p className="text-sm">Pkw-EnVKV: WLTP-Verbrauch, CO₂-Emissionen und CO₂-Klasse sind auf der Fahrzeugseite ausgewiesen.</p>
      ) : null}
      <a className="underline" href={`/haendler-dashboard/marketing/preisschild/pdf?id=${vehicle.id}`}>DIN-A4-PDF herunterladen</a>
    </article>
  );
}
