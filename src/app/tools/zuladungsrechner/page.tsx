import type { Metadata } from "next";
import { PayloadCalculator } from "@/components/tools/payload-calculator";

export const metadata: Metadata = {
  title: "Zuladungsrechner",
  description: "Zuladung für Wohnmobil und Wohnwagen mit Wasser, Personen, Gepäck und Zubehör.",
  alternates: { canonical: "/tools/zuladungsrechner" },
};

export default function ZuladungsrechnerPage() {
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 outline-none">
      <h1 className="text-3xl font-semibold">Zuladungsrechner</h1>
      <p className="mt-3">
        Rechnet Masse, Personen, Wasser, Gepäck und Zubehör für Wohnmobil und Wohnwagen.
      </p>
      <div className="mt-6">
        <PayloadCalculator />
      </div>
    </main>
  );
}
