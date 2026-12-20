import { requireDealerApiKey } from "@/lib/dealer/api-auth";
import { parseMobileCsv } from "@/lib/dms/mobile-csv-parser";

export async function POST(request: Request) {
  const auth = await requireDealerApiKey(request);
  if (!auth) return Response.json({ error: "API-Schlüssel ungültig." }, { status: 401 });
  const contentType = request.headers.get("content-type") ?? "";
  const raw = await request.text();
  const csv = contentType.includes("json")
    ? `interne_nummer;kategorie;marke;modell;preis\n${raw}`
    : raw;
  const rows = contentType.includes("json") ? [] : parseMobileCsv(csv);
  await auth.supabase.from("dms_import_logs").insert({
    organization_id: auth.organizationId,
    feed_id: null,
    status: "webhook_received",
    imported_count: 0,
    error_count: rows.filter((row) => row.errors.length > 0).length,
    details: { providerHint: contentType, rows: rows.map((row) => ({ line: row.line, errors: row.errors })) },
    finished_at: new Date().toISOString(),
  });
  return Response.json({ ok: true, rows: rows.length });
}
