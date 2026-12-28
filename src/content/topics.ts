import type { Filters } from "@/lib/filters";
import type { Bed, Category } from "@/lib/vehicle";

/**
 * Themenseiten für Suchmaschinen und Einsteiger: feste Adresse, eigener Text, passender Bestand.
 * Neue Seite = neuer Eintrag. Sitemap, Fußzeile und Verlinkung ziehen automatisch nach.
 */
export type Topic = {
  path: string;
  label: string;
  group: "typ" | "grundriss" | "wunsch";
  h1: string;
  title: string;
  description: string;
  intro: string;
  filter: Partial<Filters>;
  category?: Category;
  bed?: Bed;
  sections: { h: string; p?: string[]; ul?: string[] }[];
  faq: { q: string; a: string }[];
  related: string[];
};

export const TOPICS: Topic[] = [
  {
    path: "/wohnmobile/kastenwagen", label: "Kastenwagen", group: "typ", category: "kastenwagen", filter: { typ: ["kastenwagen"] },
    h1: "Kastenwagen kaufen", title: "Kastenwagen kaufen: Wohnmobile auf Transporter-Basis",
    description: "Ausgebaute Kastenwagen von Händlern und privat in Deutschland, Österreich und der Schweiz. Mit Maßen, Grundrissen und Tipps zum Kauf.",
    intro: "Ein Kastenwagen ist ein Transporter mit Wohnausbau. Die Blechkarosserie bleibt, dadurch fährt er sich fast wie ein großer Pkw und fällt in der Stadt kaum auf.",
    sections: [
      { h: "Für wen ein Kastenwagen passt", p: ["Die meisten Modelle sind für zwei Personen gemacht. Wer oft den Ort wechselt, enge Straßen fährt oder das Fahrzeug auch im Alltag nutzt, ist hier richtig.", "Für lange Standzeiten im Winter oder für Familien mit größeren Kindern wird es schnell eng."] },
      { h: "Übliche Längen", ul: ["5,41 m: passt in viele normale Parklücken, Bad und Küche sind kompakt", "5,99 m: der häufigste Kompromiss, meist mit Querbett im Heck", "6,36 m: genug Länge für Einzelbetten in Fahrtrichtung"] },
      { h: "Darauf solltest du achten", ul: ["Leg dich zur Probe ins Bett. Das Querbett ist nur so lang, wie das Fahrzeug innen breit ist.", "Prüf die Schiebetür und die Dachluken auf dichte Gummis und Rostansätze.", "Frag nach der Dämmung. Blech kühlt schneller aus als eine Sandwichwand.", "Rechne die Zuladung nach, wenn viel Zubehör verbaut ist."] },
    ],
    faq: [
      { q: "Ist ein Kastenwagen wintertauglich?", a: "Das hängt von Dämmung, Heizung und Tanks ab. Entscheidend ist, ob Frisch- und Abwassertank frostsicher oder beheizt eingebaut sind. Frag gezielt danach." },
      { q: "Welcher Führerschein ist nötig?", a: "Die meisten Kastenwagen haben höchstens 3,5 Tonnen zulässiges Gesamtgewicht. Dafür genügt Klasse B." },
    ],
    related: ["/wohnmobile/campingbus", "/wohnmobile/querbett", "/wohnmobile/unter-6-meter"],
  },
  {
    path: "/wohnmobile/campingbus", label: "Campingbus", group: "typ", category: "campingbus", filter: { typ: ["campingbus"] },
    h1: "Campingbus kaufen", title: "Campingbus kaufen: kompakt, mit Aufstelldach, für jeden Tag",
    description: "Campingbusse und Vans mit Aufstelldach, neu und gebraucht, von Händlern und privat. Mit Höhe, Schlafplätzen und Ausstattung zum Filtern.",
    intro: "Ein Campingbus ist Alltagsauto und Schlafplatz zugleich. Unter der Woche fährt er zur Arbeit, am Wochenende ans Wasser.",
    sections: [
      { h: "Für wen ein Campingbus passt", p: ["Er eignet sich für alle, die nur ein Fahrzeug haben wollen. Viele Busse bleiben mit geschlossenem Aufstelldach bei rund zwei Metern Höhe und kommen so in Parkhäuser, die für größere Reisemobile tabu sind.", "Ein eigenes Bad fehlt meistens. Wer das nicht missen möchte, schaut besser nach einem Kastenwagen."] },
      { h: "Aufstelldach oder Hochdach", ul: ["Aufstelldach: niedrig beim Fahren, zwei zusätzliche Schlafplätze, aber dünne Zeltwände", "Hochdach: immer Stehhöhe und mehr Stauraum, dafür mehr Verbrauch und oft zu hoch fürs Parkhaus"] },
      { h: "Darauf solltest du achten", ul: ["Kontrollier den Zeltbalg auf Risse, Stockflecken und klemmende Scharniere.", "Miss deine Garage oder Tiefgarage nach und vergleich sie mit der Fahrzeughöhe im Inserat.", "Prüf, wie viele Sitzplätze Gurte und Kindersitzbefestigungen haben.", "Lass dir den Umbau vom Sitz zum Bett zeigen. Du machst ihn jeden Abend."] },
    ],
    faq: [
      { q: "Wie viele Personen schlafen in einem Campingbus?", a: "Mit Aufstelldach meist vier: zwei unten auf der umgelegten Bank, zwei oben. Ohne Aufstelldach sind es in der Regel zwei." },
      { q: "Braucht ein Campingbus eine Gasprüfung?", a: "Nur wenn eine Flüssiggasanlage zum Kochen, Kühlen oder Heizen fest eingebaut ist. In Deutschland ist sie dann alle zwei Jahre Pflicht." },
    ],
    related: ["/wohnmobile/kastenwagen", "/wohnmobile/unter-6-meter", "/wohnmobile/automatik"],
  },
  {
    path: "/wohnmobile/teilintegriert", label: "Teilintegriert", group: "typ", category: "teilintegriert", filter: { typ: ["teilintegriert"] },
    h1: "Teilintegriertes Wohnmobil kaufen", title: "Teilintegriertes Wohnmobil kaufen: neu und gebraucht",
    description: "Teilintegrierte Wohnmobile mit Einzelbetten, Queensbett oder Hubbett. Angebote von Händlern und privat aus Deutschland, Österreich und der Schweiz.",
    intro: "Beim Teilintegrierten sitzt ein flacher Wohnaufbau hinter dem Original-Fahrerhaus. Er bietet deutlich mehr Raum als ein Kastenwagen und bleibt windschnittiger als ein Alkoven.",
    sections: [
      { h: "Für wen ein Teilintegrierter passt", p: ["Er ist der typische Begleiter für Paare, die länger unterwegs sind. Festes Bett, richtiges Bad und eine Sitzgruppe mit gedrehten Vordersitzen machen auch Regentage angenehm.", "Mit Hubbett über der Sitzgruppe schlafen bis zu vier Personen, zum Beispiel wenn Enkel mitfahren."] },
      { h: "Übliche Maße", ul: ["Länge meist zwischen 5,99 und 7,40 m", "Breite um 2,30 m, schmale Modelle rund 2,15 m", "Höhe unter 3 m"] },
      { h: "Darauf solltest du achten", ul: ["Prüf die Zuladung. Viele Modelle sind auf 3,5 Tonnen zugelassen und lassen mit Markise, Solar und Fahrradträger wenig Reserve.", "Schau in alle Ecken des Aufbaus nach Wasserflecken und weichen Stellen.", "Miss die Heckgarage, wenn Fahrräder oder ein Roller mitsollen."] },
    ],
    faq: [
      { q: "Was ist der Unterschied zum Vollintegrierten?", a: "Beim Teilintegrierten bleibt das Fahrerhaus des Transporters mit seinen Türen erhalten. Beim Vollintegrierten baut der Hersteller auch die Front selbst." },
      { q: "Gibt es Teilintegrierte unter sechs Metern?", a: "Ja. Sie verzichten meist auf ein festes Heckbett und nutzen stattdessen ein Hubbett über der Sitzgruppe." },
    ],
    related: ["/wohnmobile/vollintegriert", "/wohnmobile/einzelbetten", "/wohnmobile/bis-3-5-tonnen"],
  },
  {
    path: "/wohnmobile/vollintegriert", label: "Vollintegriert", group: "typ", category: "vollintegriert", filter: { typ: ["vollintegriert"] },
    h1: "Vollintegriertes Wohnmobil kaufen", title: "Vollintegriertes Wohnmobil kaufen: Liner und Kompakte",
    description: "Vollintegrierte Wohnmobile mit großer Frontscheibe und durchgehendem Wohnraum. Neu und gebraucht, mit Angaben zu Gewicht und Führerschein.",
    intro: "Beim Vollintegrierten gehen Fahrerhaus und Wohnraum ineinander über. Das schafft viel Platz, gute Sicht nach vorn und meist auch eine bessere Isolierung im Frontbereich.",
    sections: [
      { h: "Für wen ein Vollintegrierter passt", p: ["Er lohnt sich für alle, die wochenlang unterwegs sind und auch im Winter fahren. Doppelböden, Warmwasserheizung und große Tanks findet man in dieser Klasse häufiger als in jeder anderen."] },
      { h: "Gewicht und Führerschein", p: ["Viele Vollintegrierte sind schwerer als 3,5 Tonnen. Dann brauchst du derzeit in der Regel die Klasse C1, und es gelten andere Regeln bei Tempo, Überholverboten und Maut. Klär das vor der Besichtigung."] },
      { h: "Darauf solltest du achten", ul: ["Frag nach dem Preis und der Verfügbarkeit der Frontscheibe. Sie ist ein Spezialteil.", "Prüf Hubbett und Verdunklung der Front auf leichten Lauf.", "Lass dir Service und Ersatzteile für den Aufbau erklären, nicht nur für das Fahrgestell."] },
    ],
    faq: [
      { q: "Gibt es Vollintegrierte bis 3,5 Tonnen?", a: "Ja, vor allem kompakte Modelle. Achte dann besonders auf die Zuladung, sie ist oft knapp." },
      { q: "Was bedeutet Liner?", a: "So heißen große, schwere Vollintegrierte der Oberklasse. Sie bauen oft auf Lkw-Fahrgestellen auf." },
    ],
    related: ["/wohnmobile/teilintegriert", "/wohnmobile/queensbett", "/ratgeber/fuehrerschein-wohnmobil"],
  },
  {
    path: "/wohnmobile/alkoven", label: "Alkoven", group: "typ", category: "alkoven", filter: { typ: ["alkoven"] },
    h1: "Alkoven-Wohnmobil kaufen", title: "Alkoven-Wohnmobil kaufen: viel Platz für Familien",
    description: "Alkoven-Wohnmobile mit bis zu sieben Schlafplätzen, neu und gebraucht. Mit Grundriss, Gurtplätzen und Gewicht zum Filtern.",
    intro: "Den Alkoven erkennt man an der Schlafnische über dem Fahrerhaus. Kein anderer Typ bietet auf gleicher Länge so viele feste Schlafplätze.",
    sections: [
      { h: "Für wen ein Alkoven passt", p: ["Er ist das klassische Familienmobil. Die Eltern schlafen oben oder hinten, die Kinder in Etagenbetten, und die Sitzgruppe muss abends nicht umgebaut werden."] },
      { h: "Vor- und Nachteile", ul: ["Vorteil: viele feste Betten und viel Stauraum", "Vorteil: gebraucht oft günstiger als gleich alte Teilintegrierte", "Nachteil: mehr Höhe, mehr Seitenwind, höherer Verbrauch"] },
      { h: "Darauf solltest du achten", ul: ["Untersuch die Ecken und Kanten des Alkovens zuerst. Hier dringt Wasser besonders gern ein.", "Zähl Gurtplätze, nicht nur Schlafplätze. Beide Zahlen stehen bei uns im Inserat.", "Frag, ob das Fahrzeug vermietet wurde, und lass dir das Serviceheft zeigen."] },
    ],
    faq: [
      { q: "Dürfen Kinder während der Fahrt im Alkoven liegen?", a: "Nein. Während der Fahrt müssen alle angeschnallt auf zugelassenen Sitzplätzen sitzen." },
      { q: "Wie hoch ist ein Alkoven?", a: "Meist um drei Meter oder etwas mehr. Mit Dachaufbauten wie Klimaanlage oder Sat-Antenne kommt noch etwas dazu." },
    ],
    related: ["/wohnmobile/etagenbett", "/wohnmobile/familie", "/wohnmobile/teilintegriert"],
  },
  {
    path: "/wohnwagen", label: "Wohnwagen", group: "typ", category: "wohnwagen", filter: { typ: ["wohnwagen"] },
    h1: "Wohnwagen kaufen", title: "Wohnwagen kaufen: neu und gebraucht, von Händlern und privat",
    description: "Wohnwagen für Paare und Familien in Deutschland, Österreich und der Schweiz. Mit Gewicht, Grundriss und Schlafplätzen zum Filtern.",
    intro: "Ein Wohnwagen bietet viel Wohnraum fürs Geld, und am Urlaubsort bleibt das Auto frei. Entscheidend ist, dass Zugfahrzeug, Führerschein und Anhänger zusammenpassen.",
    sections: [
      { h: "Passt der Wohnwagen zu deinem Auto?", p: ["Im Fahrzeugschein deines Autos steht die zulässige Anhängelast. Das tatsächliche Gewicht des Wohnwagens darf sie nicht überschreiten, ebenso wenig die Stützlast.", "Mit Klasse B darf die Kombination in der Regel bis 3,5 Tonnen wiegen, mit der Erweiterung B96 bis 4,25 Tonnen. Darüber brauchst du Klasse BE."] },
      { h: "Darauf solltest du achten", ul: ["Lass die Feuchtigkeit messen, vor allem an Fensterecken, Dachkanten und im Bug.", "Prüf das Alter der Reifen. Wohnwagen stehen viel, die Reifen altern trotzdem.", "Teste Auflaufbremse, Stützen und alle Lampen am Zugfahrzeug.", "Frag nach der Tempo-100-Zulassung, wenn du viel Autobahn fährst."] },
      { h: "Praktisches Zubehör", ul: ["Mover: rangiert den Wohnwagen per Fernbedienung", "Antischlingerkupplung: beruhigt das Gespann", "Markise oder Vorzeltleiste: vergrößert den Wohnraum"] },
    ],
    faq: [
      { q: "Muss ein Wohnwagen zur Gasprüfung?", a: "Ja, wenn eine Flüssiggasanlage eingebaut ist. In Deutschland ist die Prüfung seit Juni 2025 alle zwei Jahre Pflicht, unabhängig von der Hauptuntersuchung." },
      { q: "Was bedeutet Aufbaulänge?", a: "Das ist die Länge des Wohnraums ohne Deichsel. Für Fähre und Stellplatz zählt die Gesamtlänge, die bei uns im Inserat steht." },
    ],
    related: ["/wohnmobile/etagenbett", "/wohnmobile/einzelbetten", "/ratgeber/gebrauchtes-wohnmobil-pruefen"],
  },
  {
    path: "/wohnmobile/einzelbetten", label: "Einzelbetten", group: "grundriss", bed: "einzelbetten", filter: { bett: ["einzelbetten"] },
    h1: "Wohnmobil mit Einzelbetten kaufen", title: "Wohnmobil mit Einzelbetten kaufen: Angebote und Tipps",
    description: "Wohnmobile und Wohnwagen mit Einzelbetten in Längsrichtung. Beide stehen auf, ohne den anderen zu wecken. Neu und gebraucht.",
    intro: "Zwei getrennte Betten in Fahrtrichtung: Jeder steigt auf seiner Seite aus. Das ist bei Paaren einer der beliebtesten Grundrisse.",
    sections: [
      { h: "Was für Einzelbetten spricht", ul: ["Niemand klettert nachts über den anderen.", "Die Liegeflächen sind oft 1,90 bis 2 Meter lang, gut für große Menschen.", "Darunter ist Platz für eine hohe Heckgarage oder Kleiderschränke."] },
      { h: "Was dagegen spricht", p: ["Einzelbetten brauchen Länge. Im Kastenwagen gibt es sie meist erst ab rund 6,30 Metern, im Teilintegrierten ab etwa 6,70 Metern."] },
      { h: "Bei der Besichtigung", ul: ["Miss beide Betten nach. Oft ist eines etwas kürzer.", "Prüf, ob sich der Mittelgang mit einem Polster zur großen Liegefläche schließen lässt.", "Achte auf die Höhe der Stufen und die Kopffreiheit unter den Oberschränken."] },
    ],
    faq: [{ q: "Kann man aus Einzelbetten ein Doppelbett machen?", a: "In vielen Modellen ja. Ein Einsatz mit Zusatzpolster füllt den Gang zwischen den Betten." }],
    related: ["/wohnmobile/queensbett", "/wohnmobile/querbett", "/wohnmobile/teilintegriert"],
  },
  {
    path: "/wohnmobile/querbett", label: "Querbett", group: "grundriss", bed: "querbett", filter: { bett: ["querbett"] },
    h1: "Wohnmobil mit Querbett kaufen", title: "Wohnmobil mit Querbett kaufen: kurz und praktisch",
    description: "Wohnmobile und Kastenwagen mit Querbett im Heck. Kompakte Außenlänge, großer Stauraum darunter. Neu und gebraucht.",
    intro: "Das Querbett liegt quer im Heck und spart dadurch Fahrzeuglänge. In Kastenwagen um sechs Meter ist es der Standard.",
    sections: [
      { h: "Was für das Querbett spricht", ul: ["Kurze Fahrzeuge mit festem Bett werden erst dadurch möglich.", "Unter dem Bett entsteht ein großer Stauraum, der sich oft durch die Hecktüren beladen lässt.", "Der übrige Wohnraum bleibt größer."] },
      { h: "Was dagegen spricht", p: ["Die Bettlänge ist durch die Fahrzeugbreite begrenzt. Wer größer als etwa 1,85 Meter ist, sollte unbedingt Probe liegen. Außerdem muss die Person hinten über die vordere steigen."] },
      { h: "Bei der Besichtigung", ul: ["Leg dich ausgestreckt hin, auch zu zweit.", "Prüf Lattenrost und Matratze auf Durchlüftung. An der Hecktür bildet sich leicht Kondenswasser.", "Teste, ob sich das Bett für sperriges Gepäck hochklappen lässt."] },
    ],
    faq: [{ q: "Gibt es verbreiterte Querbetten?", a: "Ja. Manche Kastenwagen haben Seitenverkleidungen, die nach außen gewölbt sind und einige Zentimeter mehr Liegelänge bringen." }],
    related: ["/wohnmobile/kastenwagen", "/wohnmobile/einzelbetten", "/wohnmobile/unter-6-meter"],
  },
  {
    path: "/wohnmobile/queensbett", label: "Queensbett", group: "grundriss", bed: "queensbett", filter: { bett: ["queensbett"] },
    h1: "Wohnmobil mit Queensbett kaufen", title: "Wohnmobil mit Queensbett kaufen: von drei Seiten zugänglich",
    description: "Wohnmobile mit frei stehendem Queensbett. Bequemer Einstieg von beiden Seiten, neu und gebraucht, von Händlern und privat.",
    intro: "Das Queensbett steht frei im Raum und ist von drei Seiten erreichbar. Es kommt dem Schlafzimmer zu Hause am nächsten.",
    sections: [
      { h: "Was für das Queensbett spricht", ul: ["Beide können jederzeit aufstehen, ohne zu klettern.", "Links und rechts bleibt Platz für Ablagen und Kleiderschränke.", "Betten machen geht so leicht wie zu Hause."] },
      { h: "Was dagegen spricht", p: ["Es braucht viel Grundfläche. Die meisten Fahrzeuge mit Queensbett sind länger als sieben Meter, und die Matratze ist am Fußende oft schmaler."] },
      { h: "Bei der Besichtigung", ul: ["Prüf, ob sich die Liegefläche verschieben oder in der Höhe verstellen lässt.", "Miss die Durchgänge neben dem Bett.", "Schau, wie hoch die Garage bleibt, wenn das Bett tief steht."] },
    ],
    faq: [{ q: "Wie breit ist ein Queensbett?", a: "Üblich sind etwa 1,40 bis 1,60 Meter. Die genauen Maße unterscheiden sich je Modell, miss am besten selbst nach." }],
    related: ["/wohnmobile/einzelbetten", "/wohnmobile/vollintegriert", "/wohnmobile/teilintegriert"],
  },
  {
    path: "/wohnmobile/hubbett", label: "Hubbett", group: "grundriss", bed: "hubbett", filter: { bett: ["hubbett"] },
    h1: "Wohnmobil mit Hubbett kaufen", title: "Wohnmobil mit Hubbett kaufen: mehr Raum am Tag",
    description: "Wohnmobile mit Hubbett über der Sitzgruppe oder im Fahrerhaus. Kompakt gebaut, abends mit zwei zusätzlichen Schlafplätzen.",
    intro: "Ein Hubbett verschwindet tagsüber unter der Decke und senkt sich abends über die Sitzgruppe. So bleibt auch in kurzen Fahrzeugen viel Wohnraum.",
    sections: [
      { h: "Zwei Arten von Hubbetten", ul: ["Als Hauptbett: ersetzt das feste Heckbett und macht Teilintegrierte unter sechs Metern möglich", "Als Zusatzbett: ergänzt ein festes Bett um zwei Schlafplätze für Kinder oder Gäste"] },
      { h: "Was dagegen spricht", p: ["Ist das Bett unten, lässt sich die Sitzgruppe nicht oder nur eingeschränkt nutzen. Wer unterschiedlich schlafen geht, sollte das ausprobieren."] },
      { h: "Bei der Besichtigung", ul: ["Fahr das Bett mehrmals hoch und runter, elektrisch oder von Hand.", "Achte auf ruhigen Lauf und eine sichere Verriegelung.", "Prüf Leiter, Rausfallschutz und die zulässige Belastung."] },
    ],
    faq: [{ q: "Darf man im Hubbett zu zweit schlafen?", a: "Meist ja. Maßgeblich ist die zulässige Belastung, die der Hersteller in der Bedienungsanleitung angibt." }],
    related: ["/wohnmobile/teilintegriert", "/wohnmobile/unter-6-meter", "/wohnmobile/familie"],
  },
  {
    path: "/wohnmobile/etagenbett", label: "Etagenbett", group: "grundriss", bed: "etagenbett", filter: { bett: ["etagenbett"] },
    h1: "Wohnmobil mit Etagenbett kaufen", title: "Wohnmobil und Wohnwagen mit Etagenbett kaufen",
    description: "Wohnmobile und Wohnwagen mit Etagenbetten für Familien. Feste Schlafplätze für die Kinder, neu und gebraucht.",
    intro: "Mit Etagenbetten haben Kinder ihren eigenen Platz, tagsüber zum Spielen und nachts zum Schlafen. Die Sitzgruppe bleibt aufgebaut.",
    sections: [
      { h: "Was für Etagenbetten spricht", ul: ["Kinder können schlafen, während die Eltern noch vorn sitzen.", "Das untere Bett lässt sich oft hochklappen und schafft Platz für Räder.", "Auf kleiner Fläche entstehen zwei feste Schlafplätze."] },
      { h: "Bei der Besichtigung", ul: ["Prüf Länge, Breite und zulässige Belastung. Manche Betten sind nur für Kinder gedacht.", "Achte auf Fenster, Licht und Lüftung in beiden Etagen.", "Teste Leiter und Rausfallschutz.", "Zähl die Gurtplätze, damit auch alle mitfahren dürfen."] },
    ],
    faq: [{ q: "Ab welchem Alter dürfen Kinder oben schlafen?", a: "Oft wird für das obere Bett ein Alter ab sechs Jahren empfohlen. Richte dich nach der Angabe des Herstellers und nach deinem Kind." }],
    related: ["/wohnmobile/familie", "/wohnmobile/alkoven", "/wohnwagen"],
  },
  {
    path: "/wohnmobile/bis-3-5-tonnen", label: "Bis 3,5 Tonnen", group: "wunsch", filter: { typ: ["kastenwagen", "campingbus", "teilintegriert", "vollintegriert", "alkoven"], gewichtBis: 3500 },
    h1: "Wohnmobile bis 3,5 Tonnen", title: "Wohnmobile bis 3,5 t kaufen: mit Führerschein Klasse B fahren",
    description: "Wohnmobile bis 3,5 Tonnen zulässiges Gesamtgewicht, die du mit Klasse B fahren darfst. Mit Zuladung im Inserat und Rechner im Ratgeber.",
    intro: "3,5 Tonnen sind die wichtigste Grenze beim Wohnmobilkauf. Bis dahin genügt der normale Autoführerschein, und das Fahrzeug wird im Verkehr weitgehend wie ein Pkw behandelt.",
    sections: [
      { h: "Der Haken ist die Zuladung", p: ["Das zulässige Gesamtgewicht schließt alles ein: Menschen, Wasser, Gas, Fahrräder und Gepäck. Bei gut ausgestatteten Fahrzeugen bleiben manchmal nur wenige hundert Kilogramm.", "Bei uns steht die rechnerische Zuladung im Inserat, sobald der Verkäufer beide Gewichte angibt. Mit unserem Rechner im Ratgeber prüfst du, ob sie für dich reicht."] },
      { h: "So bleibst du im Rahmen", ul: ["Fahr vor dem Kauf auf eine öffentliche Waage.", "Rechne nachgerüstete Extras wie Markise, Solar und Zweitbatterie mit ein.", "Fahr mit wenig Wasser los und füll erst am Ziel auf.", "Frag, ob das Fahrzeug technisch aufgelastet werden kann, falls du mehr brauchst."] },
    ],
    faq: [
      { q: "Darf ich mit Klasse B bald schwerere Wohnmobile fahren?", a: "Eine neue EU-Richtlinie sieht Klasse B für Wohnmobile bis 4,25 Tonnen vor, mit zusätzlicher Schulung oder Prüfung. Sie gilt erst, wenn dein Land sie umgesetzt hat. Den aktuellen Stand findest du im Ratgeber." },
      { q: "Was passiert bei Überladung?", a: "Es drohen Bußgelder, im Ausland oft deutlich höhere als in Deutschland, und die Weiterfahrt kann untersagt werden. Außerdem verlängert sich der Bremsweg." },
    ],
    related: ["/ratgeber/zuladung-berechnen", "/ratgeber/fuehrerschein-wohnmobil", "/wohnmobile/kastenwagen"],
  },
  {
    path: "/wohnmobile/unter-6-meter", label: "Unter 6 Meter", group: "wunsch", filter: { typ: ["kastenwagen", "campingbus", "teilintegriert", "vollintegriert", "alkoven"], laengeBis: 600 },
    h1: "Wohnmobile unter 6 Metern", title: "Wohnmobile unter 6 Metern kaufen: kompakt und wendig",
    description: "Kompakte Wohnmobile bis 6 Meter Länge: Campingbusse, Kastenwagen und kurze Teilintegrierte, neu und gebraucht.",
    intro: "Unter sechs Metern wird vieles einfacher: parken, rangieren und oft auch die Fährüberfahrt, denn manche Reedereien staffeln ihre Preise nach Länge.",
    sections: [
      { h: "Diese Typen kommen infrage", ul: ["Campingbusse um fünf Meter: alltagstauglich, meist ohne Bad", "Kastenwagen mit 5,41 oder 5,99 Metern: festes Querbett und kleine Nasszelle", "Kurze Teilintegrierte: Hubbett statt Heckbett, dafür ein großes Bad"] },
      { h: "Darauf solltest du achten", ul: ["Fahrradträger und Anhängerkupplung verlängern das Fahrzeug. Für die Fähre zählt die Gesamtlänge.", "Prüf, ob alle Personen gleichzeitig sitzen, stehen und schlafen können.", "Vergleich den Stauraum, nicht nur die Länge."] },
    ],
    faq: [{ q: "Gibt es kurze Wohnmobile mit festem Bett?", a: "Ja, vor allem Kastenwagen mit Querbett im Heck. Einzelbetten passen unter sechs Metern nur selten hinein." }],
    related: ["/wohnmobile/campingbus", "/wohnmobile/kastenwagen", "/wohnmobile/hubbett"],
  },
  {
    path: "/wohnmobile/familie", label: "Für Familien", group: "wunsch", filter: { typ: ["kastenwagen", "campingbus", "teilintegriert", "vollintegriert", "alkoven"], schlafplaetze: 4, sitzplaetze: 4 },
    h1: "Wohnmobile für Familien", title: "Familien-Wohnmobile kaufen: ab vier Schlaf- und Gurtplätzen",
    description: "Wohnmobile mit mindestens vier Schlafplätzen und vier Gurtplätzen. Alkoven, Teilintegrierte mit Hubbett und Campingbusse für Familien.",
    intro: "Hier findest du nur Fahrzeuge mit mindestens vier Schlafplätzen und vier Sitzen mit Gurt. Das ist nicht dasselbe, und Inserate anderswo nennen oft nur eine der beiden Zahlen.",
    sections: [
      { h: "Welche Grundrisse sich bewähren", ul: ["Etagenbetten im Heck: jedes Kind hat seinen festen Platz", "Alkoven über dem Fahrerhaus: großes Bett, das immer aufgebaut bleibt", "Hubbett: praktisch bei zwei Kindern, die gleichzeitig schlafen gehen"] },
      { h: "Darauf solltest du achten", ul: ["Prüf, ob Kindersitze sicher passen und welche Plätze Isofix haben.", "Rechne die Zuladung für alle Mitfahrenden durch.", "Schau dir den Wassertank an. Zu viert ist er schnell leer.", "Achte auf einen Rausfallschutz an den oberen Betten."] },
    ],
    faq: [{ q: "Welcher Wohnmobiltyp eignet sich für zwei Kinder?", a: "Alkoven bieten den meisten Platz. Wer kompakter reisen möchte, findet Teilintegrierte mit Hubbett oder Campingbusse mit Aufstelldach." }],
    related: ["/wohnmobile/alkoven", "/wohnmobile/etagenbett", "/ratgeber/zuladung-berechnen"],
  },
  {
    path: "/wohnmobile/automatik", label: "Automatik", group: "wunsch", filter: { typ: ["kastenwagen", "campingbus", "teilintegriert", "vollintegriert", "alkoven"], getriebe: "automatik" },
    h1: "Wohnmobile mit Automatik", title: "Wohnmobil mit Automatikgetriebe kaufen",
    description: "Wohnmobile und Campingbusse mit Automatikgetriebe, neu und gebraucht, von Händlern und privat.",
    intro: "Im Stau, am Berg und beim Rangieren nimmt dir die Automatik Arbeit ab. In älteren Wohnmobilen ist sie selten, in jüngeren immer häufiger.",
    sections: [
      { h: "Wandler oder automatisiert", p: ["Moderne Transporter nutzen meist ein Wandlergetriebe, das weich schaltet und gut mit schweren Fahrzeugen zurechtkommt. Ältere Modelle haben oft ein automatisiertes Schaltgetriebe. Es kuppelt selbst, schaltet aber spürbar ruckiger."] },
      { h: "Bei der Probefahrt", ul: ["Fahr am Berg an und rangier rückwärts, am besten auf einer Rampe.", "Achte auf Ruckeln, verzögertes Schalten und Geräusche.", "Frag nach dem letzten Wechsel des Getriebeöls und dem vorgeschriebenen Intervall."] },
    ],
    faq: [{ q: "Verbraucht ein Wohnmobil mit Automatik mehr?", a: "Bei aktuellen Wandlergetrieben mit vielen Gängen ist der Unterschied gering. Bei älteren Fahrzeugen kann er größer sein." }],
    related: ["/wohnmobile/teilintegriert", "/wohnmobile/campingbus", "/wohnmobile/vollintegriert"],
  },
  {
    path: "/wohnmobile/autark-mit-solar", label: "Autark mit Solar", group: "wunsch", filter: { extras: ["solar"] },
    h1: "Autarke Wohnmobile mit Solar", title: "Wohnmobil mit Solaranlage kaufen: autark stehen",
    description: "Wohnmobile und Wohnwagen mit Solaranlage für Tage ohne Landstrom. Filter für Lithium-Batterie und Wechselrichter.",
    intro: "Mit Solar auf dem Dach stehst du auch ohne Steckdose länger. Wie lange, bestimmen Batterie, Wasser und dein Verbrauch.",
    sections: [
      { h: "Was zusammenpassen muss", ul: ["Solarleistung: lädt tagsüber nach, im Sommer deutlich mehr als im Winter", "Batterie: speichert für Abend und Schlechtwetter. LiFePO4-Akkus lassen sich weiter entladen als Blei-Akkus und wiegen weniger.", "Wechselrichter: liefert 230 Volt für Laptop, Föhn oder Kaffeemaschine", "Wasser- und Abwassertank: sind oft früher am Ende als der Strom"] },
      { h: "Bei der Besichtigung", ul: ["Lass dir am Batteriemonitor Ladestrom und Ladezustand zeigen.", "Frag, wer die Anlage eingebaut hat, und sieh dir Verkabelung und Sicherungen an.", "Prüf die Klebestellen der Module und die Kabeldurchführung im Dach.", "Such nach Rechnungen. Sie belegen Alter und Garantie."] },
    ],
    faq: [{ q: "Wie viel Solar braucht ein Wohnmobil?", a: "Das hängt vom Verbrauch ab. Für Licht, Wasserpumpe und Handys genügt wenig, für Kompressorkühlschrank, Laptop oder Kaffeemaschine braucht es deutlich mehr. Rechne deine Geräte zusammen." }],
    related: ["/wohnmobile/kastenwagen", "/wohnmobile/bis-3-5-tonnen", "/ratgeber/zuladung-berechnen"],
  },
];

export const topicByPath = (path: string) => TOPICS.find((t) => t.path === path);

/** Passende Themenseite zu einem einzelnen Filter, z. B. für interne Links und Canonicals. */
export const topicForCategory = (c: Category) => TOPICS.find((t) => t.category === c)!.path;
export const topicForBed = (b: Bed) => TOPICS.find((t) => t.bed === b)!.path;
