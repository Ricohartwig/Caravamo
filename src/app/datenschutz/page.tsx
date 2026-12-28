import type { Metadata } from "next";
import { Legal } from "@/components/layout/legal";
import { operatorComplete, site } from "@/config/site";
export const metadata: Metadata = { title: "Datenschutz", description: "Welche Daten Caravamo verarbeitet, wozu und wie lange. Ohne Werbe- und Analyse-Cookies.", alternates: { canonical: "/datenschutz" } };
export default function Page() {
  const o = site.operator;
  return <Legal title="Datenschutz" draft>
    <h2>Verantwortlich</h2><p>{operatorComplete ? <>{o.name}, {o.street}, {o.city}, <a href={`mailto:${o.email}`}>{o.email}</a></> : <>Die Angaben zum Betreiber werden vor dem Start im Impressum ergänzt.</>}</p>
    <h2>Besuch der Website</h2><p>Beim Aufruf verarbeitet unser Hoster technische Daten wie IP-Adresse, Uhrzeit, aufgerufene Seite und Browsertyp, um die Seite auszuliefern und Angriffe abzuwehren. Rechtsgrundlage ist unser berechtigtes Interesse an einem sicheren Betrieb (Art. 6 Abs. 1 lit. f DSGVO).</p>
    <h2>Cookies und lokale Speicherung</h2><p>Wir nutzen keine Werbe- oder Analyse-Cookies. Deshalb gibt es auch kein Cookie-Banner. Gespeichert wird nur, was für eine von dir gewünschte Funktion nötig ist (§ 25 Abs. 2 TDDDG):</p>
    <ul><li>Sitzungs-Cookies, wenn du dich anmeldest</li><li>deine Merkliste im Speicher deines Browsers, solange du nicht angemeldet bist</li></ul>
    <h2>Konto und Inserate</h2><p>Für ein Konto speichern wir Name, E-Mail-Adresse und ein verschlüsseltes Passwort, bei Händlern zusätzlich Firmen- und Kontaktdaten. Inserate mit Bildern, Beschreibung, PLZ und Ort sind öffentlich. Aufnahmeort und andere Metadaten entfernen wir beim Hochladen aus den Bildern. Rechtsgrundlage ist der Vertrag mit dir (Art. 6 Abs. 1 lit. b DSGVO). Löschst du dein Konto, löschen wir diese Daten.</p>
    <h2>Anfragen an Verkäufer</h2><p>Schreibst du einem Verkäufer, geben wir Name, E-Mail-Adresse, Nachricht und, falls angegeben, Telefonnummer an ihn weiter. Zum Schutz vor massenhaften Anfragen speichern wir für höchstens sieben Tage einen verschlüsselten Wert, aus dem sich deine IP-Adresse nicht ablesen lässt.</p>
    <h2>Bezahlung</h2><p>Zahlungen wickelt Stripe ab. Zahlungsdaten gibst du direkt dort ein, wir sehen sie nicht. Rechnungen bewahren wir so lange auf, wie es das Gesetz verlangt.</p>
    <h2>Videos und Karten</h2><p>Rundgang-Videos (Bunny.net) und Karten (OpenStreetMap) laden erst, wenn du sie anklickst. Vorher werden keine Daten an diese Anbieter übertragen.</p>
    <h2>Dienstleister</h2>
    <ul><li>Vercel Inc.: Hosting der Website</li><li>Supabase Inc.: Datenbank und Anmeldung, Serverstandort Frankfurt am Main</li><li>Cloudflare, Inc.: Speicherung der Bilder</li><li>BunnyWay d.o.o., Slowenien: Videos</li><li>Stripe Payments Europe, Ltd., Irland: Bezahlung</li><li>Plus Five Five, Inc. (Resend): Versand von E-Mails</li></ul>
    <p>Einige Anbieter sitzen in den USA. Grundlage der Übermittlung sind Auftragsverarbeitungsverträge mit Standardvertragsklauseln oder das EU-US Data Privacy Framework.</p>
    <h2>Deine Rechte</h2><p>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Einwilligungen kannst du jederzeit widerrufen. Beschweren kannst du dich bei der Datenschutzbehörde deines Wohnorts. Für die Schweiz gilt entsprechend das Datenschutzgesetz (DSG).</p>
  </Legal>;
}
