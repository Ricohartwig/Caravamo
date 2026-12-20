export const instant = false;

import { featureFlags } from "@/lib/feature-flags";
import { requireKontoSession } from "@/lib/konto/session";

export default async function KontoRentalsPage() {
  await requireKontoSession();
  return (
    <div className="space-y-3">
      <h1 className="text-3xl font-semibold">Meine Mieten und Gutscheine</h1>
      <p>{featureFlags.rental ? "Buchungen und Gutscheine erscheinen hier." : "Miete ist noch nicht freigeschaltet."}</p>
    </div>
  );
}
