import { dmsAdapters } from "@/lib/dms/adapters";
import { getServerEnv } from "@/lib/env";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const secret = getServerEnv().CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return Response.json({ error: "Nicht autorisiert." }, { status: 401 });
  }
  const supabase = createServiceSupabaseClient();
  if (!supabase) return Response.json({ error: "Service-Client fehlt." }, { status: 503 });

  const { data: feeds } = await supabase.from("dms_feeds").select("*").eq("is_active", true);
  let synced = 0;
  for (const feed of feeds ?? []) {
    if (feed.sync_mode === "sftp") {
      await supabase.from("dms_import_logs").insert({
        organization_id: feed.organization_id,
        feed_id: feed.id,
        status: "sftp_prepared",
        imported_count: 0,
        error_count: 0,
        details: { sftp_host: feed.sftp_host, sftp_path: feed.sftp_path },
        finished_at: new Date().toISOString(),
      });
      continue;
    }
    const provider = feed.provider === "syscara" || feed.provider === "caracamp" || feed.provider === "mobile_de" ? feed.provider : "custom";
    try {
      const rows = await dmsAdapters[provider].pull({
        provider,
        endpointUrl: feed.endpoint_url,
        syncMode: feed.sync_mode === "pull" ? "pull" : "manual",
        sftpHost: feed.sftp_host,
        sftpPath: feed.sftp_path,
      });
      await supabase.from("dms_import_logs").insert({
        organization_id: feed.organization_id,
        feed_id: feed.id,
        status: "pulled",
        imported_count: rows.filter((row) => row.errors.length === 0).length,
        error_count: rows.filter((row) => row.errors.length > 0).length,
        details: { rows: rows.map((row) => ({ line: row.line, externalId: row.externalId, errors: row.errors, corrections: row.corrections })) },
        finished_at: new Date().toISOString(),
      });
      await supabase.from("dms_feeds").update({ last_sync_at: new Date().toISOString() }).eq("id", feed.id);
      synced += 1;
    } catch (error) {
      await supabase.from("dms_import_logs").insert({
        organization_id: feed.organization_id,
        feed_id: feed.id,
        status: "failed",
        imported_count: 0,
        error_count: 1,
        details: { message: error instanceof Error ? error.message : "Sync fehlgeschlagen" },
        finished_at: new Date().toISOString(),
      });
    }
  }
  return Response.json({ ok: true, synced });
}
