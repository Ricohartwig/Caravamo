import { createHash } from "node:crypto";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";

export async function requireDealerApiKey(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const key = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!key) return null;
  const supabase = createServiceSupabaseClient();
  if (!supabase) return null;
  const keyHash = createHash("sha256").update(key).digest("hex");
  const { data } = await supabase
    .from("dealer_api_keys")
    .select("id, organization_id")
    .eq("key_hash", keyHash)
    .maybeSingle();
  if (!data) return null;
  await supabase.from("dealer_api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", data.id);
  return { supabase, organizationId: data.organization_id };
}
