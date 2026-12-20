export const instant = false;

import { featureFlags } from "@/lib/feature-flags";
import { requireKontoSession } from "@/lib/konto/session";

export default async function KontoC2cPage() {
  await requireKontoSession();
  return (
    <div className="space-y-3">
      <h1 className="text-3xl font-semibold">Privatverkauf</h1>
      {featureFlags.c2c ? (
        <form className="grid gap-3">
          <p>DAC7-Felder werden erst bei verbindlichem Verkauf erhoben.</p>
          <label className="text-sm">Steuer-ID<input name="tax_id" className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
          <label className="text-sm">Geburtsdatum<input name="birth_date" type="date" className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        </form>
      ) : (
        <p>Privatverkauf ist noch nicht freigeschaltet.</p>
      )}
    </div>
  );
}
