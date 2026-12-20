"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function MfaSetup() {
  const [qr, setQr] = useState<string | null>(null);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function enroll() {
    const supabase = createClient();
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "Caravamo" });
    if (error || !data) {
      setMessage("MFA konnte nicht gestartet werden.");
      return;
    }
    setFactorId(data.id);
    setQr(data.totp.qr_code);
    setMessage("Scanne den QR-Code mit einer Authenticator-App und bestätige den Code.");
  }

  async function verify(formData: FormData) {
    if (!factorId) return;
    const supabase = createClient();
    const challenge = await supabase.auth.mfa.challenge({ factorId });
    if (challenge.error || !challenge.data) {
      setMessage("Die MFA-Prüfung ist fehlgeschlagen.");
      return;
    }
    const verified = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challenge.data.id,
      code: String(formData.get("code") ?? ""),
    });
    setMessage(verified.error ? "Der Code ist ungültig." : "MFA ist aktiv.");
  }

  return (
    <div className="space-y-3">
      <Button type="button" variant="outline" className="h-11" onClick={() => void enroll()}>
        TOTP einrichten
      </Button>
      {qr?.startsWith("data:") ? (
        // QR kommt als Data-URL vom Auth-Dienst.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={qr} alt="QR-Code für die MFA-Einrichtung" className="h-48 w-48" />
      ) : qr ? (
        <p className="break-all text-sm">{qr}</p>
      ) : null}
      {factorId ? (
        <form action={verify} className="space-y-2">
          <label className="block text-sm">
            Code
            <input name="code" inputMode="numeric" className="border-input mt-1 h-11 w-full rounded-lg border px-3" />
          </label>
          <Button type="submit" className="h-11">Code bestätigen</Button>
        </form>
      ) : null}
      {message ? <p role="status">{message}</p> : null}
    </div>
  );
}
