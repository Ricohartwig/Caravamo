import { BadgeCheck, MapPin } from "lucide-react";
import Link from "next/link";
import { isTop, metres, money, monthYear, num, tonnes, convert } from "@/lib/format";
import type { Listing } from "@/lib/types";
import type { Currency } from "@/lib/vehicle";
import { CardGallery } from "./card-gallery";
import { FavoriteButton } from "./favorites";

/** Die fünf Angaben, nach denen Camper zuerst fragen. */
export function keySpecs(l: Listing) {
  return [
    l.condition === "neu" ? { label: "Zustand", value: "Neu" } : l.firstRegistration && { label: "Erstzulassung", value: `EZ ${monthYear(l.firstRegistration)}` },
    l.mileageKm !== null && { label: "Kilometerstand", value: `${num(l.mileageKm)} km` },
    l.sleeps && { label: "Schlafplätze", value: l.sleeps === 1 ? "1 Schlafplatz" : `${l.sleeps} Schlafplätze` },
    l.gvwKg && { label: "Zulässiges Gesamtgewicht", value: tonnes(l.gvwKg) },
    l.lengthCm && { label: "Länge", value: metres(l.lengthCm) },
  ].filter(Boolean) as { label: string; value: string }[];
}

export function priceNote(l: Pick<Listing, "vatDeductible" | "sellerType" | "negotiable">) {
  const vat = l.vatDeductible ? "inkl. MwSt., ausweisbar" : l.sellerType === "dealer" ? "inkl. MwSt., nicht ausweisbar" : "Privatverkauf";
  return l.negotiable ? `${vat}, verhandelbar` : vat;
}

export function ListingCard({ listing: l, eager, currency, eurPerChf = 1, heading: H = "h3" }: { listing: Listing; eager?: boolean; currency?: Currency; eurPerChf?: number; heading?: "h2" | "h3" }) {
  const href = `/fahrzeug/${l.slug}`;
  const name = `${l.make} ${l.model}`;
  const showConverted = currency && l.price !== null && currency !== l.currency;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border bg-card transition-colors hover:border-input">
      <div className="relative">
        <CardGallery media={l.media} href={href} alt={`${name}, Außenansicht`} eager={eager} />
        {isTop(l) && <span className="absolute top-0 left-3 rounded-b-sm bg-accent px-2.5 pt-1.5 pb-1 text-sm font-semibold text-accent-foreground">Top-Inserat</span>}
        <FavoriteButton id={l.id} name={name} className="absolute top-2 right-2" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <H className="text-[1.35rem]"><Link href={href} className="hover:underline hover:decoration-2 hover:underline-offset-4">{name}</Link></H>
        <p className="mt-1 line-clamp-1 text-muted-foreground">{l.title}</p>
        <p className="mt-3 flex flex-wrap items-baseline gap-x-2.5">
          <span className="nums font-display text-[1.7rem] leading-none font-semibold">{l.price !== null ? money(l.price, l.currency) : "Preis fehlt"}</span>
          {showConverted && <span className="nums text-muted-foreground">ca. {money(convert(l.price!, l.currency, currency, eurPerChf), currency)}</span>}
        </p>
        <p className="mt-1 text-[0.95rem] text-muted-foreground">{priceNote(l)}</p>
        <ul className="mt-3.5 flex flex-wrap gap-1.5">
          {keySpecs(l).map((s) => (
            <li key={s.label} className="nums rounded-sm bg-muted px-2 py-0.5 text-[0.95rem] whitespace-nowrap"><span className="sr-only">{s.label}: </span>{s.value}</li>
          ))}
        </ul>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-[0.95rem]">
          <span className="flex min-w-0 items-center gap-1">
            {l.dealer?.verification === "verified" && <BadgeCheck className="size-[1.15em] shrink-0 text-success" aria-label="Geprüfter Händler" />}
            <span className="truncate">{l.dealer ? l.dealer.name : "Von privat"}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1 text-muted-foreground">
            <MapPin aria-hidden className="size-4" />
            {l.city.split(",")[0]}{l.distanceKm != null && `, ${Math.round(l.distanceKm)} km`}
          </span>
        </div>
      </div>
    </article>
  );
}
