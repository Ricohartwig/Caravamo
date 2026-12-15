import Link from "next/link";
import { ArrowRight, MapPin, Phone, Star } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { InquiryForm } from "@/components/account/InquiryForm";
import type { CardMarks } from "@/lib/account";
import type { PublicDealer } from "@/lib/dealers";
import { formatPrice } from "@/lib/format";
import { isMailConfigured } from "@/lib/mail";

export function ListingSidebar({
  listing,
  dealer,
  viewerId,
  marks,
}: {
  listing: {
    id: string;
    price: number;
    priceTax: string | null;
    sellerName: string;
    sellerKind: string;
    sellerPlace: string | null;
    sellerAbout: string | null;
    sellerHref: string | null;
    sellerId: string;
  };
  dealer: PublicDealer | null;
  viewerId: string | null;
  marks: CardMarks;
}) {
  const financeHint = Math.max(99, Math.round(listing.price / 120));
  const ownListing = viewerId !== null && viewerId === listing.sellerId;
  const phone = dealer?.phone ?? null;
  const address =
    dealer != null
      ? [dealer.street, [dealer.postalCode, dealer.city].filter(Boolean).join(" ")].filter(Boolean).join(", ")
      : listing.sellerPlace;
  const offersFinance = dealer?.services.some((service) => service.id === "finanzierung") ?? false;
  const netHint = netFromGross(listing.price, listing.priceTax);

  return (
    <aside className="min-w-0 space-y-3 lg:sticky lg:top-24">
      <section className="rounded-xl border border-line bg-card p-3.5 shadow-[0_1px_2px_rgba(15,26,22,0.04)] sm:p-4">
        <p className="font-display text-2xl font-semibold tracking-tight break-words text-ink sm:text-3xl">
          {formatPrice(listing.price)}
        </p>
        <p className="mt-1.5 text-sm text-muted">
          {priceTaxLine(listing.priceTax, netHint)}
        </p>
        <p className="mt-3 text-sm text-ink">
          Finanzierung ab{" "}
          <span className="font-semibold">{financeHint.toLocaleString("de-DE")} € / mtl.</span>
        </p>
        {offersFinance ? (
          <a href="#finanzierung" className="mt-1 inline-flex text-sm font-semibold text-pine hover:underline">
            Finanzierung berechnen
          </a>
        ) : (
          <p className="mt-1 text-xs text-muted">Beispielrechnung ohne Zusage, abhängig vom Anbieter.</p>
        )}
      </section>

      <section className="rounded-xl border border-line bg-card p-3.5 shadow-[0_1px_2px_rgba(15,26,22,0.04)] sm:p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold tracking-tight break-words">
              {listing.sellerHref ? (
                <Link href={listing.sellerHref} className="hover:underline">
                  {listing.sellerName}
                </Link>
              ) : (
                listing.sellerName
              )}
            </h2>
            <p className="mt-0.5 text-sm text-muted">{listing.sellerKind}</p>
          </div>
          {dealer?.verified ? (
            <p className="inline-flex shrink-0 items-center gap-1 rounded-full bg-pine/10 px-2 py-1 text-xs font-semibold text-pine">
              <Star aria-hidden="true" className="size-3.5 fill-current" />
              Verifiziert
            </p>
          ) : null}
        </div>

        {address ? (
          <div className="mt-3">
            <p className="text-[0.7rem] font-medium tracking-wide text-muted uppercase">Standort</p>
            <p className="mt-1 flex items-start gap-2 text-sm leading-6 text-ink">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-pine" />
              <span>{address}</span>
            </p>
          </div>
        ) : null}

        {phone ? (
          <p className="mt-2">
            <a
              href={`tel:${phone.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-pine hover:underline"
            >
              <Phone aria-hidden="true" className="size-4" />
              {phone}
            </a>
          </p>
        ) : null}

        {ownListing ? (
          <p className="mt-5 text-sm leading-6 text-muted">
            Das ist dein Inserat. Anfragen dazu findest du im{" "}
            <Link href="/dashboard/anfragen" className="font-semibold text-pine hover:underline">
              Konto
            </Link>
            .
          </p>
        ) : (
          <div className="mt-5 space-y-2.5">
            <a href="#nachricht" className="btn-primary h-12 w-full">
              Nachricht senden
              <ArrowRight aria-hidden="true" className="size-4" />
            </a>
            <a href="#nachricht" className="btn-secondary h-12 w-full">
              Besichtigung anfragen
            </a>
            {phone ? (
              <a href={`tel:${phone.replace(/\s+/g, "")}`} className="btn-secondary h-12 w-full">
                Anrufen
              </a>
            ) : null}
          </div>
        )}

        {!ownListing ? (
          <div id="nachricht" className="scroll-mt-28 border-t border-line pt-1">
            {viewerId ? (
              <InquiryForm vehicleId={listing.id} mailReady={isMailConfigured()} />
            ) : (
              <>
                <ContactForm vehicleId={listing.id} />
                <Link
                  href={`/login?next=${encodeURIComponent(marks.returnTo)}`}
                  className="mt-3 inline-flex text-sm font-medium text-pine hover:underline"
                >
                  Mit Konto anfragen
                </Link>
              </>
            )}
          </div>
        ) : null}
      </section>

      {offersFinance ? (
        <section id="finanzierung" className="scroll-mt-28 rounded-xl border border-line bg-card p-4 shadow-[0_1px_2px_rgba(15,26,22,0.04)] sm:p-5">
          <h2 className="font-display text-lg font-semibold tracking-tight">Deine Wunschfinanzierung</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Ab ca. {financeHint.toLocaleString("de-DE")} € monatlich bei langer Laufzeit. Konditionen und Anzahlung
            klärst du direkt mit {listing.sellerName}.
          </p>
          <a href="#nachricht" className="btn-secondary mt-4 h-11 w-full">
            Finanzierung anfragen
          </a>
        </section>
      ) : null}
    </aside>
  );
}

function priceTaxLine(priceTax: string | null, netHint: number | null): string {
  if (priceTax === "Brutto" && netHint !== null) {
    return `inkl. MwSt. · Netto ca. ${formatPrice(netHint)}`;
  }
  if (priceTax === "Netto") {
    return "Preisangabe Netto · zzgl. MwSt. möglich";
  }
  if (priceTax) {
    return priceTax;
  }
  return "Preis nach Absprache mit dem Anbieter";
}

function netFromGross(price: number, priceTax: string | null): number | null {
  if (priceTax !== "Brutto" || price <= 0) {
    return null;
  }
  return Math.round(price / 1.19);
}
