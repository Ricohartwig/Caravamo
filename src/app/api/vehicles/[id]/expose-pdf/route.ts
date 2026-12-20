import { NextResponse } from "next/server";
import { getVehicleDetail } from "@/lib/vehicle-detail";
import { buildSimplePdf } from "@/lib/vdp/pdf";
import { formatEuroFromCents } from "@/lib/format";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const url = new URL(request.url);
  const slug = url.searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ error: "slug fehlt" }, { status: 400 });
  }
  const detail = await getVehicleDetail(slug);
  if (!detail || detail.vehicle.id !== id) {
    return NextResponse.json({ error: "Fahrzeug nicht gefunden" }, { status: 404 });
  }

  const requested = url.searchParams.get("kind");
  const kind =
    requested === "datenblatt"
      ? "Datenblatt"
      : requested === "checkliste"
        ? "Besichtigungs-Checkliste"
        : "Exposé";
  const vehicle = detail.vehicle;
  const pdf = buildSimplePdf(`${kind}: ${vehicle.title ?? "Fahrzeug"}`, [
    `Preis: ${formatEuroFromCents(vehicle.price_cents)}`,
    `Status: ${vehicle.status === "sold" ? "Verkauft" : "Verfügbar"}`,
    `Kategorie: ${vehicle.category ?? ""}`,
    `Masse: ${vehicle.gvw_kg ?? "–"} kg`,
    `Länge: ${vehicle.length_cm ?? "–"} cm`,
    vehicle.category === "caravan"
      ? "Wohnwagen ohne Motor- und Kilometerangaben."
      : `Kilometer: ${detail.motorhome?.mileage_km ?? "–"}`,
  ]);

  return new NextResponse(pdf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${kind.toLowerCase()}.pdf"`,
    },
  });
}
