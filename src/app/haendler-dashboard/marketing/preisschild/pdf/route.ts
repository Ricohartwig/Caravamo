import { requireDealerSession } from "@/lib/dealer/session";
import { buildSimplePdf } from "@/lib/vdp/pdf";
import { formatEuroFromCents } from "@/lib/format";

export async function GET(request: Request) {
  const session = await requireDealerSession();
  if (!session.organization) return new Response("Keine Organisation", { status: 403 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return new Response("id fehlt", { status: 400 });
  const { data: vehicle } = await session.supabase
    .from("vehicles")
    .select("id, slug, title, price_cents, registration_class, condition")
    .eq("id", id)
    .eq("organization_id", session.organization.id)
    .maybeSingle();
  if (!vehicle) return new Response("Fahrzeug nicht gefunden", { status: 404 });
  const url = `https://caravamo.example/fahrzeug/${vehicle.slug}`;
  const lines = [
    `Preis: ${formatEuroFromCents(vehicle.price_cents)}`,
    `VDP: ${url}`,
    "QR-Ziel ist die Caravamo-Fahrzeugseite.",
  ];
  if (vehicle.registration_class === "M1_PKW" && vehicle.condition === "new") {
    lines.push("Pkw-EnVKV: WLTP-Verbrauch, CO2 und CO2-Klasse auf der Fahrzeugseite.");
  }
  const pdf = buildSimplePdf(`Preisschild: ${vehicle.title}`, lines);
  return new Response(pdf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="preisschild-${vehicle.slug}.pdf"`,
    },
  });
}
