"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import type { VehicleMediaItem } from "@/lib/vehicle-detail";

const TABS = [
  ["alle", "Alle"],
  ["aussen", "Außen"],
  ["innen", "Innen"],
  ["fahrerhaus", "Fahrerhaus"],
  ["bad", "Bad/Küche"],
  ["heckgarage", "Heckgarage"],
  ["grundriss", "Grundriss"],
  ["maengel", "Mängel/Details"],
] as const;

export function MediaStage({
  media,
  title,
  hideCab,
  vehicleId,
  slug,
  lengthCm,
  widthCm,
  interiorHeightCm,
  bedLengthCm,
}: {
  media: VehicleMediaItem[];
  title: string;
  hideCab: boolean;
  vehicleId: string;
  slug: string;
  lengthCm: number | null;
  widthCm: number | null;
  interiorHeightCm: number | null;
  bedLengthCm: number | null;
}) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("alle");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [night, setNight] = useState(false);
  const items = useMemo(
    () => (tab === "alle" ? media : media.filter((item) => item.category === tab)),
    [media, tab],
  );
  const current = items[index] ?? items[0];
  const video = media.find((item) => item.category === "video");

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key === "ArrowRight") {
        setIndex((value) => (value + 1) % Math.max(items.length, 1));
      }
      if (event.key === "ArrowLeft") {
        setIndex((value) => (value - 1 + Math.max(items.length, 1)) % Math.max(items.length, 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, items.length]);

  return (
    <section className="space-y-3" aria-labelledby="medien-heading">
      <h2 id="medien-heading" className="sr-only">
        Medien
      </h2>
      <div className="flex flex-wrap gap-2">
        {TABS.filter(([key]) => !(hideCab && key === "fahrerhaus")).map(([key, label]) => (
          <Button
            key={key}
            type="button"
            size="sm"
            variant={tab === key ? "default" : "outline"}
            onClick={() => {
              setTab(key);
              setIndex(0);
            }}
          >
            {label}
          </Button>
        ))}
      </div>
      <button
        type="button"
        className="bg-muted relative block aspect-[16/10] w-full overflow-hidden rounded-xl"
        onClick={() => setOpen(true)}
      >
        {current?.fullUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={current.fullUrl} alt={current.alt ?? title} className="h-full w-full object-cover" />
        ) : (
          <span className="text-muted-foreground flex h-full items-center justify-center">Foto folgt</span>
        )}
      </button>
      {tab === "grundriss" ? (
        <div className={`relative overflow-hidden rounded-xl border p-4 ${night ? "bg-foreground text-background" : "bg-card"}`}>
          <div className="mb-3 flex gap-2">
            <Button type="button" size="sm" variant={night ? "outline" : "default"} onClick={() => setNight(false)}>
              Tag
            </Button>
            <Button type="button" size="sm" variant={night ? "default" : "outline"} onClick={() => setNight(true)}>
              Nacht
            </Button>
          </div>
          {current?.fullUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={current.fullUrl} alt={current.alt ?? "Grundriss"} className="mx-auto max-h-80 object-contain" />
          ) : (
            <div className="border-current/30 mx-auto flex h-48 max-w-md items-center justify-center rounded-lg border border-dashed">
              Grundriss
            </div>
          )}
          <svg viewBox="0 0 320 48" className="mt-3 w-full" aria-hidden="true">
            <line x1="16" y1="24" x2="304" y2="24" stroke="currentColor" />
            <text x="160" y="18" textAnchor="middle" fontSize="12" fill="currentColor">
              {lengthCm ?? "–"} cm
            </text>
          </svg>
          <p className="text-sm tabular-nums" data-numeric>
            Breite {widthCm ?? "–"} cm · Innenstehhöhe {interiorHeightCm ?? "–"} cm · Bett {bedLengthCm ?? "–"} cm
          </p>
        </div>
      ) : null}
      <div className="border-border rounded-xl border p-3 text-sm">
        {video?.fullUrl ? (
          <video className="w-full rounded-lg" controls src={video.fullUrl} />
        ) : (
          <p className="text-muted-foreground">Video- und 360°-Aufnahmen erscheinen hier, sobald sie hinterlegt sind.</p>
        )}
      </div>
      <div className="flex flex-wrap gap-3 text-sm">
        <a href={`/api/vehicles/${vehicleId}/expose-pdf?slug=${slug}`}>Exposé PDF</a>
        <a href={`/api/vehicles/${vehicleId}/expose-pdf?slug=${slug}&kind=datenblatt`}>Datenblatt PDF</a>
      </div>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Bildergalerie"
        >
          <div className="max-h-full w-full max-w-5xl">
            {current?.fullUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={current.fullUrl} alt={current.alt ?? title} className="max-h-[80vh] w-full object-contain" />
            ) : null}
            <div className="mt-3 flex justify-between">
              <Button type="button" onClick={() => setIndex((value) => (value - 1 + Math.max(items.length, 1)) % Math.max(items.length, 1))}>
                Zurück
              </Button>
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                Schließen
              </Button>
              <Button type="button" onClick={() => setIndex((value) => (value + 1) % Math.max(items.length, 1))}>
                Weiter
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
