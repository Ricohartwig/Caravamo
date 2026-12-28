import Link from "next/link";
import { JsonLd } from "@/components/layout/json-ld";
import { Button } from "@/components/ui/button";
import { SITE_URL } from "@/lib/env";
import { searchHref, type Filters } from "@/lib/filters";
import type { Listing } from "@/lib/types";
import { ListingCard } from "./listing-card";

/** Bestand auf Themen- und Markenseiten mit Übergang in die volle Suche. */
export function Results({ items, total, filter, empty, heading }: { items: Listing[]; total: number; filter: Partial<Filters>; empty: string; heading?: "h2" | "h3" }) {
  if (!items.length) return (
    <div className="rounded-lg bg-muted px-6 py-10 text-center"><p className="font-display text-2xl font-semibold">{empty}</p><p className="mx-auto mt-2 max-w-md text-muted-foreground">Neue Fahrzeuge erscheinen hier automatisch. Schau dir solange den gesamten Bestand an.</p><Button asChild className="mt-5"><Link href="/suche">Alle Fahrzeuge ansehen</Link></Button></div>
  );
  return (
    <>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((l, i) => <li key={l.id}><ListingCard listing={l} eager={i < 3} heading={heading} /></li>)}</ul>
      <div className="mt-6"><Button asChild variant={total > items.length ? "default" : "outline"}><Link href={searchHref(filter)}>{total > items.length ? `Alle ${total.toLocaleString("de-DE")} Fahrzeuge ansehen` : "Ergebnisse filtern"}</Link></Button></div>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", numberOfItems: items.length, itemListElement: items.map((l, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/fahrzeug/${l.slug}`, name: `${l.make} ${l.model}` })) }} />
    </>
  );
}
