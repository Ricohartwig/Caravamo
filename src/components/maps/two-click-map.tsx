"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { readConsent, writeConsent } from "@/components/consent/cookie-banner";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("caravamo-consent", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener("caravamo-consent", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function TwoClickMap({
  title,
  query,
}: {
  title: string;
  query: string;
}) {
  const mapsAllowed = useSyncExternalStore(
    subscribe,
    () => readConsent().maps,
    () => false,
  );

  if (!mapsAllowed) {
    return (
      <div className="border-border bg-muted rounded-xl border p-6">
        <p className="font-medium">{title}</p>
        <p className="text-muted-foreground mt-2 text-sm">
          Die Karte lädt Inhalte eines Drittanbieters erst nach einem zweiten
          Klick.
        </p>
        <Button
          type="button"
          className="mt-4"
          onClick={() => {
            const current = readConsent();
            writeConsent({ ...current, maps: true, decided: true });
          }}
        >
          Karte laden
        </Button>
      </div>
    );
  }

  const src = `https://www.openstreetmap.org/export/embed.html?bbox=5.8%2C47.2%2C15.1%2C55.1&layer=mapnik&marker=${encodeURIComponent(query)}`;
  return (
    <iframe
      title={title}
      src={src}
      className="border-border h-72 w-full rounded-xl border"
      loading="lazy"
    />
  );
}
