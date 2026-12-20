import type { Metadata } from "next";
import { LicenseCalculator } from "@/components/tools/license-calculator";

export const metadata: Metadata = {
  title: "Führerscheinrechner",
  description: "Führerscheinprüfung für Wohnmobil und Wohnwagen-Gespann in Deutschland.",
  alternates: { canonical: "/tools/fuehrerscheinrechner" },
};

export default function FuehrerscheinrechnerPage() {
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 outline-none">
      <h1 className="text-3xl font-semibold">Führerscheinrechner</h1>
      <div className="mt-6">
        <LicenseCalculator />
      </div>
    </main>
  );
}
