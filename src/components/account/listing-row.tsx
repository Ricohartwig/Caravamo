"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteListing, setListingStatus } from "@/actions/account";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { day, isTop, money } from "@/lib/format";
import type { Listing } from "@/lib/types";
import { PurchaseButton } from "./purchase-button";

const STATUS = { draft: ["Entwurf", "neutral"], active: ["Online", "success"], paused: ["Pausiert", "warning"], expired: ["Abgelaufen", "danger"], sold: ["Verkauft", "neutral"] } as const;

export function ListingRow({ listing: l, now }: { listing: Listing; now: number }) {
  const [pending, start] = useTransition();
  const [confirm, setConfirm] = useState(false);
  const run = (fn: () => Promise<{ ok: boolean; message?: string }>) => start(async () => { const r = await fn(); if (r.ok) { toast.success(r.message ?? "Gespeichert."); setConfirm(false); } else toast.error(r.message); });
  const [label, tone] = STATUS[l.status];
  const image = l.media.find((m) => m.kind === "image");
  const paid = Boolean(l.expiresAt && new Date(l.expiresAt).getTime() > now);
  const name = [l.make, l.model].filter(Boolean).join(" ") || "Neuer Entwurf";
  return (
    <li className="grid gap-x-5 gap-y-3 border-b py-5 sm:grid-cols-[9.5rem_minmax(0,1fr)]">
      <div className="aspect-[16/10] overflow-hidden rounded-md bg-muted max-sm:w-40">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {image && <img src={image.thumb} alt="" className="h-full w-full object-cover" />}
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h2 className="text-xl">{l.status === "active" ? <Link href={`/fahrzeug/${l.slug}`} className="hover:underline">{name}</Link> : name}</h2>
          <Badge tone={tone}>{label}</Badge>{isTop(l) && <Badge tone="accent">Top bis {day(l.topUntil!)}</Badge>}
        </div>
        <p className="nums mt-1 text-muted-foreground">{l.price !== null ? money(l.price, l.currency) : "Noch kein Preis"}{l.expiresAt && l.status !== "sold" && `, ${paid ? "läuft bis" : "abgelaufen am"} ${day(l.expiresAt)}`}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm"><Link href={`/konto/inserate/${l.id}`}>Bearbeiten</Link></Button>
          {l.status === "active" && <><Button variant="outline" size="sm" disabled={pending} onClick={() => run(() => setListingStatus(l.id, "paused"))}>Pausieren</Button><Button variant="outline" size="sm" disabled={pending} onClick={() => run(() => setListingStatus(l.id, "sold"))}>Als verkauft markieren</Button>{!isTop(l) && <PurchaseButton listingId={l.id} purchase="top" seller={l.sellerType} label="Nach oben bringen" />}</>}
          {l.status === "paused" && (l.sellerType === "dealer" || paid) && <Button size="sm" disabled={pending} onClick={() => run(() => setListingStatus(l.id, "active"))}>Wieder online stellen</Button>}
          {(l.status === "expired" || (l.status === "active" && paid)) && <PurchaseButton listingId={l.id} purchase="inserat" seller={l.sellerType} label={l.status === "expired" ? "Für 30 Tage reaktivieren" : "Verlängern"} />}
          <Sheet open={confirm} onOpenChange={setConfirm}>
            <SheetTrigger asChild><Button variant="ghost" size="sm" className="text-destructive">Löschen</Button></SheetTrigger>
            <SheetContent title="Inserat löschen?" footer={<div className="grid grid-cols-2 gap-2"><SheetClose asChild><Button variant="outline">Behalten</Button></SheetClose><Button variant="destructive" disabled={pending} onClick={() => run(() => deleteListing(l.id))}>Endgültig löschen</Button></div>}>
              <p>{name} wird mit allen Bildern gelöscht. Das lässt sich nicht rückgängig machen. {paid && "Die restliche bezahlte Laufzeit verfällt."}</p>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </li>
  );
}
