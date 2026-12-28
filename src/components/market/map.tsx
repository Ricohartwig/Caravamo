"use client";
import { MapPin } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

/** Karte erst nach Klick laden, vorher gehen keine Daten an OpenStreetMap. */
export function ClickMap({ lat, lng, label, address }: { lat: number; lng: number; label: string; address: string }) {
  const [show, setShow] = useState(false);
  const d = 0.02;
  return (
    <div className="overflow-hidden rounded-lg border">
      {show ? <iframe title={`Karte: ${label}`} src={`https://www.openstreetmap.org/export/embed.html?bbox=${lng - d * 1.6}%2C${lat - d}%2C${lng + d * 1.6}%2C${lat + d}&layer=mapnik&marker=${lat}%2C${lng}`} className="block aspect-[4/3] w-full" loading="lazy" /> : (
        <div className="grid aspect-[4/3] place-content-center justify-items-center gap-2 bg-muted px-5 text-center"><MapPin aria-hidden className="size-8 text-primary" /><Button variant="outline" size="sm" onClick={() => setShow(true)}>Karte laden</Button><p className="text-[0.92rem] text-muted-foreground">Dabei wird deine IP-Adresse an OpenStreetMap übertragen.</p></div>
      )}
      <a href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer" className="block px-4 py-2.5 font-medium underline underline-offset-4">Route planen</a>
    </div>
  );
}
