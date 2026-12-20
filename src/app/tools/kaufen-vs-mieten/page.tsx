import type { Metadata } from "next";
import { BuyVsRentCalculator } from "@/components/tools/buy-vs-rent-calculator";

export const metadata: Metadata = {
  title: "Kaufen vs. Mieten",
  description: "Vergleich von Kaufpreis, Wertverlust, Steuer, Versicherung und Stellplatz mit Mietkosten.",
  alternates: { canonical: "/tools/kaufen-vs-mieten" },
};

export default function BuyVsRentPage() {
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 outline-none">
      <h1 className="text-3xl font-semibold">Kaufen vs. Mieten</h1>
      <div className="mt-6">
        <BuyVsRentCalculator />
      </div>
    </main>
  );
}
