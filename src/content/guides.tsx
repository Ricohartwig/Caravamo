import Link from "next/link";
import { FloorplanDrawing } from "@/components/market/drawing";
import { PayloadCalculator } from "@/components/market/payload-calculator";
import { PRIVATE_IMAGES, PURCHASES, RUNTIME_DAYS } from "@/config/plans";
import { cents } from "@/lib/format";
import { BEDS, keysOf } from "@/lib/vehicle";
import { topicForBed } from "./topics";

export type Guide = { slug: string; title: string; metaTitle: string; description: string; updated: string; sources?: { label: string; url: string }[]; Body: () => React.ReactNode };

const FACTS: Record<string, { length: string; good: string; bad: string }> = {
  einzelbetten: { length: "ab etwa 6,30 m", good: "Jeder steht für sich auf, lange Liegeflächen", bad: "Braucht viel Länge" },
  querbett: { length: "ab etwa 5,40 m", good: "Kurzes Fahrzeug, großer Stauraum darunter", bad: "Liegelänge durch die Breite begrenzt" },
  queensbett: { length: "meist über 7 m", good: "Zugang von drei Seiten", bad: "Größter Platzbedarf" },
  hubbett: { length: "ab etwa 5,90 m", good: "Tagsüber viel Wohnraum", bad: "Sitzgruppe abends blockiert" },
  etagenbett: { length: "ab etwa 6 m", good: "Feste Plätze für Kinder", bad: "Für Erwachsene oft zu schmal" },
};

