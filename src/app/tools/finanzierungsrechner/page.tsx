import type { Metadata } from "next";
import { FinanceCalculator } from "@/components/tools/finance-calculator";

export const metadata: Metadata = {
  title: "Finanzierungsrechner",
  description: "Anzahlung, Laufzeit, Schlussrate, Gesamtkosten und Tilgungsplan.",
  alternates: { canonical: "/tools/finanzierungsrechner" },
};

export default function FinanzierungsrechnerPage() {
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 outline-none">
      <h1 className="text-3xl font-semibold">Finanzierungsrechner</h1>
      <div className="mt-6">
        <FinanceCalculator />
      </div>
    </main>
  );
}
