"use client";
import { ChevronLeft, ChevronRight, Expand, Play, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useCallback, useEffect, useState } from "react";
import type { Media } from "@/lib/types";
import { cn } from "@/lib/utils";

const LIBRARY = process.env.NEXT_PUBLIC_BUNNY_LIBRARY_ID ?? "";

/** Das Video lädt erst nach Klick, vorher gehen keine Daten an Bunny. */
function Video({ id }: { id: string }) {
  const [play, setPlay] = useState(false);
  if (play) return <iframe src={`https://iframe.mediadelivery.net/embed/${LIBRARY}/${id}?autoplay=true`} title="Rundgang-Video" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen className="h-full w-full" />;
  return (
    <button type="button" onClick={() => setPlay(true)} className="grid h-full w-full place-items-center bg-primary-dark px-6 text-center text-white">
      <span className="grid justify-items-center gap-3">
        <span className="grid size-16 place-items-center rounded-full bg-accent text-accent-foreground"><Play className="ml-1 size-7 fill-current" /></span>
        <span className="text-lg font-semibold">Rundgang-Video abspielen</span>
        <span className="text-[0.95rem] text-white/75">Beim Abspielen wird das Video von Bunny.net (EU) geladen.</span>
      </span>
    </button>
  );
}

export function Gallery({ media, name }: { media: Media[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const n = media.length;
  const go = useCallback((d: number) => setIndex((i) => (i + d + n) % n), [n]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go]);
  if (!n) return <div className="grid aspect-[16/10] place-items-center rounded-lg bg-muted text-muted-foreground">Noch keine Bilder</div>;
  const current = media[index];
  const alt = (i: number) => `${name}, Bild ${i + 1} von ${n}`;
  const arrow = "absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-background/95 text-primary hover:bg-background";
  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-muted">
        {current.kind === "video" ? <Video id={current.videoId!} /> : (
          <button type="button" onClick={() => setOpen(true)} className="h-full w-full" aria-label="Bild vergrößern">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.url} srcSet={current.url === current.thumb ? undefined : `${current.thumb} 720w, ${current.url} 1920w`} sizes="(min-width: 1024px) 55vw, 100vw" alt={alt(index)} fetchPriority="high" className="h-full w-full object-cover" />
          </button>
        )}
        {n > 1 && <>
          <button type="button" aria-label="Vorheriges Bild" onClick={() => go(-1)} className={cn(arrow, "left-3")}><ChevronLeft /></button>
          <button type="button" aria-label="Nächstes Bild" onClick={() => go(1)} className={cn(arrow, "right-3")}><ChevronRight /></button>
        </>}
        {current.kind === "image" && <span aria-hidden className="nums pointer-events-none absolute right-3 bottom-3 flex items-center gap-2 rounded-sm bg-primary-dark/80 px-2.5 py-1 text-white"><Expand className="size-4" />{index + 1} / {n}</span>}
      </div>
      {n > 1 && (
        <ul className="scrollbar-none mt-2.5 flex gap-2 overflow-x-auto p-0.5">
          {media.map((m, i) => (
            <li key={m.id} className="w-24 shrink-0 sm:w-28">
              <button type="button" onClick={() => setIndex(i)} aria-current={i === index} aria-label={m.kind === "video" ? "Video anzeigen" : `Bild ${i + 1} anzeigen`}
                className={cn("block aspect-[16/10] w-full overflow-hidden rounded-sm", i === index ? "outline-3 outline-primary" : "opacity-80 hover:opacity-100")}>
                {m.kind === "video" ? <span className="grid h-full place-items-center bg-primary-dark text-white"><Play className="fill-current" /></span>
                  /* eslint-disable-next-line @next/next/no-img-element */
                  : <img src={m.thumb} alt="" loading="lazy" className="h-full w-full object-cover" />}
              </button>
            </li>
          ))}
        </ul>
      )}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0d1a24]/95" />
          <Dialog.Content aria-describedby={undefined} className="fixed inset-0 z-50 flex flex-col text-white outline-none">
            <div className="flex items-center justify-between px-4 py-2">
              <Dialog.Title className="nums font-sans text-base font-medium">{name}, {index + 1} von {n}</Dialog.Title>
              <Dialog.Close aria-label="Schließen" className="grid size-12 place-items-center rounded-md hover:bg-white/10"><X /></Dialog.Close>
            </div>
            <div className="relative min-h-0 flex-1 px-2 pb-4">
              {current.kind === "video" ? <Video id={current.videoId!} />
                /* eslint-disable-next-line @next/next/no-img-element */
                : <img src={current.url} alt={alt(index)} className="h-full w-full object-contain" />}
              {n > 1 && <>
                <button type="button" aria-label="Vorheriges Bild" onClick={() => go(-1)} className={cn(arrow, "left-3")}><ChevronLeft /></button>
                <button type="button" aria-label="Nächstes Bild" onClick={() => go(1)} className={cn(arrow, "right-3")}><ChevronRight /></button>
              </>}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
