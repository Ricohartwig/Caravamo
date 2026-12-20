"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatEuroFromCents } from "@/lib/format";
export { caravanMetrics, motorhomeMetrics } from "@/lib/search/metrics";
import { getMediaUrl } from "@/lib/media-url";
import type { SearchHit } from "@/lib/search/query-builder";

export function mediaUrl(key: string | null) {
  if (!key) return null;
  try {
    return getMediaUrl(key);
  } catch {
    return null;
  }
}

export function vatLabel(mode: string | null) {
  switch (mode) {
    case "mwst_ausweisbar":
      return "MwSt. ausweisbar";
    case "diff_25a":
      return "§ 25a";
    case "privat":
      return "Privat";
    default:
      return "Steuerstatus offen";
  }
}

export function MiniGallery({ hit }: { hit: SearchHit }) {
  const photos = hit.media.length > 0 ? hit.media : [{ card: null, alt: hit.title, floorplan: false, thumb: null, full: null }];
  const [index, setIndex] = useState(0);
  const [floorplanOpen, setFloorplanOpen] = useState(false);
  const current = photos[index] ?? photos[0];
  const src = mediaUrl(current?.card ?? current?.full ?? null);
  const floorplan = photos.find((photo) => photo.floorplan);
  const touchStart = useState<number | null>(null);

  return (
    <div
      className="bg-muted relative aspect-[4/3]"
      onTouchStart={(event) => touchStart[1](event.changedTouches[0]?.clientX ?? null)}
      onTouchEnd={(event) => {
        const start = touchStart[0];
        const end = event.changedTouches[0]?.clientX;
        if (start == null || end == null || photos.length < 2) return;
        if (end - start > 40) setIndex((value) => (value - 1 + photos.length) % photos.length);
        if (start - end > 40) setIndex((value) => (value + 1) % photos.length);
      }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={current?.alt ?? hit.title} className="h-full w-full object-cover" />
      ) : (
        <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
          Foto folgt
        </div>
      )}
      {photos.length > 1 ? (
        <div className="absolute inset-x-2 bottom-2 flex justify-between">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            aria-label="Vorheriges Foto"
            onClick={() => setIndex((value) => (value - 1 + photos.length) % photos.length)}
          >
            Zurück
          </Button>
          <span className="bg-card/90 rounded px-2 py-1 text-xs tabular-nums" data-numeric>
            {index + 1}/{photos.length}
          </span>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            aria-label="Nächstes Foto"
            onClick={() => setIndex((value) => (value + 1) % photos.length)}
          >
            Weiter
          </Button>
        </div>
      ) : null}
      {floorplan ? (
        <Button
          type="button"
          size="sm"
          className="absolute top-2 right-2"
          onClick={() => setFloorplanOpen(true)}
        >
          Grundriss-Icon
        </Button>
      ) : null}
      {floorplanOpen && floorplan ? (
        <div className="bg-foreground/70 absolute inset-0 flex items-center justify-center p-4">
          <div className="bg-card max-h-full w-full overflow-auto rounded-lg p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={mediaUrl(floorplan.full ?? floorplan.card) ?? ""}
              alt={floorplan.alt ?? "Grundriss"}
              className="w-full"
            />
            <Button type="button" className="mt-2" onClick={() => setFloorplanOpen(false)}>
              Schließen
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function PriceBlock({ hit }: { hit: SearchHit }) {
  const reduced =
    hit.previousPriceCents != null &&
    hit.priceCents != null &&
    hit.previousPriceCents > hit.priceCents;
  return (
    <div className="space-y-1">
      <p className="text-lg font-semibold tabular-nums" data-numeric>
        {formatEuroFromCents(hit.priceCents)}
      </p>
      {reduced ? (
        <p className="text-cta text-sm tabular-nums" data-numeric>
          statt {formatEuroFromCents(hit.previousPriceCents)} · Sie sparen{" "}
          {formatEuroFromCents((hit.previousPriceCents ?? 0) - (hit.priceCents ?? 0))}
        </p>
      ) : null}
      <p className="text-muted-foreground text-sm">{vatLabel(hit.vatMode)}</p>
      {hit.monthlyRateCents ? (
        <p className="text-sm tabular-nums" data-numeric>
          ab {formatEuroFromCents(hit.monthlyRateCents)}/Monat
        </p>
      ) : null}
      {hit.marketDeltaCents != null ? (
        <p className="text-sm tabular-nums" data-numeric>
          Marktpreis {hit.marketDeltaCents > 0 ? "über" : "unter"} Schnitt um{" "}
          {formatEuroFromCents(Math.abs(hit.marketDeltaCents))}
        </p>
      ) : null}
    </div>
  );
}

export function StatusBadges({ hit }: { hit: SearchHit }) {
  return (
    <div className="flex flex-wrap gap-2">
      {hit.condition === "new" ? <Badge>Neu</Badge> : null}
      {(hit.qualityScore ?? 0) >= 70 ? <Badge variant="secondary">Top-Inserat</Badge> : null}
      {hit.status === "sold" ? <Badge variant="secondary">Verkauft</Badge> : null}
      {hit.status !== "sold" &&
      (hit.availableFrom == null || hit.availableFrom <= new Date().toISOString().slice(0, 10)) ? (
        <Badge variant="secondary">Sofort verfügbar</Badge>
      ) : null}
      {hit.previousPriceCents && hit.priceCents && hit.previousPriceCents > hit.priceCents ? (
        <Badge>Preis gesenkt</Badge>
      ) : null}
      {hit.accidentStatus && !["none", "accident_free", "unfallfrei"].includes(hit.accidentStatus) ? (
        <Badge variant="secondary">Unfall/Schaden</Badge>
      ) : null}
      {hit.isExRental ? <Badge variant="secondary">Mietrückläufer</Badge> : null}
      {hit.category === "caravan" && hit.tempo100 ? <Badge>100 km/h</Badge> : null}
      {hit.category === "caravan" && hit.hailDamage ? (
        <Badge variant="secondary">Hagelschaden</Badge>
      ) : null}
    </div>
  );
}

export function DealerLine({
  hit,
  compared,
  onCompare,
}: {
  hit: SearchHit;
  compared?: boolean;
  onCompare: (hit: SearchHit) => void;
}) {
  return (
    <div className="space-y-2 border-t pt-3 text-sm">
      <p>
        {hit.dealerName ?? "Privatanbieter"}
        {hit.postalCode || hit.city
          ? ` · ${[hit.postalCode, hit.city].filter(Boolean).join(" ")}`
          : ""}
        {hit.distanceKm != null ? (
          <span className="tabular-nums" data-numeric>
            {" "}
            · {hit.distanceKm.toLocaleString("de-DE", { maximumFractionDigits: 0 })} km
          </span>
        ) : null}
      </p>
      <p className="tabular-nums" data-numeric>
        {hit.ratingAvg != null ? `${hit.ratingAvg.toLocaleString("de-DE")} Sterne` : "Noch keine Bewertung"}
        {hit.ratingCount != null ? ` · ${hit.ratingCount} Bewertungen` : ""}
        {hit.trustBadge === "trusted" ? " · Caravamo Geprüft" : ""}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            const raw = window.localStorage.getItem("caravamo.merkliste");
            const current = raw ? (JSON.parse(raw) as string[]) : [];
            if (!current.includes(hit.id)) {
              window.localStorage.setItem(
                "caravamo.merkliste",
                JSON.stringify([...current, hit.id]),
              );
            }
          }}
        >
          Merken
        </Button>
        <Button
          type="button"
          variant={compared ? "default" : "outline"}
          size="sm"
          aria-pressed={Boolean(compared)}
          onClick={() => onCompare(hit)}
        >
          {compared ? "Im Vergleich" : "Vergleichen"}
        </Button>
        <Button type="button" size="sm" asChild>
          <a href={hit.dealerSlug ? `/haendler/${hit.dealerSlug}` : "/melden"}>Kontakt</a>
        </Button>
      </div>
    </div>
  );
}

