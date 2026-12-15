import { NextResponse } from "next/server";
import { runSearchAlerts } from "@/lib/search-alerts";
import { isMailConfigured } from "@/lib/mail";
import { createAdminClient, isServiceRoleConfigured } from "@/utils/supabase/admin";
import { isSupabaseConfigured } from "@/utils/supabase/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request): Promise<NextResponse> {
  if (!authorizeCron(request)) {
    return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  if (!isSupabaseConfigured() || !isServiceRoleConfigured()) {
    return NextResponse.json({ error: "Supabase ist nicht konfiguriert." }, { status: 503 });
  }

  if (!isMailConfigured()) {
    return NextResponse.json({ error: "Mail ist nicht konfiguriert." }, { status: 503 });
  }

  // Service-Role früh prüfen, damit der Job nicht halb startet.
  try {
    createAdminClient();
  } catch {
    return NextResponse.json({ error: "Service Role fehlt." }, { status: 503 });
  }

  const result = await runSearchAlerts();
  return NextResponse.json({ ok: true, ...result });
}

function authorizeCron(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return false;
  }

  const header = request.headers.get("authorization");
  if (header === `Bearer ${secret}`) {
    return true;
  }

  const url = new URL(request.url);
  return url.searchParams.get("secret") === secret;
}
