import { requireDealerSession } from "@/lib/dealer/session";
import { importErrorCsv, type ParsedImportRow } from "@/lib/dms/mobile-csv-parser";

export async function GET() {
  const session = await requireDealerSession(["owner", "inventory", "location_manager"]);
  if (!session.organization) return new Response("Keine Organisation", { status: 403 });
  const { data } = await session.supabase
    .from("dms_import_logs")
    .select("details")
    .eq("organization_id", session.organization.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const rows = data && typeof data.details === "object" && data.details && "rows" in data.details
    ? ((data.details as { rows?: ParsedImportRow[] }).rows ?? [])
    : [];
  return new Response(importErrorCsv(rows.map((row) => ({
    ...row,
    line: row.line ?? 0,
    externalId: row.externalId ?? "",
    errors: row.errors ?? [],
    corrections: row.corrections ?? [],
  } as ParsedImportRow))), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="dms-import-fehler.csv"',
    },
  });
}
