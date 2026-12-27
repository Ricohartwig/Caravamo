"use client";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Media } from "@/lib/types";
import { cn } from "@/lib/utils";

/** 16:10-Galerie in der Karte: wischen auf dem Handy, Pfeile mit der Maus. */
export function CardGallery({ media, href, alt, eager }: { media: Media[]; href: string; alt: string; eager?: boolean }) {
  const images = media.filter((m) => m.kind === "image").slice(0, 8);
  const hasVideo = media.some((m) => m.kind === "video");
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const go = (delta: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: (index + delta) * el.clientWidth, behavior: "smooth" });
  };
  return (
    <div className="group/gallery relative aspect-[16/10] overflow-hidden bg-muted">
      <div ref={track} className="scrollbar-none flex h-full snap-x snap-mandatory overflow-x-auto" onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {images.length === 0 && <div className="grid w-full place-items-center text-muted-foreground">Noch keine Bilder</div>}
        {images.map((m, i) => (
          <Link key={m.id} href={href} tabIndex={-1} aria-hidden={i > 0} className="relative h-full w-full shrink-0 snap-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- Bilder sind bereits verkleinert, Vercel-Bildoptimierung wäre kostenpflichtig */}
            <img src={m.thumb} alt={i === 0 ? alt : ""} loading={eager && i === 0 ? "eager" : "lazy"} decoding="async" className="h-full w-full object-cover" />
          </Link>
        ))}
      </div>
      {images.length > 1 && (
        <>
          {[{ d: -1, Icon: ChevronLeft, side: "left-2", label: "Vorheriges Bild", off: index === 0 }, { d: 1, Icon: ChevronRight, side: "right-2", label: "Nächstes Bild", off: index >= images.length - 1 }].map(({ d, Icon, side, label, off }) => (
            <button key={d} type="button" aria-label={label} disabled={off} onClick={() => go(d)}
              className={cn("absolute top-1/2 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-background/95 text-primary opacity-0 transition-opacity group-hover/gallery:opacity-100 focus-visible:opacity-100 disabled:invisible md:grid", side)}>
              <Icon className="size-5" />
            </button>
          ))}
          <span aria-hidden className="nums absolute right-2 bottom-2 flex items-center gap-1.5 rounded-sm bg-primary-dark/80 px-2 py-0.5 text-sm text-white">
            {hasVideo && <Play className="size-3.5 fill-current" />}{index + 1} / {images.length}
          </span>
        </>
      )}
    </div>
  );
}
