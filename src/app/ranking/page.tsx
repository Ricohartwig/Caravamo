import type { Metadata } from "next";
import { Legal } from "@/components/layout/legal";
export const metadata: Metadata = { title: "So sortieren wir", description: "Wie die Reihenfolge der Suchergebnisse entsteht und wie bezahlte Top-Inserate gekennzeichnet sind.", alternates: { canonical: "/ranking" } };
export default function Page() {
  return <Legal title="So sortieren wir">
    <p>Die Suche zeigt nur Fahrzeuge, die zu deinen Filtern passen. In welcher Reihenfolge sie erscheinen, bestimmst du selbst.</p>
    <h2>Empfohlen</h2><p>Diese Sortierung ist voreingestellt. Oben stehen Top-Inserate, dahinter alle übrigen, jeweils die neuesten zuerst. Für ein Top-Inserat bezahlen Verkäufer. Es ist immer als solches gekennzeichnet.</p>
    <h2>Alle anderen Sortierungen</h2><p>Bei Preis, Kilometerstand, Baujahr, Entfernung und „Neueste zuerst“ zählt nur der jeweilige Wert. Bezahlte Platzierungen haben dort keinen Einfluss.</p>
    <h2>Was keine Rolle spielt</h2><p>Ob ein Händler oder eine Privatperson verkauft und welches Paket ein Händler gebucht hat, ändert die Reihenfolge nicht. Wir werten auch dein Verhalten auf der Seite nicht aus.</p>
    <h2>Privat oder Händler</h2><p>Bei jedem Fahrzeug steht, ob es von privat oder von einem Händler kommt. Die Angabe folgt dem Konto des Verkäufers. Bei einem Kauf von privat gelten die Verbraucherrechte gegenüber Unternehmen nicht. Vertragspartner ist immer der Verkäufer, nicht Caravamo.</p>
    <h2>Das Prüfzeichen</h2><p>„Geprüfter Händler“ heißt, dass wir Firmendaten und Impressum abgeglichen haben. Es ist keine Aussage über den Zustand einzelner Fahrzeuge.</p>
  </Legal>;
}
