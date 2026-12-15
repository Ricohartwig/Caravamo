import Link from "next/link";
import { ArrowLeft, Check, MapPin } from "lucide-react";
import { SavedCount } from "@/components/account/SavedCount";
import { VehicleActions } from "@/components/account/VehicleActions";
import { DealerOnListing } from "@/components/DealerOnListing";
import { ListingFacts } from "@/components/ListingFacts";
import { ListingFeatureTabs } from "@/components/ListingFeatureTabs";
import { buildFeatureTabs } from "@/lib/listing-feature-tabs";
import { ListingShare } from "@/components/ListingShare";
import { ListingSidebar } from "@/components/ListingSidebar";
import { ListingTechGrid } from "@/components/ListingTechGrid";
import { OfferRail } from "@/components/OfferRail";
import { PhotoGallery } from "@/components/PhotoGallery";
import { VehicleCard } from "@/components/VehicleCard";
import { VehiclePlaceholder } from "@/components/VehiclePlaceholder";
import { marksFor, type CardMarks } from "@/lib/account";
import type { PublicDealer } from "@/lib/dealers";
import { isPublicListing } from "@/lib/listing-payment";
import { listingStand } from "@/lib/listing-state";
import type { OfferCard, PublishedListing } from "@/lib/published-listings";

export function PublishedExpose({
  listing,
  viewerId,
  marks,
  savedCount = null,
  dealer = null,
  otherOffers = [],
  similarOffers = [],
  library = null,
}: {
  listing: PublishedListing;
  viewerId: string | null;
  marks: CardMarks;
  savedCount?: number | null;
  dealer?: PublicDealer | null;
  otherOffers?: OfferCard[];
  similarOffers?: OfferCard[];
  library?: { signedIn: boolean; favorites: Set<string>; comparisons: Set<string>; returnTo: string } | null;
}) {
  const status = typeof listing.values.status === "string" ? listing.values.status : "aktiv";
  const publishedUntil = typeof listing.values.published_until === "string" ? listing.values.published_until : null;
  const statusBadge = exposeBadge(status, publishedUntil);
  const badges = listingBadges(listing, dealer);
  const subtitle = specSubtitle(listing);
  const featureTabs = buildFeatureTabs(listing.values);
  const standort = listingStandort(listing, dealer);
  const path = `/fahrzeug/${listing.id}`;

  return (
    <article className="page-shell py-4 sm:py-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Brotkrumen" className="text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <li>
              <Link href="/" className="hover:text-ink hover:underline">
                Startseite
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li>
              <Link
                href={`/suche?type=${encodeURIComponent(listing.type)}`}
                className="hover:text-ink hover:underline"
              >
                {listing.type}
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li>
              <Link
                href={`/suche?brand=${encodeURIComponent(listing.brand)}`}
                className="hover:text-ink hover:underline"
              >
                {listing.brand}
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li className="max-w-[14rem] truncate font-medium text-ink sm:max-w-xs">{listing.title}</li>
          </ol>
        </nav>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
          <Link href="/suche" className="inline-flex items-center gap-1.5 font-medium text-muted hover:text-ink">
            <ArrowLeft aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
            Zurück zur Suche
          </Link>
          <ListingShare title={listing.title} path={path} variant="utility" />
          <VehicleActions vehicleId={listing.id} marks={marks} variant="utility" />
        </div>
      </div>

      <header className="mt-3 motion-rise">
        <div className="flex flex-wrap items-start gap-2">
          <h1 className="min-w-0 flex-1 basis-full font-display text-xl font-semibold tracking-tight break-words text-ink sm:basis-auto sm:text-2xl lg:text-[1.75rem]">
            {listing.title}
          </h1>
          {statusBadge ? (
            <p className="mt-0.5 shrink-0 rounded-md bg-copper-dark px-2.5 py-1 text-[0.65rem] font-bold tracking-[0.06em] text-foam uppercase">
              {statusBadge}
            </p>
          ) : null}
        </div>
        {subtitle ? <p className="mt-1.5 text-sm leading-5 text-muted sm:text-[0.95rem] sm:leading-6">{subtitle}</p> : null}
        {badges.length > 0 ? (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {badges.map((badge) => (
              <li
                key={badge.label}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  badge.tone === "copper"
                    ? "bg-copper-dark text-foam"
                    : "border border-pine/20 bg-pine/10 text-pine"
                }`}
              >
                {badge.tone === "pine" ? <Check aria-hidden="true" className="size-3.5" strokeWidth={2.5} /> : null}
                {badge.label}
              </li>
            ))}
          </ul>
        ) : null}
        {savedCount !== null ? (
          <div className="mt-2">
            <SavedCount count={savedCount} />
          </div>
        ) : null}
      </header>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="contents">
          <div className="order-1 min-w-0 motion-rise-delay">
            {listing.imageUrls.length > 0 ? (
              <PhotoGallery title={listing.title} urls={listing.imageUrls} galleryId={listing.id} />
            ) : (
              <VehiclePlaceholder title={listing.title} type={listing.type} tone={0} label="Front" />
            )}
          </div>

          <div className="order-2 lg:order-none lg:col-start-2 lg:row-span-5">
            <ListingSidebar listing={listing} dealer={dealer} viewerId={viewerId} marks={marks} />
          </div>

          <div className="order-3 min-w-0">
            <ListingTechGrid values={listing.values} />
          </div>

          <div className="order-4 min-w-0 grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <ListingFeatureTabs tabs={featureTabs} />
            {listing.description ? (
              <section className="min-w-0">
                <h2 className="font-display text-lg font-semibold tracking-tight">Beschreibung des Anbieters</h2>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[0.95rem] text-ink/90">
                  {listing.description}
                </p>
              </section>
            ) : null}
          </div>

          <div className="order-5 min-w-0">
            <ListingFacts values={listing.values} />
          </div>

          {standort ? (
            <section className="order-6 min-w-0 border-t border-line pt-4">
              <h2 className="font-display text-lg font-semibold tracking-tight">Standort</h2>
              <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-ink sm:text-[0.95rem]">
                <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-pine" strokeWidth={1.75} />
                <span>{standort}</span>
              </p>
            </section>
          ) : null}
        </div>
      </div>

      {dealer ? <DealerOnListing dealer={dealer} /> : null}

      {otherOffers.length > 0 ? (
        <OfferRail
          id={`angebote-${listing.id}`}
          title={listing.sellerKind === "Händler" ? "Weitere Fahrzeuge dieses Händlers" : "Weitere Fahrzeuge dieses Anbieters"}
          aside={
            listing.sellerHref ? (
              <Link href={listing.sellerHref} className="text-sm font-semibold text-pine hover:underline">
                Alle ansehen
              </Link>
            ) : null
          }
        >
          {otherOffers.map((offer) => (
            <li key={offer.id} className="w-72 shrink-0 snap-start">
              <VehicleCard
                vehicle={offer}
                marks={
                  library
                    ? marksFor(offer.id, library)
                    : { signedIn: false, saved: false, compared: false, returnTo: path }
                }
              />
            </li>
          ))}
        </OfferRail>
      ) : null}

      {similarOffers.length > 0 ? (
        <OfferRail id={`aehnlich-${listing.id}`} title="Ähnliche Fahrzeuge">
          {similarOffers.map((offer) => (
            <li key={offer.id} className="w-72 shrink-0 snap-start">
              <VehicleCard
                vehicle={offer}
                marks={
                  library
                    ? marksFor(offer.id, library)
                    : { signedIn: false, saved: false, compared: false, returnTo: path }
                }
              />
            </li>
          ))}
        </OfferRail>
      ) : null}
    </article>
  );
}

function exposeBadge(status: string, publishedUntil: string | null): string | null {
  if (isPublicListing(status, publishedUntil)) {
    return null;
  }

  const stand = listingStand(status, publishedUntil);
  if (stand === "inaktiv") {
    return "Pausiert";
  }
  if (stand === "verkauft") {
    return "Verkauft";
  }
  if (stand === "abgelaufen") {
    return "Abgelaufen";
  }
  return "Entwurf";
}

function listingBadges(
  listing: PublishedListing,
  dealer: PublicDealer | null,
): Array<{ label: string; tone: "copper" | "pine" }> {
  const badges: Array<{ label: string; tone: "copper" | "pine" }> = [];
  const condition = typeof listing.values.condition === "string" ? listing.values.condition : null;

  if (condition === "Neu" || condition === "Vorführfahrzeug") {
    badges.push({ label: condition.toUpperCase(), tone: "copper" });
  } else if (condition === "Gebraucht" || condition === "Beschädigt") {
    badges.push({ label: condition, tone: "pine" });
  }
  if (listing.priceTax === "Brutto") {
    badges.push({ label: "MwSt. ausweisbar", tone: "pine" });
  }
  if (listing.values.service_record === true) {
    badges.push({ label: "Scheckheftgepflegt", tone: "pine" });
  }
  if (dealer?.verified) {
    badges.push({ label: "Händler verifiziert", tone: "pine" });
  }
  if (typeof listing.values.availability === "string" && listing.values.availability.trim()) {
    badges.push({ label: listing.values.availability, tone: "pine" });
  }

  return badges.slice(0, 5);
}

function specSubtitle(listing: PublishedListing): string | null {
  const values = listing.values;
  const parts = [
    typeof values.chassis === "string" ? values.chassis.trim() : null,
    typeof values.body_type === "string" ? values.body_type.trim() : null,
    typeof values.sleeping_places === "number" ? `${values.sleeping_places} Schlafplätze` : null,
    typeof values.belted_seats === "number" ? `${values.belted_seats} Sitzplätze` : null,
    typeof values.transmission === "string" ? values.transmission.trim() : null,
    typeof values.fuel === "string" ? values.fuel.trim() : null,
    typeof values.power_ps === "number" ? `${values.power_ps} PS` : null,
    listing.type,
  ].filter((part): part is string => Boolean(part && part.length > 0));

  const unique = [...new Set(parts)];
  return unique.length > 0 ? unique.join(" · ") : null;
}

function listingStandort(listing: PublishedListing, dealer: PublicDealer | null): string | null {
  if (dealer) {
    const address = [dealer.street, [dealer.postalCode, dealer.city].filter(Boolean).join(" ")]
      .filter((line): line is string => Boolean(line && line.trim()))
      .join(", ");
    if (address) {
      return address;
    }
  }

  if (listing.sellerPlace?.trim()) {
    return listing.sellerPlace.trim();
  }

  if (listing.sellerCity?.trim()) {
    return listing.sellerCity.trim();
  }

  return null;
}
