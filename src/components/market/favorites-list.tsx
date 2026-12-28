"use client";
import { Heart } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Listing } from "@/lib/types";
import { useFavorites } from "./favorites";
import { ListingCard } from "./listing-card";

export function FavoritesList() {
  const { ids, ready } = useFavorites();
  const [items, setItems] = useState<Listing[] | null>(null);
  const [failed, setFailed] = useState(false);
  const key = ids.join(",");
  useEffect(() => {
    if (!ready || !key) return;
    let alive = true;
    fetch(`/api/inserate?ids=${key}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => { if (alive) { setItems(d.items); setFailed(false); } }).catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, [key, ready]);
  if (ready && !ids.length) return (
    <div className="mt-8 rounded-lg bg-muted px-6 py-12 text-center"><Heart aria-hidden className="mx-auto size-10 text-muted-foreground" /><p className="mt-3 font-display text-2xl font-semibold">Noch nichts gemerkt</p><p className="mx-auto mt-2 max-w-md text-muted-foreground">Tippe bei einem Fahrzeug auf das Herz, dann findest du es hier wieder. Ein Konto brauchst du dafür nicht.</p><Button asChild className="mt-5"><Link href="/suche">Fahrzeuge ansehen</Link></Button></div>
  );
  if (failed) return <p className="mt-8">Die Merkliste lässt sich gerade nicht laden. Bitte lade die Seite neu.</p>;
  if (!ready || !items) return <p role="status" className="mt-8 text-muted-foreground">Merkliste wird geladen</p>;
  const visible = items.filter((l) => ids.includes(l.id)), gone = ids.length - visible.length;
  return <>{gone > 0 && <p className="mt-4 text-muted-foreground">{gone === 1 ? "Ein gemerktes Fahrzeug ist" : `${gone} gemerkte Fahrzeuge sind`} nicht mehr online.</p>}<ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visible.map((l) => <li key={l.id}><ListingCard listing={l} heading="h2" /></li>)}</ul></>;
}
