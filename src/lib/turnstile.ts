import { getServerEnv } from "@/lib/env";

export async function verifyTurnstileToken(
  token: string | null | undefined,
): Promise<{ ok: boolean; skipped: boolean; message?: string }> {
  const env = getServerEnv();
  if (!env.TURNSTILE_SECRET_KEY) {
    return { ok: true, skipped: true };
  }
  if (!token) {
    return {
      ok: false,
      skipped: false,
      message: "Bitte die Sicherheitsprüfung abschließen.",
    };
  }

  const body = new URLSearchParams();
  body.set("secret", env.TURNSTILE_SECRET_KEY);
  body.set("response", token);

  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body,
    },
  );
  const payload = (await response.json()) as { success?: boolean };
  if (!payload.success) {
    return {
      ok: false,
      skipped: false,
      message: "Die Sicherheitsprüfung ist fehlgeschlagen.",
    };
  }
  return { ok: true, skipped: false };
}
