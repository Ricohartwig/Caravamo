import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ListingForm } from "@/components/listing/ListingForm";
import { accountProfile, currentUser } from "@/lib/account";

export const metadata: Metadata = {
  title: "Fahrzeug inserieren",
  description: "Wohnmobil, Wohnwagen, Zeltanhänger oder Kabine bei Caravamo einstellen.",
};

export default async function InserierenPage() {
  const user = await currentUser();
  if (!user) {
    redirect("/login?next=/inserieren");
  }

  const profile = await accountProfile(user.id);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:py-16">
      <p className="text-sm font-medium text-copper-dark">Verkauf</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
        Fahrzeug einstellen
      </h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">
        Die Angaben gehören zu deinem Konto. Danach geht es zur Bezahlung. Öffentlich wird das Inserat erst, wenn Stripe die Zahlung bestätigt: 4,99 € für Privat und 6,99 € für Händler, jeweils 30 Tage. Der Qualitäts-Check zeigt dir live, was Käufer erwarten.
      </p>
      <ListingForm location={{ city: profile.city, postalCode: profile.postalCode }} />
    </div>
  );
}
