import Link from "next/link";
import { ListingCard } from "@/components/market/listing-card";
import { Button } from "@/components/ui/button";
import { searchListings } from "@/lib/data/market";
import { parseFilters } from "@/lib/filters";

export default async function NotFound() {
  const { items } = await searchListings(parseFilters({ sort: "neu" }), { limit: 3 });
  return (
    <div className="container-page py-12"><h1 className="text-4xl">Dieses Fahrzeug ist nicht mehr online</h1><p className="mt-3 max-w-xl text-lg text-muted-foreground">Es wurde wahrscheinlich verkauft oder das Inserat ist abgelaufen. Vielleicht passt eines der neuesten Fahrzeuge.</p><Button asChild className="mt-5"><Link href="/suche">Zur Suche</Link></Button>
      <ul className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((l) => <li key={l.id}><ListingCard listing={l} heading="h2" /></li>)}</ul></div>
  );
}
