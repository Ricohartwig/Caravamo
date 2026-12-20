"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function DescriptionPanel({
  description,
  summary,
  warnings,
}: {
  description: string | null;
  summary: string[];
  warnings: string[];
}) {
  const [tab, setTab] = useState<"text" | "kurz">("text");
  return (
    <section className="mt-8 space-y-3">
      <h2 className="text-xl font-semibold">Beschreibung</h2>
      <div className="flex gap-2">
        <Button type="button" size="sm" variant={tab === "text" ? "default" : "outline"} onClick={() => setTab("text")}>
          Händlertext
        </Button>
        <Button type="button" size="sm" variant={tab === "kurz" ? "default" : "outline"} onClick={() => setTab("kurz")}>
          Kurzfassung in 5 Punkten
        </Button>
      </div>
      {tab === "text" ? (
        <p className="whitespace-pre-line">{description ?? "Keine Beschreibung hinterlegt."}</p>
      ) : (
        <ol className="list-decimal pl-5">
          {summary.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      )}
      {warnings.map((warning) => (
        <p key={warning} className="text-sm font-medium">
          {warning}
        </p>
      ))}
    </section>
  );
}
