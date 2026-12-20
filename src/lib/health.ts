import { publicEnv } from "@/lib/env";
import { createPublicSupabaseClient } from "@/lib/supabase/public";

export async function checkDatabaseHealth() {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return { ok: false, detail: "Öffentlicher Datenbankzugang fehlt." };
  const { error } = await supabase.from("system_status").select("component").limit(1);
  return error
    ? { ok: false, detail: "Datenbank antwortet nicht." }
    : { ok: true, detail: "Datenbank erreichbar." };
}

export async function checkR2Health() {
  const cdn = publicEnv.NEXT_PUBLIC_R2_PUBLIC_CDN_URL;
  if (!cdn) return { ok: false, detail: "R2-CDN ist nicht konfiguriert." };
  try {
    const response = await fetch(cdn, { method: "HEAD", cache: "no-store" });
    return response.ok || response.status === 403 || response.status === 404
      ? { ok: true, detail: `R2-CDN antwortet mit ${response.status}.` }
      : { ok: false, detail: `R2-CDN antwortet mit ${response.status}.` };
  } catch {
    return { ok: false, detail: "R2-CDN ist nicht erreichbar." };
  }
}
