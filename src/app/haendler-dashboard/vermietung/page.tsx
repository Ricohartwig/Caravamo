import { notFound } from "next/navigation";
import { featureFlags } from "@/lib/feature-flags";
import { requireDealerSession } from "@/lib/dealer/session";

export const instant = false;

export default async function DealerRentalPage() {
  if (!featureFlags.rental) notFound();
  const session = await requireDealerSession();
  if (!session.organization) return null;
  return (
    <div className="space-y-3">
      <h1 className="text-3xl font-semibold">Vermietung</h1>
      <p className="text-sm">Belegungskalender, Saisonpreise, Extras, Kaution und Stripe-Connect-Status sind vorbereitet.</p>
      <p className="text-sm">Stripe Connect: {session.organization ? "Status folgt mit der Abrechnung" : ""}</p>
    </div>
  );
}
