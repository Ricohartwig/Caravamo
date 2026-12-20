"use client";

import { useState } from "react";
import Link from "next/link";
import { featureFlags } from "@/lib/feature-flags";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { publicEnv } from "@/lib/env";

type PilotPayload = {
  answer?: string;
  listings?: Array<{ title: string; href: string }>;
  searchHref?: string | null;
  disclaimer?: string;
  aiNotice?: string;
  error?: string;
};

export function PilotSlot() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<PilotPayload | null>(null);
  const siteKey = publicEnv.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  if (!featureFlags.aiPilot) {
    return null;
  }

  return (
    <div className="fixed right-4 bottom-24 z-30 w-[min(100%-2rem,22rem)]">
      {open ? (
        <div className="border-border bg-card mb-2 rounded-xl border p-4 shadow-lg">
          <p className="text-sm font-medium">KI-Hinweis: Caravamo Pilot</p>
          <p className="text-muted-foreground mt-1 text-sm">Keine Rechts- oder Steuerberatung.</p>
          <form
            className="mt-3 grid gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const token = new FormData(event.currentTarget).get("cf-turnstile-response");
              void fetch("/api/ai/pilot", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                  question,
                  turnstileToken: typeof token === "string" ? token : undefined,
                }),
              })
                .then(async (response) => {
                  const payload = (await response.json()) as PilotPayload;
                  setResult(response.ok ? payload : { error: payload.error ?? "Keine Antwort." });
                })
                .catch(() => setResult({ error: "Keine Antwort." }));
            }}
          >
            <Label htmlFor="pilot-question">Frage an den Pilot</Label>
            <Input
              id="pilot-question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
            />
            {siteKey ? <div className="cf-turnstile" data-sitekey={siteKey} /> : null}
            <Button type="submit">Fragen</Button>
          </form>
          {result?.error ? <p role="status">{result.error}</p> : null}
          {result?.answer ? (
            <div className="mt-3 space-y-2 text-sm">
              <p>{result.aiNotice}</p>
              <p>{result.answer}</p>
              <ul className="space-y-1">
                {(result.listings ?? []).map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-primary underline">
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
              {result.searchHref ? (
                <Link href={result.searchHref} className="text-primary underline">
                  Suchauftrag aus diesen Filtern
                </Link>
              ) : null}
              <p>{result.disclaimer}</p>
            </div>
          ) : null}
        </div>
      ) : null}
      <button
        type="button"
        className="bg-primary text-primary-foreground rounded-full px-4 py-3 text-sm font-medium shadow-lg"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        Caravamo Pilot
      </button>
    </div>
  );
}
