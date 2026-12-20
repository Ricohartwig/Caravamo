"use client";

import { useActionState, useState } from "react";
import { subscribeNewsletter, type ActionState } from "@/app/actions/legal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const FAQS = [
  {
    q: "Welchen Führerschein brauche ich?",
    a: "In Deutschland gilt für Klasse B aktuell eine zulässige Gesamtmasse von höchstens 3.500 kg. Die EU-Richtlinie zur 4,25-t-Grenze ist noch nicht umgesetzt.",
  },
  {
    q: "Warum ist das Gewicht so wichtig?",
    a: "Zuladung, Anhängelast und Führerscheinklasse hängen an Masse und Achslasten. Caravamo zeigt diese Camping-Daten statt Pkw-Ballast.",
  },
  {
    q: "Wie funktioniert die Finanzierung?",
    a: "Händler können Finanzierungsangebote ausweisen. Die Monatsrate ist ein Beispiel und keine verbindliche Zusage.",
  },
  {
    q: "Wie werden Händler geprüft?",
    a: "Fachhändler durchlaufen eine KYBC-Prüfung. Das Badge „Caravamo Geprüft“ erscheint erst nach erfolgreicher Prüfung.",
  },
];

const initial: ActionState = { ok: false, message: "" };

export function FaqNewsletter() {
  const [open, setOpen] = useState<number | null>(0);
  const [state, action, pending] = useActionState(subscribeNewsletter, initial);

  return (
    <section
      className="grid gap-8 lg:grid-cols-2"
      aria-labelledby="faq-heading"
    >
      <div>
        <h2 id="faq-heading" className="text-2xl font-semibold">
          Häufige Fragen
        </h2>
        <div className="divide-border border-border bg-card mt-4 divide-y rounded-xl border">
          {FAQS.map((item, index) => {
            const expanded = open === index;
            return (
              <div key={item.q}>
                <h3>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between px-4 py-3 text-left font-medium"
                    aria-expanded={expanded}
                    onClick={() => setOpen(expanded ? null : index)}
                  >
                    {item.q}
                  </button>
                </h3>
                {expanded ? (
                  <p className="text-muted-foreground px-4 pb-4 text-sm">
                    {item.a}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
      <div>
        <h2 className="text-2xl font-semibold">Newsletter</h2>
        <p className="text-muted-foreground mt-2 text-sm">
          Double-Opt-In: Nach der Anmeldung folgt eine Bestätigung per E-Mail.
        </p>
        <form action={action} className="mt-4 space-y-3">
          <div>
            <Label htmlFor="newsletter-email">E-Mail</Label>
            <Input
              id="newsletter-email"
              name="email"
              type="email"
              required
              className="mt-1"
            />
          </div>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" name="consent" required className="mt-1" />
            Ich willige ein, den Newsletter zu erhalten. Hinweise stehen in der
            Datenschutzerklärung.
          </label>
          <Button type="submit" disabled={pending}>
            Anmelden
          </Button>
          {state.message ? (
            <p role="status" className="text-sm">
              {state.message}
            </p>
          ) : null}
        </form>
      </div>
    </section>
  );
}
