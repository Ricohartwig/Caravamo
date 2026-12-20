import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Datasheet } from "@/components/vdp/datasheet";
import { DealerTrust } from "@/components/vdp/dealer-trust";
import { DescriptionPanel } from "@/components/vdp/description-panel";
import { EquipmentLists } from "@/components/vdp/equipment-lists";
import { HistoryProofs } from "@/components/vdp/history-proofs";
import { LegalSimilar } from "@/components/vdp/legal-similar";
import { MediaStage } from "@/components/vdp/media-stage";
import { OverviewTiles } from "@/components/vdp/overview-tiles";
import { PayloadCheck } from "@/components/vdp/payload-check";
import { PriceBox } from "@/components/vdp/price-box";
import { ListingBeacon } from "@/components/listing-beacon";
import { RecentView } from "@/components/vdp/recent-view";
import { canonicalFromVehicleDetail } from "@/lib/listing/canonical";
import { publicEnv } from "@/lib/env";
import { getVehicleDetail } from "@/lib/vehicle-detail";
import { serializeJsonLd } from "@/lib/vdp/json-ld";
import { buildFaqJsonLd, buildVehicleJsonLd } from "@/lib/vdp/jsonld";
import { findGvwPlausibilityWarnings } from "@/lib/vdp/plausibility";
import { fivePointSummary } from "@/lib/vdp/summary";
import { createPublicSupabaseClient } from "@/lib/supabase/public";

type PageProps = { params: Promise<{ slug: string }> };

function vatLabel(mode: string | null) {
  if (mode === "mwst_ausweisbar") return "MwSt. ausweisbar";
  if (mode === "diff_25a") return "§ 25a Differenzbesteuerung";
  if (mode === "privat") return "Privatverkauf";
  return "Steuerstatus offen";
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createPublicSupabaseClient();
  const vehicle = supabase
    ? await supabase.from("vehicles_public").select("title").eq("slug", slug).maybeSingle()
    : { data: null };
  return {
    title: vehicle.data?.title ?? "Fahrzeug",
    alternates: { canonical: `/fahrzeug/${slug}` },
  };
}

export default function VehiclePage({ params }: PageProps) {
  return (
    <Suspense fallback={<main id="main-content">Fahrzeug wird geladen.</main>}>
      <VehicleContent params={params} />
    </Suspense>
  );
}

async function VehicleContent({ params }: PageProps) {
  const { slug } = await params;
  const detail = await getVehicleDetail(slug);
  const vehicleId = detail?.vehicle.id;
  const organizationId = detail?.vehicle.organization_id;
  if (!detail || !vehicleId || !organizationId) notFound();

  const vehicle = detail.vehicle;
  const listing = canonicalFromVehicleDetail(detail);
  const sold = listing?.sold ?? vehicle.status === "sold";
  const base = publicEnv.NEXT_PUBLIC_APP_URL ?? "";
  const pageUrl = listing?.link ?? `${base}/fahrzeug/${slug}`;
  const warnings = findGvwPlausibilityWarnings(vehicle.description, vehicle.gvw_kg);
  const summary = fivePointSummary({
    category: vehicle.category,
    condition: vehicle.condition,
    sleeps: vehicle.sleeps,
    gvwKg: vehicle.gvw_kg,
    lengthCm: vehicle.length_cm,
    priceLabel: listing?.priceLabel ?? "Preis auf Anfrage",
    city: detail.location?.city ?? null,
  });
  const tax = vatLabel(vehicle.vat_mode);

  return (
    <main id="main-content" tabIndex={-1} className={`mx-auto w-full max-w-6xl flex-1 px-4 py-8 outline-none ${sold ? "opacity-70" : ""}`}>
      <ListingBeacon vehicleIds={[vehicleId]} eventType="vdp_view" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildVehicleJsonLd(detail, pageUrl)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildFaqJsonLd(detail)) }}
      />
      <p className="text-muted-foreground text-sm">
        <Link href="/suche">Suche</Link> · {vehicle.make} {vehicle.model}
      </p>
      <h1 className="mt-2 text-3xl font-semibold">{listing?.title ?? vehicle.title}</h1>
      <p className="text-2xl font-semibold tabular-nums" data-numeric>
        {listing?.priceLabel}
      </p>
      {sold ? <p className="mt-2 font-medium">Dieses Fahrzeug ist verkauft.</p> : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <MediaStage
          media={detail.media}
          title={listing?.title ?? vehicle.title ?? "Fahrzeug"}
          hideCab={vehicle.category === "caravan"}
          vehicleId={vehicleId}
          slug={slug}
          lengthCm={vehicle.length_cm}
          widthCm={vehicle.width_cm}
          interiorHeightCm={vehicle.interior_height_cm}
          bedLengthCm={vehicle.min_bed_length_cm}
        />
        <PriceBox
          vehicleId={vehicleId}
          organizationId={organizationId}
          slug={slug}
          title={listing?.title ?? vehicle.title ?? "Fahrzeug"}
          priceCents={listing?.priceCents ?? vehicle.price_cents}
          previousPriceCents={vehicle.previous_price_cents}
          monthlyRateCents={vehicle.monthly_rate_cents}
          vatLabel={tax}
          sold={sold}
          history={detail.priceHistory}
          marketAverageCents={detail.market.averageCents}
          peerCount={detail.market.peerCount}
        />
      </div>

      <RecentView vehicleId={vehicleId} />
      <OverviewTiles detail={detail} />
      <div className="mt-8">
        <PayloadCheck
          category={vehicle.category}
          gvwKg={vehicle.gvw_kg}
          weighedActualKg={vehicle.weighed_actual_kg}
          massKg={vehicle.mass_in_running_order_kg}
          noseWeightKg={detail.caravan?.nose_weight_kg ?? null}
        />
      </div>
      <Datasheet detail={detail} />
      <EquipmentLists detail={detail} />
      <HistoryProofs detail={detail} />
      <DescriptionPanel
        description={vehicle.description}
        summary={summary}
        warnings={warnings.map((warning) => warning.message)}
      />
      <DealerTrust detail={detail} />
      <LegalSimilar detail={detail} slug={slug} vatLabel={tax} />
    </main>
  );
}
