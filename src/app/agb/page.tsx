import type { Metadata } from "next";
import { Legal } from "@/components/layout/legal";
import { PRIVATE_IMAGES, PURCHASES, RUNTIME_DAYS } from "@/config/plans";
import { operatorComplete, site } from "@/config/site";
import { cents } from "@/lib/format";
export const metadata: Metadata = { title: "Allgemeine Geschäftsbedingungen", description: "Die Bedingungen für Inserate, Händler-Pakete und Konten auf Caravamo.", alternates: { canonical: "/agb" } };
export default function Page() {
  return <Legal title="Allgemeine Geschäftsbedingungen" draft>
    <h2>1. Worum es geht</h2><p>{operatorComplete ? site.operator.name : "Der im Impressum genannte Betreiber"} betreibt mit {site.name} einen Marktplatz für Wohnmobile und Wohnwagen. Kaufverträge kommen ausschließlich zwischen Käufer und Verkäufer zustande. Wir sind daran nicht beteiligt und prüfen die Fahrzeuge nicht.</p>
    <h2>2. Konto</h2><p>Ein Konto dürfen volljährige Personen und Unternehmen anlegen. Wer gewerblich verkauft, muss ein Händlerkonto nutzen und ein vollständiges Impressum hinterlegen. Zugangsdaten sind geheim zu halten.</p>
    <h2>3. Inserate</h2><p>Angeboten werden dürfen nur Wohnmobile, Campingbusse und Wohnwagen, über die der Verkäufer verfügen darf. Angaben müssen wahr und vollständig sein, bekannte erhebliche Mängel sind zu nennen. An den Bildern muss der Verkäufer die nötigen Rechte haben. Er räumt uns das Recht ein, sie zur Darstellung und Bewerbung des Inserats zu nutzen, solange es online ist.</p>
    <h2>4. Preise und Laufzeit für Privatverkäufer</h2><p>Ein Inserat kostet {cents(PURCHASES.inserat.amount.private)} und steht {RUNTIME_DAYS} Tage mit bis zu {PRIVATE_IMAGES} Bildern online. Es verlängert sich nicht von selbst. Extras kosten einmalig den bei der Buchung angezeigten Betrag. Pausieren verlängert die Laufzeit nicht.</p>
    <h2>5. Händler-Pakete</h2><p>Pakete laufen einen Monat und verlängern sich jeweils um einen weiteren Monat, wenn sie nicht vorher gekündigt werden. Kündigen lässt sich jederzeit im Kundenportal zum Ende des laufenden Monats. Danach oder bei einem Wechsel in ein kleineres Paket werden überzählige Inserate pausiert, nicht gelöscht.</p>
    <h2>6. Widerrufsrecht für Verbraucher</h2><p>Verbraucher können Buchungen innerhalb von 14 Tagen ohne Angabe von Gründen widerrufen. Eine formlose Nachricht an die im Impressum genannte Adresse genügt. Hast du verlangt, dass die Leistung vor Ablauf der Frist beginnt, schuldest du bei einem Widerruf den Anteil für die bereits erbrachte Leistung. Das Widerrufsrecht erlischt, wenn wir die Leistung mit deiner Zustimmung vollständig erbracht haben.</p>
    <h2>7. Sperren und Meldungen</h2><p>Verstößt ein Inserat gegen das Gesetz oder diese Bedingungen, können wir es sperren, bei schweren oder wiederholten Verstößen auch das Konto. Wir begründen die Entscheidung. Dagegen kannst du innerhalb von sechs Monaten formlos Beschwerde einlegen, über die ein Mensch entscheidet.</p>
    <h2>8. Haftung</h2><p>Wir haften unbeschränkt bei Vorsatz und grober Fahrlässigkeit sowie bei Schäden an Leben, Körper und Gesundheit. Bei leichter Fahrlässigkeit haften wir nur für die Verletzung wesentlicher Vertragspflichten und begrenzt auf den vorhersehbaren, typischen Schaden.</p>
    <h2>9. Schluss</h2><p>Es gilt deutsches Recht. Zwingende Verbraucherschutzvorschriften des Landes, in dem du wohnst, bleiben unberührt.</p>
  </Legal>;
}
