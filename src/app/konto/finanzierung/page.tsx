export const instant = false;

import { requireKontoSession } from "@/lib/konto/session";

export default async function KontoFinancePage() {
  await requireKontoSession();
  const enabled = process.env.NEXT_PUBLIC_ENABLE_TRADEIN === "true" || process.env.NEXT_PUBLIC_ENABLE_TRADEIN === "1";
  return (
    <div className="space-y-3">
      <h1 className="text-3xl font-semibold">Inzahlungnahme und Finanzierung</h1>
      <p>{enabled ? "Das Modul ist freigeschaltet. Anfragen zur Inzahlungnahme folgen hier." : "Dieses Modul ist noch nicht freigeschaltet."}</p>
    </div>
  );
}
