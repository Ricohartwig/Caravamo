import { notFound } from "next/navigation";
import { featureFlags } from "@/lib/feature-flags";
import { requireDealerSession } from "@/lib/dealer/session";

export const instant = false;

export default async function DealerTradeInPage() {
  if (!featureFlags.tradeIn) notFound();
  const session = await requireDealerSession();
  if (!session.organization) return null;
  return (
    <div className="space-y-3">
      <h1 className="text-3xl font-semibold">Ankauf-Markt</h1>
      <p className="text-sm">Der Ankauf-Markt ist vorbereitet und erscheint nur bei aktivem Feature-Flag.</p>
    </div>
  );
}
