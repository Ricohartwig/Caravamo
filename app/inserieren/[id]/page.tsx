import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ListingForm } from "@/components/listing/ListingForm";
import { accountProfile } from "@/lib/account";
import { listingNeedsPayment } from "@/lib/listing-state";
import { getOwnedDraft, isVehicleId } from "@/lib/owned-listings";
import { createClient } from "@/utils/supabase/server";

export const metadata: Metadata = {
  title: "Inserat bearbeiten",
  description: "Ein eigenes Fahrzeug bei Caravamo aktualisieren.",
};

export default function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-4 py-12 text-sm text-muted">Inserat wird geladen.</p>}>
      <EditListing params={params} />
    </Suspense>
  );
}

async function EditListing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isVehicleId(id)) {
    notFound();
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    redirect(`/login?next=/inserieren/${id}`);
  }

  const draft = await getOwnedDraft(data.user.id, id);
  if (!draft) {
    notFound();
  }

  const requiresPayment = listingNeedsPayment(draft.status, draft.publishedUntil);
  const profile = await accountProfile(data.user.id);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:py-16">
      <p className="text-sm font-medium text-copper-dark">Verkauf</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Inserat bearbeiten</h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">
        Die gespeicherten Angaben stehen wieder im Formular. Entfernte Bilder werden beim Speichern aus dem Speicher gelöscht.
        {requiresPayment
          ? " Dieses Inserat ist noch nicht öffentlich. Nach dem Speichern geht es zur Bezahlung."
          : " Die bezahlte Laufzeit bleibt. Speichern startet keine neue Zahlung."}{" "}
        Der Qualitäts-Check aktualisiert sich mit jeder Angabe.
      </p>
      <ListingForm
        listingId={draft.id}
        initialValues={draft.values}
        initialImages={draft.images.map((image) => ({ ...image, persisted: true }))}
        requiresPayment={requiresPayment}
        location={{ city: profile.city, postalCode: profile.postalCode }}
      />
    </div>
  );
}
