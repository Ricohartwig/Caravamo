"use client";

import {
  DealerLine,
  MiniGallery,
  PriceBlock,
  StatusBadges,
  motorhomeMetrics,
} from "@/components/search/search-card-shared";
import { labelForValue } from "@/lib/search/labels";
import type { SearchHit } from "@/lib/search/query-builder";

export function MotorhomeCard({
  hit,
  compared,
  onCompare,
}: {
  hit: SearchHit;
  compared?: boolean;
  onCompare: (hit: SearchHit) => void;
}) {
  return (
    <article className="border-border bg-card overflow-hidden rounded-xl border">
      <MiniGallery hit={hit} />
      <div className="space-y-3 p-4">
        <StatusBadges hit={hit} />
        <h2 className="text-lg font-semibold">
          <a href={`/fahrzeug/${hit.slug}`}>{hit.title}</a>
        </h2>
        <p className="text-muted-foreground text-sm tabular-nums" data-numeric>
          {motorhomeMetrics(hit).join(" · ")}
        </p>
        <p className="text-sm">
          {hit.beltSeats ?? "–"} Gurte · {hit.sleeps ?? "–"} Schlafplätze ·{" "}
          {hit.bedTypes.map((item) => labelForValue(item)).join(", ") || "Betten offen"} ·{" "}
          {hit.bathType ? labelForValue(hit.bathType) : "Bad offen"} ·{" "}
          {hit.licenseHint ?? "Führerschein offen"}
        </p>
        <PriceBlock hit={hit} />
        <DealerLine hit={hit} compared={compared} onCompare={onCompare} />
      </div>
    </article>
  );
}
