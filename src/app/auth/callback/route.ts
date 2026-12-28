import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { isDemo } from "@/lib/env";
import { userClient } from "@/lib/supabase/server";

/** Ziel der Links aus Bestätigungs- und Passwort-Mails. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = url.searchParams.get("weiter") ?? "/konto";
  const target = /^\/(?![/\\])/.test(next) ? next : "/konto";
  const code = url.searchParams.get("code"), tokenHash = url.searchParams.get("token_hash"), type = url.searchParams.get("type") as EmailOtpType | null;
  if (!isDemo && (code || (tokenHash && type))) {
    const supabase = await userClient();
    const { error } = code ? await supabase.auth.exchangeCodeForSession(code) : await supabase.auth.verifyOtp({ token_hash: tokenHash!, type: type! });
    if (!error) return NextResponse.redirect(new URL(target, url.origin));
  }
  return NextResponse.redirect(new URL("/anmelden?fehler=link", url.origin));
}
