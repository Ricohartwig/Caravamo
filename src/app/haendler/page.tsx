import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { VerifiedMark } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDealers } from "@/lib/data/market";
import { plural } from "@/lib/format";
import { COUNTRIES, keysOf } from "@/lib/vehicle";

export const revalidate = 300;
export const metadata: Metadata = { title: "Wohnmobil-Händler in DE, AT und CH", description: "Händler für Wohnmobile und Wohnwagen mit Bestand, Öffnungszeiten und Kontakt.", alternates: { canonical: "/haendler" } };

export default async function Dealers() {
  const dealers = await getDealers();
  return (
    <div className="container-page py-8 lg:py-12">
      <Breadcrumbs items={[{ label: "Händler", href: "/haendler" }]} /><h1 className="mt-5 text-4xl">Händler</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">Bestand, Öffnungszeiten und Kontakt auf einen Blick. Das Prüfzeichen steht bei Betrieben, deren Firmendaten wir kontrolliert haben.</p>
      {dealers.length === 0 && <div className="mt-8 rounded-lg bg-muted px-6 py-12 text-center"><p className="font-display text-2xl font-semibold">Hier stehen bald die ersten Händler.</p><Button asChild className="mt-5"><Link href="/preise#haendler">Als Händler dabei sein</Link></Button></div>}
      {keysOf(COUNTRIES).filter((c) => dealers.some((d) => d.country === c)).map((c) => (
        <section key={c} className="mt-9"><h2 className="text-2xl">{COUNTRIES[c]}</h2>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2">
            {dealers.filter((d) => d.country === c).map((d) => (
              <li key={d.id}><Link href={`/haendler/${d.slug}`} className="grid h-full grid-cols-[4rem_1fr] gap-4 rounded-lg border p-4 hover:border-input hover:bg-muted">
                <span className="grid size-16 place-items-center overflow-hidden rounded-md bg-primary font-display text-2xl font-semibold text-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {d.logoUrl ? <img src={d.logoUrl} alt="" className="h-full w-full bg-white object-contain" /> : d.name.slice(0, 1)}
                </span>
                <span><span className="font-display text-xl font-semibold">{d.name}</span><span className="block text-muted-foreground">{d.postalCode} {d.city}</span><span className="block">{plural(d.stock, "Fahrzeug", "Fahrzeuge")}</span>{d.verification === "verified" && <VerifiedMark className="mt-1" />}</span>
              </Link></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
