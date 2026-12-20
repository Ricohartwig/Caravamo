"use client";

import {
  DealerLine,
  MiniGallery,
  PriceBlock,
  StatusBadges,
  caravanMetrics,
} from "@/components/search/search-card-shared";
import type { SearchHit } from "@/lib/search/query-builder";

export function CaravanCard({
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
          {caravanMetrics(hit).join(" · ")}
        </p>
        <p className="text-sm tabular-nums" data-numeric>
          {hit.axles === 1 ? "1 Achse" : `${hit.axles ?? "–"} Achsen`} ·{" "}
          {hit.hasRoundSeating ? "Rundsitzgruppe" : "Sitzgruppe"} ·{" "}
          {hit.sleeps ?? "–"} Schlafplätze · Zuladung {hit.payloadKg ?? "–"} kg ·{" "}
          {hit.licenseHint ?? "B / B96 / BE"}
        </p>
        <PriceBlock hit={hit} />
        <DealerLine hit={hit} compared={compared} onCompare={onCompare} />
      </div>
    </article>
  );
}
