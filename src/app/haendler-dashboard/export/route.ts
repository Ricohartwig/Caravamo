import { requireDealerSession } from "@/lib/dealer/session";

export async function GET() {
  const session = await requireDealerSession();
  if (!session.organization) return new Response("Keine Organisation", { status: 403 });
  const { data } = await session.supabase
    .from("vehicles")
    .select("slug, title, status, price_cents, category")
    .eq("organization_id", session.organization.id);
  const lines = ["slug;titel;status;preis_cent;kategorie", ...(data ?? []).map((row) => [row.slug, row.title, row.status, row.price_cents ?? "", row.category].join(";"))];
  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="haendler-bestand.csv"',
    },
  });
}
