"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import "leaflet/dist/leaflet.css";
import { Button } from "@/components/ui/button";
import { readConsent, writeConsent } from "@/components/consent/cookie-banner";
import type { SearchHit, SearchResult } from "@/lib/search/query-builder";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("caravamo-consent", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener("caravamo-consent", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function SearchMap({
  items,
  route,
}: {
  items: SearchHit[];
  route: SearchResult["route"];
}) {
  const allowed = useSyncExternalStore(
    subscribe,
    () => readConsent().maps,
    () => false,
  );
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!allowed || !mapRef.current) return;
    let cancelled = false;
    let map: import("leaflet").Map | null = null;

    async function mount() {
      const L = await import("leaflet");
      if (cancelled || !mapRef.current) return;
      map = L.map(mapRef.current).setView([51.16, 10.45], 6);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
      }).addTo(map);

      const points = items.filter((item) => item.lat != null && item.lng != null);
      const buckets = new Map<string, SearchHit[]>();
      for (const item of points) {
        const key = `${item.lat?.toFixed(1)}:${item.lng?.toFixed(1)}`;
        buckets.set(key, [...(buckets.get(key) ?? []), item]);
      }
      for (const group of buckets.values()) {
        const first = group[0];
        if (!first?.lat || !first.lng) continue;
        L.marker([first.lat, first.lng], {
          icon: L.divIcon({
            className: "",
            html: `<span style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:999px;background:#1f4d3a;color:#fff;font:600 12px sans-serif">${group.length}</span>`,
            iconSize: [28, 28],
            iconAnchor: [14, 14],
          }),
        })
          .bindPopup(
            group.length > 1
              ? `${group.length} Fahrzeuge`
              : `${first.title}`,
          )
          .addTo(map);
      }
      if (route) {
        L.polyline(
          [
            [route.from.lat, route.from.lng],
            [route.to.lat, route.to.lng],
          ],
          { color: "#a33e1c", weight: 4 },
        ).addTo(map);
      }
    }

    void mount();
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [allowed, items, route]);

  if (!allowed) {
    return (
      <div className="border-border bg-muted rounded-xl border p-6">
        <p className="font-medium">Kartenansicht</p>
        <p className="text-muted-foreground mt-2 text-sm">
          OpenStreetMap-Kacheln laden erst nach einem zweiten Klick.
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

  return (
    <div
      ref={mapRef}
      className="border-border h-[32rem] w-full rounded-xl border"
      aria-label="Ergebniskarte"
    />
  );
}
