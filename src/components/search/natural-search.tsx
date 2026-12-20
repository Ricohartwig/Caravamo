"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { publicEnv } from "@/lib/env";

export function NaturalSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const siteKey = publicEnv.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  return (
    <form
      className="border-border bg-card mb-4 grid gap-2 rounded-xl border p-4"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const token = new FormData(form).get("cf-turnstile-response");
        void fetch("/api/ai/parse-search", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            query,
            turnstileToken: typeof token === "string" ? token : undefined,
          }),
        })
          .then(async (response) => {
            const payload = (await response.json()) as { href?: string; error?: string; aiNotice?: string };
            if (!response.ok || !payload.href) {
              setMessage(payload.error ?? "Die Suche konnte nicht übersetzt werden.");
              return;
            }
            setMessage(payload.aiNotice ?? "");
            router.push(payload.href);
          })
          .catch(() => setMessage("Die Suche konnte nicht übersetzt werden."));
      }}
    >
      <Label htmlFor="natural-search">In eigenen Worten suchen</Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id="natural-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Kastenwagen bis 6 m mit Einzelbetten, bis 75.000 €"
        />
        <Button type="submit" variant="cta">
          Filter setzen
        </Button>
      </div>
      <p className="text-muted-foreground text-sm">
        KI-Hinweis: Der Text wird in sichtbare, editierbare Filter übersetzt. Keine Rechts- oder Steuerberatung.
      </p>
      {siteKey ? <div className="cf-turnstile" data-sitekey={siteKey} /> : null}
      {message ? <p role="status">{message}</p> : null}
    </form>
  );
}
