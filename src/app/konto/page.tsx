import Link from "next/link";
import { ListingRow } from "@/components/account/listing-row";
import { Notice } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getPlan } from "@/config/plans";
import { getMyListings, hasActivePlan, requireAccount } from "@/lib/data/account";
import { plural } from "@/lib/format";

const currentTime = () => Date.now();

export default async function MyListings({ searchParams }: { searchParams: Promise<{ zahlung?: string }> }) {
  const [account, listings, { zahlung }] = await Promise.all([requireAccount(), getMyListings(), searchParams]);
  const plan = hasActivePlan(account) ? getPlan(account.subscription!.plan) : null;
  const used = listings.filter((l) => l.status === "active" && !l.expiresAt).length;
  const now = currentTime();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-4xl">Inserate</h1><Button asChild variant="accent"><Link href="/konto/inserate/neu">Fahrzeug inserieren</Link></Button></div>
      {zahlung === "ok" && <Notice tone="success" title="Danke, deine Zahlung ist eingegangen." className="mt-5">Die Freischaltung dauert meist nur ein paar Sekunden. Lade die Seite neu, falls der Status noch nicht stimmt.</Notice>}
      {account.dealer && (plan ? (
        <div className="mt-5 rounded-md bg-muted px-4 py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2"><span><strong className="nums font-semibold">{used} von {plan.vehicles}</strong> Fahrzeugen in deinem Paket sind online</span><Link href="/konto/abo" className="font-medium underline underline-offset-4">Paket ändern</Link></div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-border" role="presentation"><div className="h-full bg-primary" style={{ width: `${Math.min(100, (used / plan.vehicles) * 100)}%` }} /></div>
        </div>
      ) : <Notice title="Du hast noch kein Händler-Paket." className="mt-5">Entwürfe kannst du schon anlegen. Zum Veröffentlichen brauchst du ein <Link href="/konto/abo" className="font-medium underline underline-offset-4">Paket</Link> oder ein Einzelinserat.</Notice>)}
      {listings.length === 0 ? (
        <div className="mt-8 rounded-lg bg-muted px-6 py-12 text-center"><p className="font-display text-2xl font-semibold">Noch kein Fahrzeug angelegt</p><p className="mx-auto mt-2 max-w-md text-muted-foreground">Halte Fahrzeugschein und ein paar Bilder bereit. Du kannst jederzeit unterbrechen, der Entwurf bleibt gespeichert.</p><Button asChild className="mt-5"><Link href="/konto/inserate/neu">Ersten Entwurf anlegen</Link></Button></div>
      ) : <><p className="sr-only">{plural(listings.length, "Inserat", "Inserate")}</p><ul className="mt-3">{listings.map((l) => <ListingRow key={l.id} listing={l} now={now} />)}</ul></>}
    </>
  );
}
