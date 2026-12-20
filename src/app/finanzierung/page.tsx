import Link from "next/link";
import { LegalPage } from "@/components/legal/legal-page";

export default function FinanzierungPage() {
  return (
    <LegalPage title="Finanzierung & Tools">
      <p>
        Unverbindliche Rechner. Aktuell gilt in Deutschland Klasse B bis 3.500 kg.
        Keine Rechts- oder Steuerberatung.
      </p>
      <ul className="mt-4 space-y-2">
        <li><Link href="/tools/finanzierungsrechner">Finanzierungsrechner</Link></li>
        <li><Link href="/tools/zuladungsrechner">Zuladungsrechner</Link></li>
        <li><Link href="/tools/fuehrerscheinrechner">Führerscheinrechner</Link></li>
        <li><Link href="/tools/kaufen-vs-mieten">Kaufen vs. Mieten</Link></li>
      </ul>
    </LegalPage>
  );
}
