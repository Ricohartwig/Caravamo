import { getServerEnv } from "@/lib/env";
import { runVehicleSearch } from "@/lib/search/query-builder";
import { parseSearchParams, type RawSearchParams } from "@/lib/search/schema";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const secret = getServerEnv().CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return Response.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) return Response.json({ error: "Service-Client fehlt." }, { status: 503 });

  const { data: searches } = await supabase
    .from("saved_searches")
    .select("id, user_id, name, filters, confirmed_at")
    .not("confirmed_at", "is", null)
    .limit(100);

  let notified = 0;
  for (const search of searches ?? []) {
    const raw = (search.filters ?? {}) as RawSearchParams;
    const filters = parseSearchParams(
      Object.fromEntries(
        Object.entries(raw).map(([key, value]) => [key, value == null ? undefined : String(value)]),
      ),
    );
    const result = await runVehicleSearch(filters);
    if (result.total === 0) continue;

    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", search.user_id)
      .maybeSingle();
    if (!profile) continue;

    await supabase.from("email_logs").insert({
      user_id: search.user_id,
      template_key: "saved_search_alert",
      recipient: search.user_id,
      status: "queued",
    });
    await supabase
      .from("saved_searches")
      .update({ last_notified_at: new Date().toISOString() })
      .eq("id", search.id);
    notified += 1;
  }

  return Response.json({ ok: true, notified });
}
