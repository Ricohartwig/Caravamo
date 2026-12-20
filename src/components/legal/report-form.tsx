"use client";

import { useActionState } from "react";
import { submitDsaReport, type ActionState } from "@/app/actions/legal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { publicEnv } from "@/lib/env";

const initial: ActionState = { ok: false, message: "" };

export function ReportForm() {
  const [state, action, pending] = useActionState(submitDsaReport, initial);
  const siteKey = publicEnv.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  return (
    <form action={action} className="mt-6 space-y-4">
      <div>
        <Label htmlFor="reason">Grund</Label>
        <Input id="reason" name="reason" required className="mt-1" />
      </div>
      <div>
        <Label htmlFor="url">Betroffene URL</Label>
        <Input id="url" name="url" type="url" className="mt-1" />
      </div>
      <div>
        <Label htmlFor="email">E-Mail für Rückfragen</Label>
        <Input id="email" name="email" type="email" required className="mt-1" />
      </div>
      <div>
        <Label htmlFor="details">Beschreibung</Label>
        <textarea
          id="details"
          name="details"
          required
          minLength={10}
          className="border-input bg-card mt-1 min-h-32 w-full rounded-lg border px-3 py-2"
        />
      </div>
      {siteKey ? (
        <div
          className="cf-turnstile"
          data-sitekey={siteKey}
          aria-label="Sicherheitsprüfung"
        />
      ) : (
        <p className="text-muted-foreground text-sm">
          Turnstile-Hook ist vorbereitet und greift, sobald der Site-Key gesetzt
          ist.
        </p>
      )}
      <Button type="submit" disabled={pending}>
        Meldung senden
      </Button>
      {state.message ? (
        <p role="status" className="text-sm">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
