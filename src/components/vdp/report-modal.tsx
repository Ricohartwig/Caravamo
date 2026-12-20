"use client";

import { useActionState, useState } from "react";
import { submitDsaReport } from "@/app/actions/legal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { publicEnv } from "@/lib/env";

export function ReportModal({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(submitDsaReport, { ok: false, message: "" });
  const siteKey = publicEnv.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  return (
    <div>
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        Inserat melden
      </Button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label="Inserat melden">
          <form action={action} className="bg-card w-full max-w-lg space-y-3 rounded-xl p-4">
            <h2 className="text-lg font-semibold">Meldung nach DSA Art. 16</h2>
            <select name="reason" className="border-input h-11 w-full rounded-lg border px-3" required>
              <option value="">Grund wählen</option>
              <option value="falsche_angaben">Falsche Angaben</option>
              <option value="betrug">Betrugsverdacht</option>
              <option value="rechtswidrig">Rechtswidriger Inhalt</option>
            </select>
            <textarea name="details" className="border-input min-h-24 w-full rounded-lg border px-3 py-2" required minLength={10} />
            <Input name="email" type="email" placeholder="E-Mail" required />
            <input type="hidden" name="url" value={`/fahrzeug/${slug}`} />
            {siteKey ? <div className="cf-turnstile" data-sitekey={siteKey} /> : null}
            <div className="flex gap-2">
              <Button type="submit">Melden</Button>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Schließen
              </Button>
            </div>
            {state.message ? <p className="text-sm">{state.message}</p> : null}
          </form>
        </div>
      ) : null}
    </div>
  );
}