export const GUIDES: Guide[] = [
  {
    slug: "fuehrerschein-wohnmobil", title: "Welchen Führerschein brauchst du für ein Wohnmobil?", metaTitle: "Führerschein fürs Wohnmobil: 3,5 t, C1 und die neue 4,25-t-Regel",
    description: "Klasse B, C1 oder alte Klasse 3: Was du mit deinem Führerschein fahren darfst, was über 3,5 Tonnen anders ist und wann die 4,25-Tonnen-Regel kommt.", updated: "2026-12-28",
    sources: [
      { label: "ADAC: Führerschein für Wohnmobile", url: "https://www.adac.de/verkehr/rund-um-den-fuehrerschein/klassen/wohnmobil-fuehrerschein/" },
      { label: "promobil: 3,5-Tonnen-Grenze bei Wohnmobilen", url: "https://www.promobil.de/ratgeber/3-5-tonnen-grenze-wohnmobile-fuehrerschein-maut-tempolimit/" },
      { label: "campingfreunde.de: 4. EU-Führerscheinrichtlinie", url: "https://campingfreunde.de/magazin/4-eu-fuehrerscheinrichtlinie-wohnmobil" },
    ],
    Body: () => <>
      <p>Entscheidend ist nicht, was dein Wohnmobil gerade wiegt, sondern sein <strong>zulässiges Gesamtgewicht</strong>. Es steht im Fahrzeugschein und bei uns in jedem Inserat.</p>
      <h2>Die Klassen im Überblick</h2>
      <div className="table-wrap"><table><thead><tr><th scope="col">Zulässiges Gesamtgewicht</th><th scope="col">Führerschein</th></tr></thead><tbody>
        <tr><th scope="row">bis 3,5 t</th><td>Klasse B, der normale Autoführerschein</td></tr>
        <tr><th scope="row">über 3,5 t bis 7,5 t</th><td>Klasse C1 oder eine alte Klasse 3 von vor 1999</td></tr>
        <tr><th scope="row">über 7,5 t</th><td>Klasse C</td></tr></tbody></table></div>
      <h2>Kommt Klasse B bis 4,25 Tonnen?</h2>
      <p>Ja, aber noch nicht jetzt. Die EU hat 2025 eine neue Führerscheinrichtlinie beschlossen. Sie erlaubt Inhabern der Klasse B künftig Wohnmobile bis 4,25 Tonnen, allerdings nur mit einer zusätzlichen Schulung oder Prüfung. Gültig wird das erst, wenn das jeweilige Land die Richtlinie in eigenes Recht übernommen hat. Dafür haben die Mitgliedstaaten mehrere Jahre Zeit.</p>
      <p>Kauf deshalb kein Fahrzeug über 3,5 Tonnen, nur weil die Regel irgendwann kommt. Frag vor dem Kauf bei deiner Führerscheinstelle nach dem aktuellen Stand. Die Schweiz ist kein EU-Mitglied und entscheidet selbst.</p>
      <h2>Was sich über 3,5 Tonnen noch ändert</h2>
      <ul><li><strong>Verkehrszeichen:</strong> Überhol- und Durchfahrtsverbote für Fahrzeuge über 3,5 Tonnen gelten auch für dich.</li><li><strong>Tempo:</strong> Für schwere Wohnmobile gelten eigene Höchstgeschwindigkeiten, je nach Land verschieden.</li><li><strong>Maut in Österreich:</strong> Statt der Vignette brauchst du ein Gerät, das nach Strecke abrechnet.</li><li><strong>Schweiz:</strong> Statt der Autobahnvignette wird eine Schwerverkehrsabgabe fällig.</li></ul>
      <h2>Und mit Wohnwagen?</h2>
      <p>Hier zählt die Summe aus Zugfahrzeug und Anhänger. Mit Klasse B sind es in der Regel höchstens 3,5 Tonnen, mit der Erweiterung B96 bis 4,25 Tonnen. Für schwerere Gespanne ist Klasse BE nötig.</p>
      <p>Direkt zu passenden Fahrzeugen: <Link href="/wohnmobile/bis-3-5-tonnen">Wohnmobile bis 3,5 Tonnen</Link></p>
    </>,
  },
  {
    slug: "zuladung-berechnen", title: "Zuladung berechnen: Passt alles ins Wohnmobil?", metaTitle: "Zuladung Wohnmobil berechnen: kostenloser Rechner",
    description: "Mit dem Zuladungsrechner prüfst du in einer Minute, ob Menschen, Wasser, Räder und Gepäck ins zulässige Gesamtgewicht passen.", updated: "2026-12-28",
    sources: [
      { label: "ADAC: Überladung bei Wohnmobilen", url: "https://www.adac.de/reise-freizeit/ratgeber/tests/ueberladung-wohnmobil/" },
      { label: "promobil: Tipps zur Zuladung", url: "https://www.promobil.de/tipps/zuladung-wohnmobil-tipps/" },
    ],
    Body: () => <>
      <p>Zuladung ist die Differenz zwischen zwei Werten: dem zulässigen Gesamtgewicht und der Masse in fahrbereitem Zustand. Alles, was du mitnimmst, muss hineinpassen.</p>
      <PayloadCalculator />
      <p className="text-muted-foreground">Der Rechner setzt 75 kg je Erwachsenem und 40 kg je Kind an. Er ersetzt keine Waage.</p>
      <h2>Was in der fahrbereiten Masse schon steckt</h2>
      <p>Der Fahrer ist mit 75 Kilogramm eingerechnet, der Kraftstofftank zu 90 Prozent gefüllt. Dazu kommen meist eine Gasflasche und eine vom Hersteller festgelegte Menge Frischwasser. Wie viel Wasser das ist, unterscheidet sich stark. Schau in die technischen Daten.</p>
      <h2>Warum die Angabe täuschen kann</h2>
      <ul><li>Das tatsächliche Gewicht darf um bis zu fünf Prozent abweichen. Bei 3.000 Kilogramm sind das 150 Kilogramm.</li><li>Bestellte Extras und spätere Umbauten fehlen oft in den Papieren.</li><li>Auch die Achsen haben eigene Grenzen. Eine volle Heckgarage belastet vor allem die Hinterachse.</li></ul>
      <h2>So bekommst du Gewissheit</h2>
      <p>Fahr reisefertig auf eine öffentliche Waage, zum Beispiel beim Wertstoffhof oder Baustoffhändler. Lass jede Achse einzeln wiegen, wenn das möglich ist. Beim Gebrauchtkauf lohnt sich das schon vor der Unterschrift.</p>
      <p>Wenn Klasse B für dich Pflicht ist: <Link href="/wohnmobile/bis-3-5-tonnen">Wohnmobile bis 3,5 Tonnen ansehen</Link></p>
    </>,
  },
  {
    slug: "wohnmobil-grundrisse", title: "Wohnmobil-Grundrisse im Vergleich", metaTitle: "Wohnmobil-Grundrisse: Einzelbetten, Querbett, Queensbett, Hubbett",
    description: "Fünf Bettformen mit Zeichnung, Vor- und Nachteilen und der Fahrzeuglänge, ab der sie sinnvoll sind. So findest du den passenden Grundriss.", updated: "2026-12-28",
    Body: () => <>
      <p>Marke und Motor sind schnell verglichen. Ob du gern unterwegs bist, entscheidet aber der Grundriss. Diese fünf Bettformen decken fast alle Reisemobile und Wohnwagen ab.</p>
      {keysOf(BEDS).map((b) => <section key={b}><h2>{BEDS[b].label}</h2><FloorplanDrawing bed={b} className="my-4 max-w-lg" />
        <ul><li><strong>Fahrzeuglänge:</strong> {FACTS[b].length}</li><li><strong>Stärke:</strong> {FACTS[b].good}</li><li><strong>Schwäche:</strong> {FACTS[b].bad}</li></ul><p><Link href={topicForBed(b)}>Fahrzeuge mit {BEDS[b].label} ansehen</Link></p></section>)}
      <h2>Drei Fragen, die weiterhelfen</h2>
      <ol><li><strong>Wer muss nachts raus?</strong> Dann sind Einzelbetten oder Queensbett angenehmer als ein Querbett.</li><li><strong>Wie groß seid ihr?</strong> Leg dich in jedes Bett, bevor du kaufst. Zentimeterangaben ersetzen das nicht.</li><li><strong>Was muss mit?</strong> Fahrräder brauchen eine hohe Garage, und die entsteht meist unter einem hoch eingebauten Heckbett.</li></ol>
      <p>Bist du unsicher, miete vor dem Kauf für ein Wochenende ein Fahrzeug mit deinem Wunschgrundriss.</p>
    </>,
  },
  {
    slug: "gebrauchtes-wohnmobil-pruefen", title: "Gebrauchtes Wohnmobil prüfen: die Checkliste", metaTitle: "Gebrauchtes Wohnmobil kaufen: Checkliste für die Besichtigung",
    description: "Feuchtigkeit, Gas, Gewicht, Technik und Papiere: Diese Checkliste gehst du bei der Besichtigung eines gebrauchten Wohnmobils oder Wohnwagens durch.", updated: "2026-12-28",
    sources: [
      { label: "ADAC: Gebrauchtes Wohnmobil kaufen, mit Musterkaufvertrag", url: "https://www.adac.de/rund-ums-fahrzeug/auto-kaufen-verkaufen/gebrauchtwagenkauf/gebrauchtes-wohnmobil-kaufen/" },
      { label: "ADAC: Gasprüfung bei Wohnmobil und Wohnwagen", url: "https://www.adac.de/news/gaspruefung-camper-wohnwagen/" },
      { label: "TÜV NORD: Wohnmobil-Kaufratgeber", url: "https://www.tuev-nord.de/de/wissen/ratgeber-und-tipps-mobilitaet/wohnmobil-kaufratgeber/?lang=de" },
    ],
    Body: () => <>
      <p>Nimm dir mindestens zwei Stunden, komm bei Tageslicht und am besten zu zweit. Ein Fahrzeug, das der Verkäufer unter Zeitdruck zeigen will, kannst du stehen lassen.</p>
      <h2>1. Feuchtigkeit: der teuerste Mangel</h2>
      <ul><li>Riech beim Einsteigen. Muffiger Geruch ist ein Warnsignal, starker Lufterfrischer auch.</li><li>Drück Wände, Boden und Ecken ab, besonders um Fenster, Dachluken und Kanten. Nichts darf nachgeben.</li><li>Such nach Wasserflecken, Wellen in der Tapete und erneuerten Dichtfugen.</li><li>Lass dir Dichtheitsprüfungen zeigen oder die Feuchtigkeit vor dem Kauf messen, mit schriftlichem Protokoll.</li></ul>
      <h2>2. Gas, Wasser, Strom</h2>
      <ul><li>Verlang die gültige Gasprüfung. In Deutschland ist sie seit Juni 2025 alle zwei Jahre Pflicht, unabhängig von der Hauptuntersuchung.</li><li>Teste Heizung, Kocher, Warmwasser und den Kühlschrank in allen Betriebsarten.</li><li>Füll Wasser ein und lass jede Leitung laufen. Schau danach in die Stauräume.</li><li>Prüf Bordbatterie, Solar und Ladegerät. Frag nach dem Alter der Batterie.</li></ul>
      <h2>3. Fahrgestell und Reifen</h2>
      <ul><li>Lies das Reifenalter an der vierstelligen DOT-Nummer ab, Woche und Jahr. Nach acht bis zehn Jahren sollten Reifen getauscht werden, auch mit gutem Profil.</li><li>Schau unter das Fahrzeug: Rost, Öl, lose Teile.</li><li>Frag nach dem Zahnriemen. Bei wenig Kilometern zählt sein Alter.</li><li>Mach eine Probefahrt mit Autobahn, Steigung und Vollbremsung auf freier Strecke.</li></ul>
      <h2>4. Gewicht</h2>
      <p>Lass dir den Fahrzeugschein zeigen und rechne mit unserem <Link href="/ratgeber/zuladung-berechnen">Zuladungsrechner</Link> nach. Viel Zubehör klingt gut, kostet aber Reserve.</p>
      <h2>5. Papiere und Bezahlung</h2>
      <ul><li>Vergleich die Fahrgestellnummer am Fahrzeug mit beiden Zulassungsbescheinigungen.</li><li>Prüf, ob der Verkäufer im Fahrzeugbrief steht oder eine Vollmacht hat.</li><li>Halte bekannte Mängel und Zubehör im Kaufvertrag fest.</li><li>Zahl nie vorab, auch keine Reservierung per Überweisung an Unbekannte. Geld gegen Fahrzeug und Papiere.</li></ul>
      <p>Kommt dir ein Inserat bei uns merkwürdig vor, nutz bitte den Link „Inserat melden“ auf der Fahrzeugseite.</p>
    </>,
  },
  {
    slug: "wohnmobil-verkaufen", title: "Wohnmobil privat verkaufen: so geht es", metaTitle: "Wohnmobil privat verkaufen: Fotos, Preis, Unterlagen, Übergabe",
    description: "Von den ersten Fotos bis zur Übergabe: So verkaufst du dein Wohnmobil oder deinen Wohnwagen privat, sicher und zu einem guten Preis.", updated: "2026-12-28",
    sources: [{ label: "ADAC: Musterkaufvertrag und Tipps zum Wohnmobilkauf", url: "https://www.adac.de/rund-ums-fahrzeug/auto-kaufen-verkaufen/gebrauchtwagenkauf/gebrauchtes-wohnmobil-kaufen/" }],
    Body: () => <>
      <p>Ein vollständiges Inserat spart dir viele Rückfragen. Plan einen Nachmittag für Reinigung, Bilder und Unterlagen ein.</p>
      <h2>1. Vorbereiten</h2>
      <ul><li>Räum das Fahrzeug leer und reinig es innen und außen. Lüfte gründlich.</li><li>Behebe Kleinigkeiten wie lose Griffe oder defekte Lampen.</li><li>Leg Fahrzeugschein, Serviceheft, Gasprüfung, Dichtheitsnachweise und Rechnungen bereit.</li><li>Eine frische Hauptuntersuchung und Gasprüfung nehmen Käufern die größte Sorge.</li></ul>
      <h2>2. Gute Bilder machen</h2>
      <ul><li>Fotografier draußen bei bedecktem Himmel, mit ruhigem Hintergrund.</li><li>Zeig das Fahrzeug schräg von vorn, von hinten und von beiden Seiten.</li><li>Innen: Sitzgruppe, Bett, Küche, Bad, Garage. Halt die Kamera auf Brusthöhe und schalte alle Lichter an.</li><li>Zeig Schäden offen. Das erspart dir Streit bei der Besichtigung.</li><li>Mach dein Kennzeichen unkenntlich.</li></ul>
      <h2>3. Den Preis finden</h2>
      <p>Such bei uns nach Typ, Baujahr, Länge und Kilometern ähnlicher Fahrzeuge und vergleich die Ausstattung. Angebotspreise liegen meist etwas über dem, was am Ende bezahlt wird. Lass dir einen kleinen Spielraum und nenn ihn nicht im Inserat.</p>
      <h2>4. Besichtigung und Probefahrt</h2>
      <ul><li>Lass dir vor der Probefahrt Ausweis und Führerschein zeigen und fahr mit.</li><li>Klär vorher mit deiner Versicherung, ob fremde Fahrer mitversichert sind.</li><li>Gib keine Papiere aus der Hand, bevor bezahlt ist.</li></ul>
      <h2>5. Vertrag und Übergabe</h2>
      <ul><li>Nutz einen Musterkaufvertrag, zum Beispiel vom ADAC, und nenn alle bekannten Mängel.</li><li>Schließ die Sachmängelhaftung ausdrücklich aus, wenn du privat verkaufst. Verschweigen darfst du trotzdem nichts.</li><li>Nimm Bargeld in einer Bank entgegen oder warte, bis die Echtzeitüberweisung auf deinem Konto ist.</li><li>Vorsicht bei Käufern, die ungesehen kaufen, zu viel überweisen oder einen Spediteur schicken wollen.</li><li>Notier Datum und Uhrzeit der Übergabe und informier Zulassungsstelle und Versicherung.</li></ul>
      <h2>Was ein Inserat bei uns kostet</h2>
      <p>{cents(PURCHASES.inserat.amount.private)} für {RUNTIME_DAYS} Tage mit bis zu {PRIVATE_IMAGES} Bildern, ohne Abo und ohne Provision. <Link href="/konto/inserate/neu">Entwurf anlegen</Link>, bezahlt wird erst beim Veröffentlichen.</p>
    </>,
  },
];
export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);
