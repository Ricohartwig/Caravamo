import type { Manufacturer } from "@/lib/manufacturers";

export type ManufacturerSeries = {
  name: string;
  blurb: string;
  focus?: string;
};

export type ManufacturerProfile = {
  headline: string;
  usps: readonly string[];
  history: string;
  founded?: string;
  headquarters?: string;
  series?: readonly ManufacturerSeries[];
  vehicleTypes: readonly string[];
  seoBody: string;
};

/** Recherchierbare Markenfakten – keine erfundenen Inseratszahlen oder Preise. */
const profiles: Record<string, ManufacturerProfile> = {
  challenger: {
    headline: "Challenger • Alltagstaugliche Reisemobile aus der Trigano-Gruppe",
    usps: ["Teilintegrierte mit Garage", "Clevere Grundrisse", "Alltag & Reise", "Trigano-Gruppe"],
    history:
      "Challenger ist die französische Reisemobil-Marke der Trigano-Gruppe und baut seit Jahrzehnten Wohnmobile und Campervans für Reisende, die Alltag und Urlaub verbinden wollen.",
    headquarters: "Frankreich (Trigano)",
    series: [
      { name: "Break / Graphite", blurb: "Kompakte und mittelgroße Teilintegrierte mit starkem Alltagsfokus.", focus: "Teilintegriert" },
      { name: "X250 / Vans", blurb: "Kastenwagen-Camper für Stadt und Wochenendtrip.", focus: "Campervan" },
    ],
    vehicleTypes: ["Teilintegriert", "Kastenwagen (Campervan)", "Alkoven"],
    seoBody:
      "Challenger gehört zur Trigano-Gruppe und ist für durchdachte Teilintegrierte, praktische Garagen und alltagstaugliche Ausstattung bekannt. Viele Layouts sind mit Schwestermarken wie Chausson verwandt und daher am Markt gut vergleichbar. Wer ein Challenger Wohnmobil kaufen möchte, findet bei Caravamo aktuelle Inserate von Privat und Händlern – von kompakten Break-Modellen bis zu familientauglichen Grundrissen. Filtere nach Aufbau, Preis, Baujahr und Ausstattung und vergleiche ähnliche Marken im gleichen Konzernumfeld.",
  },
  "mini-freestyle": {
    headline: "Mini Freestyle • Leichte Wohnwagen für kompakte Gespanne",
    usps: ["Leichtes Zuggewicht", "Kompakte Maße", "Einsteigerfreundlich", "Trigano"],
    history:
      "Mini Freestyle ist die Wohnwagenmarke der Trigano-Gruppe für kompakte und leichte Caravans – gedacht für Paare und kleine Familien mit überschaubarem Zugfahrzeug.",
    headquarters: "Frankreich (Trigano)",
    vehicleTypes: ["Mini-Wohnwagen (Tear Drop)", "Familien-Wohnwagen", "Hubdach-Wohnwagen"],
    seoBody:
      "Mini Freestyle richtet sich an Camper, die ein leichtes Gespann und unkompliziertes Handling suchen. Typisch sind klare Grundrisse, geringes Leergewicht und kompakte Außenmaße. Auf Caravamo findest du Mini Freestyle Wohnwagen zum Kauf, sobald Händler oder Privatpersonen ein Angebot einstellen – inklusive Filter nach Preis, Länge und Ausstattung.",
  },
  mooveo: {
    headline: "Mooveo • Moderne Reisemobile der Groupe Pilote",
    usps: ["Campervans & Teilintegrierte", "Modernes Design", "Preis-Leistung", "Groupe Pilote"],
    history:
      "Mooveo gehört zur Groupe Pilote und positioniert sich als zugängliche Marke für Wohnmobile und Campervans mit zeitgemäßer Optik.",
    headquarters: "Frankreich (Groupe Pilote)",
    vehicleTypes: ["Teilintegriert", "Kastenwagen (Campervan)", "Vollintegriert"],
    seoBody:
      "Mooveo setzt auf moderne Optik, sinnvolle Ausstattung und ein attraktives Preis-Leistungs-Verhältnis aus dem Pilote-Umfeld – ohne in die oberste Preisklasse zu gehen. Bei Caravamo erscheinen Mooveo Inserate, sobald Fahrzeuge auf dem Marktplatz angeboten werden. Vergleiche parallel Pilote- und Frankia-Angebote, wenn du im gleichen Konzernsegment suchst.",
  },
  hymer: {
    headline: "Hymer • Premium-Reisemobile & Innovation seit 1957",
    usps: ["Erfinder des Hymermobils", "Made in Germany (Bad Waldsee)", "Qualität & Wertbeständigkeit", "Campervans bis Liner"],
    history:
      "Seit der Gründung 1957 in Bad Waldsee steht Hymer für Premium-Reisemobile, technische Innovation und hohe Wiederverkaufswerte. Die Marke der Erwin Hymer Group deckt Campervans, Teilintegrierte und vollintegrierte Linien ab und gilt als eine der bekanntesten Camper-Marken Europas.",
    founded: "1957 (Erwin Hymer)",
    headquarters: "Bad Waldsee, Deutschland",
    series: [
      { name: "B-Klasse / MasterLine", blurb: "Vollintegrierte Premiumklasse mit Fokus auf Komfort und Fahrdynamik.", focus: "Vollintegriert" },
      { name: "ML-T / Tramp", blurb: "Teilintegrierte Allrounder für Paare und Vielreisende.", focus: "Teilintegriert" },
      { name: "Grand Canyon / Free", blurb: "Campervans und kompakte Konzepte für Alltag und Kurzreisen.", focus: "Campervan" },
      { name: "Exsis / Venture", blurb: "Kompaktere Reisemobile mit starkem Fokus auf Wendigkeit.", focus: "Teilintegriert" },
    ],
    vehicleTypes: ["Kastenwagen (Campervan)", "Teilintegriert", "Vollintegriert", "Alkoven"],
    seoBody:
      "Hymer aus Bad Waldsee zählt zu den bekanntesten Wohnmobil-Marken Europas. Die Erwin-Hymer-Group-Marke steht für Premium-Qualität, durchdachte Innovationen und ein breites Portfolio von Campervans bis vollintegrierten Reisemobilen. Viele Modelle setzen auf Komfort, Aerodynamik und Selbstversorgung – inklusive Partnerschaften bei Basisfahrzeugen im Premiumsegment. Hymer-Fahrzeuge genießen hohe Wiederverkaufswerte und richten sich an Käufer, die Langlebigkeit suchen. Auf Caravamo kannst du Hymer Wohnmobile und Campervans von Privat und Fachhändlern vergleichen, nach Aufbau filtern und ähnliche Marken der Gruppe entdecken.",
  },
  dethleffs: {
    headline: "Dethleffs • Familien-Wohnmobile und Wohnwagen aus Isny",
    usps: ["Familienlayouts", "Alkoven & Teilintegrierte", "Wohnwagen & Reisemobile", "Erwin Hymer Group"],
    history:
      "Dethleffs wurde 1931 gegründet und gehört zu den traditionsreichsten Camper-Marken Deutschlands. Seit Jahrzehnten steht die Marke aus Isny für familienfreundliche Grundrisse und ein breites Aufbau-Portfolio.",
    founded: "1931",
    headquarters: "Isny im Allgäu, Deutschland",
    series: [
      { name: "Trend / Pulse", blurb: "Familienfreundliche Teilintegrierte und Alkoven mit praxisnahen Layouts.", focus: "Familien" },
      { name: "Globetrotter / Esprit", blurb: "Komfortorientierte Reisemobile für längere Touren.", focus: "Teilintegriert" },
      { name: "c'go / Wohnwagen", blurb: "Caravans für Einsteiger und Familien.", focus: "Wohnwagen" },
    ],
    vehicleTypes: ["Alkoven", "Teilintegriert", "Vollintegriert", "Familien-Wohnwagen"],
    seoBody:
      "Dethleffs ist eine der traditionsreichsten Camper-Marken Deutschlands und gehört zur Erwin Hymer Group. Bekannt ist die Marke für familienfreundliche Grundrisse, Alkoven-Modelle und zuverlässige Reisemobile aus Isny. Ob Paar oder Familie – Dethleffs deckt viele Nutzungsprofile ab. Bei Caravamo findest du Dethleffs Wohnmobile und Wohnwagen, sobald passende Inserate verfügbar sind, inklusive Filter nach Schlafplätzen, Aufbau und Preis.",
  },
  knaus: {
    headline: "Knaus • Moderne Mittelklasse aus Jandelsbrunn",
    usps: ["Modernes Design", "Campervans bis Wohnwagen", "Knaus Tabbert", "Mittelklasse"],
    history:
      "Knaus aus Jandelsbrunn ist die Leitmarke der Knaus-Tabbert-Gruppe und steht für modernes Design in der Mittelklasse – von Campervans über Teilintegrierte bis zu Wohnwagen.",
    founded: "1960",
    headquarters: "Jandelsbrunn, Deutschland",
    series: [
      { name: "BoxLife / BoxStar", blurb: "Campervans und kompakte Kastenwagen für Alltag und Reise.", focus: "Campervan" },
      { name: "Van TI / Live TI", blurb: "Teilintegrierte mit zeitgemäßer Optik und Alltagstauglichkeit.", focus: "Teilintegriert" },
      { name: "Südwind / Sport", blurb: "Wohnwagen-Baureihen für Paare und Familien.", focus: "Wohnwagen" },
    ],
    vehicleTypes: ["Kastenwagen (Campervan)", "Teilintegriert", "Vollintegriert", "Familien-Wohnwagen"],
    seoBody:
      "Knaus spricht Käufer an, die zeitgemäße Optik und alltagstaugliche Technik verbinden wollen. Das Portfolio reicht von Campervans über Teilintegrierte bis zu Wohnwagen. Auf Caravamo kannst du Knaus Fahrzeuge suchen, Angebote direkt vergleichen und verwandte Marken wie Weinsberg, Tabbert oder Morelo entdecken.",
  },
  hobby: {
    headline: "Hobby • Europas Volumenmarke für Wohnwagen und Reisemobile",
    usps: ["Große Modellvielfalt", "Einstieg & Mittelklasse", "Wohnwagen & Reisemobile", "Fockbek"],
    history:
      "Hobby gehört seit der Gründung 1965 zu den produktivsten Caravan- und Reisemobil-Herstellern Europas und bedient Einsteiger ebenso wie erfahrene Camper.",
    founded: "1965",
    headquarters: "Fockbek, Deutschland",
    series: [
      { name: "OnTour / De Luxe", blurb: "Wohnwagen vom Einstieg bis zur komfortablen Mittelklasse.", focus: "Wohnwagen" },
      { name: "Optima / Siesta", blurb: "Teilintegrierte und Reisemobile für Paare und Familien.", focus: "Teilintegriert" },
      { name: "Vantana", blurb: "Campervan-Konzepte für kompaktes Reisen.", focus: "Campervan" },
    ],
    vehicleTypes: ["Familien-Wohnwagen", "Teilintegriert", "Kastenwagen (Campervan)", "Alkoven"],
    seoBody:
      "Hobby bietet ein sehr breites Portfolio von leichten Wohnwagen bis zu teilintegrierten Reisemobilen. Die Fahrzeuge sind weit verbreitet und gut am Gebrauchtmarkt vertreten. Bei Caravamo erscheinen Hobby Inserate mit Filtern nach Preis, Baujahr und Ausstattung – ohne künstliche Angebotszahlen, sondern mit dem aktuellen Bestand auf dem Marktplatz.",
  },
  buerstner: {
    headline: "Bürstner • Designstarke Reisemobile und Wohnwagen",
    usps: ["Modernes Interieur", "Klare Linien", "Teilintegrierte & Wohnwagen", "Erwin Hymer Group"],
    history:
      "Bürstner steht für designstarke Wohnmobile und Wohnwagen innerhalb der Erwin Hymer Group und verbindet modernes Interieur mit alltagstauglichen Layouts.",
    founded: "1958",
    headquarters: "Kehl am Rhein, Deutschland",
    series: [
      { name: "Lyseo / Limited", blurb: "Teilintegrierte mit starkem Design- und Komfortfokus.", focus: "Teilintegriert" },
      { name: "Campeo / Eliseo", blurb: "Campervans und kompakte Konzepte.", focus: "Campervan" },
      { name: "Averso / Premio", blurb: "Wohnwagen mit klarer Formensprache.", focus: "Wohnwagen" },
    ],
    vehicleTypes: ["Teilintegriert", "Kastenwagen (Campervan)", "Vollintegriert", "Familien-Wohnwagen"],
    seoBody:
      "Ob Teilintegrierter oder Caravan – Bürstner ist eine der sichtbarsten Marken auf dem deutschsprachigen Markt. Auf Caravamo findest du Bürstner Angebote zum direkten Vergleich, inklusive Typfilter und Sortierung nach Preis oder Erstzulassung.",
  },
  carthago: {
    headline: "Carthago • Premium-Integrierte und Liner aus Aulendorf",
    usps: ["Hochwertige Integrierte", "Starke Isolation", "Ganzjahres-Tauglichkeit", "Unabhängige Premiummarke"],
    history:
      "Carthago ist eine unabhängige Premiummarke aus Aulendorf und bekannt für hochwertige vollintegrierte Reisemobile mit solider Isolation und hochwertigen Materialien.",
    founded: "1979",
    headquarters: "Aulendorf, Deutschland",
    series: [
      { name: "c-compactline / c-tourliner", blurb: "Premium-Integrierte für anspruchsvolle Langstrecken.", focus: "Vollintegriert" },
      { name: "Chic / Liner", blurb: "Große Premium- und Luxusliner mit maximalem Komfort.", focus: "Linermobil" },
      { name: "Malibu (Schwester)", blurb: "Verwandte Van- und Reisemobil-Konzepte der Carthago-Familie.", focus: "Campervan" },
    ],
    vehicleTypes: ["Vollintegriert", "Linermobil", "Teilintegriert", "Kastenwagen (Campervan)"],
    seoBody:
      "Carthago richtet sich an Käufer, die Langstreckenkomfort und Qualität priorisieren. Bei Caravamo kannst du Carthago Wohnmobile suchen, sobald Inserate vorliegen, und parallel Malibu-Angebote aus dem gleichen Markenumfeld prüfen.",
  },
  adria: {
    headline: "Adria • Slowenisches Design mit starkem Preis-Leistungs-Verhältnis",
    usps: ["Modernes Design", "Wohnwagen & Reisemobile", "Campervans", "Trigano"],
    history:
      "Adria aus Novo mesto (Slowenien) gehört zur Trigano-Gruppe und ist für modernes Design und ein starkes Preis-Leistungs-Verhältnis bekannt.",
    founded: "1965",
    headquarters: "Novo mesto, Slowenien",
    series: [
      { name: "Twin / Active", blurb: "Campervans und kompakte Alltagsmodelle.", focus: "Campervan" },
      { name: "Matrix / Coral", blurb: "Teilintegrierte und integrierte Reisemobile.", focus: "Teilintegriert" },
      { name: "Adora / Alpina", blurb: "Wohnwagen vom Einstieg bis zur Komfortklasse.", focus: "Wohnwagen" },
    ],
    vehicleTypes: ["Kastenwagen (Campervan)", "Teilintegriert", "Vollintegriert", "Familien-Wohnwagen"],
    seoBody:
      "Das Adria-Angebot reicht von Wohnwagen über Campervans bis zu teil- und vollintegrierten Reisemobilen. Auf Caravamo erscheinen Adria Fahrzeuge mit aktuellen Preisen und Ausstattungsdetails – ideal zum Vergleich mit anderen Trigano-Marken wie Challenger oder Chausson.",
  },
  pilote: {
    headline: "Pilote • Französische Leitmarke für Komfort und Fahrdynamik",
    usps: ["Fahrkomfort", "Teilintegrierte", "Premium-Linien", "Groupe Pilote"],
    history:
      "Pilote ist die Leitmarke der Groupe Pilote und bekannt für komfortable Teilintegrierte sowie Premium-Reisemobile mit französischer Bauweise.",
    founded: "1962",
    headquarters: "Frankreich (Groupe Pilote)",
    series: [
      { name: "P-Serie / Evidence", blurb: "Teilintegrierte Allrounder mit Fokus auf Fahrkomfort.", focus: "Teilintegriert" },
      { name: "Galaxy / Pacific", blurb: "Integrierte und Premium-Linien für längere Reisen.", focus: "Vollintegriert" },
    ],
    vehicleTypes: ["Teilintegriert", "Vollintegriert", "Kastenwagen (Campervan)"],
    seoBody:
      "Viele Pilote-Modelle sprechen Paare und Vielreisende an. Bei Caravamo findest du Pilote Wohnmobile – inklusive der bei CarWo häufig angebotenen Baureihen – und kannst Mooveo- sowie Frankia-Angebote aus dem gleichen Konzernumfeld vergleichen.",
  },
  weinsberg: {
    headline: "Weinsberg • Preisbewusste Reisemobile und Wohnwagen",
    usps: ["Preis-Leistung", "Einstieg & Mittelklasse", "Teilintegrierte", "Knaus Tabbert"],
    history:
      "Weinsberg gehört zur Knaus-Tabbert-Gruppe und positioniert sich als preisbewusste Marke für Wohnmobile und Wohnwagen mit praktischen Layouts.",
    headquarters: "Deutschland (Knaus Tabbert)",
    series: [
      { name: "CaraBus / CaraCompact", blurb: "Campervans und kompakte Teilintegrierte.", focus: "Campervan" },
      { name: "CaraLoft / CaraCore", blurb: "Teilintegrierte mit klarem Budgetfokus.", focus: "Teilintegriert" },
    ],
    vehicleTypes: ["Teilintegriert", "Kastenwagen (Campervan)", "Familien-Wohnwagen"],
    seoBody:
      "Weinsberg ist am deutschen Markt stark vertreten und eignet sich für Einsteiger sowie Käufer mit klarem Budget. Auf Caravamo kannst du Weinsberg Inserate nach Preis, Kilometerstand und Erstzulassung filtern.",
  },
  rapido: {
    headline: "Rapido • Französische Reisemobile mit Komfortfokus",
    usps: ["Teilintegrierte", "Vollintegrierte", "Komfortausstattung", "Französische Bauqualität"],
    history:
      "Rapido ist eine der großen französischen Reisemobil-Marken und steht für komfortable Teilintegrierte sowie vollintegrierte Modelle.",
    founded: "1961",
    headquarters: "Mayenne, Frankreich",
    vehicleTypes: ["Teilintegriert", "Vollintegriert", "Kastenwagen (Campervan)"],
    seoBody:
      "Die Rapido-Gruppe umfasst weitere Spezialmarken und bedient anspruchsvolle Camper. Bei Caravamo erscheinen Rapido Angebote, sobald Fahrzeuge inseriert werden – inklusive Vergleich zu Itineo und Westfalia.",
  },
  chausson: {
    headline: "Chausson • Clevere Grundrisse und zugängliche Teilintegrierte",
    usps: ["Intelligente Raumkonzepte", "Teilintegrierte", "Campervans", "Trigano"],
    history:
      "Chausson gehört zur Trigano-Gruppe und ist besonders für clevere Grundrisse und zugängliche Teilintegrierte bekannt.",
    headquarters: "Frankreich (Trigano)",
    series: [
      { name: "Titane / Titanium", blurb: "Teilintegrierte mit starker Raumausnutzung.", focus: "Teilintegriert" },
      { name: "V-Serie", blurb: "Campervans und kompakte Layouts.", focus: "Campervan" },
    ],
    vehicleTypes: ["Teilintegriert", "Kastenwagen (Campervan)", "Alkoven"],
    seoBody:
      "Viele Chausson-Modelle sind baugleich verwandt mit Challenger und daher am Markt gut vergleichbar. Auf Caravamo kannst du Chausson Wohnmobile direkt mit ähnlichen Marken vergleichen.",
  },
  laika: {
    headline: "Laika • Italienisches Design-Reisemobil",
    usps: ["Italienisches Design", "Integrierte", "Campervans", "Erwin Hymer Group"],
    history:
      "Laika steht für italienisches Reisemobil-Design innerhalb der Erwin Hymer Group und kombiniert klare Linien mit komfortablen Grundrissen.",
    headquarters: "Italien (Erwin Hymer Group)",
    vehicleTypes: ["Vollintegriert", "Kastenwagen (Campervan)", "Teilintegriert"],
    seoBody:
      "Laika deckt Campervans bis integrierte Reisemobile ab und richtet sich an designorientierte Käufer. Bei Caravamo findest du Laika Fahrzeuge, sobald Angebote eingestellt sind.",
  },
  "eura-mobil": {
    headline: "Eura Mobil • Robuste deutsche Reisemobile",
    usps: ["Robuste Bauweise", "Teilintegrierte & Alkoven", "Ganzjahresnahe Nutzung", "Trigano"],
    history:
      "Eura Mobil ist die deutsche Reisemobil-Marke in der Trigano-Gruppe und bekannt für robuste, alltagstaugliche Wohnmobile.",
    headquarters: "Deutschland (Trigano)",
    vehicleTypes: ["Teilintegriert", "Alkoven", "Vollintegriert"],
    seoBody:
      "Eura Mobil spricht Käufer an, die Wert auf solide Bauweise und ganzjahresnahe Nutzung legen. Auf Caravamo erscheinen Eura-Mobil-Inserate mit Preis und Ausstattung.",
  },
  frankia: {
    headline: "Frankia • Premium-Teilintegrierte der Groupe Pilote",
    usps: ["Premium-Ausbau", "Gute Isolation", "Teilintegrierte", "Ganzjahreskomfort"],
    history:
      "Frankia gehört zur Groupe Pilote und baut premium positionierte Teilintegrierte mit hochwertigem Ausbau und guter Isolation.",
    headquarters: "Marktschorgast, Deutschland",
    vehicleTypes: ["Teilintegriert", "Vollintegriert"],
    seoBody:
      "Frankia richtet sich an Käufer im oberen Mittelklasse- und Premiumsegment. Bei Caravamo kannst du Frankia Wohnmobile suchen und mit Pilote-Angeboten vergleichen.",
  },
  "niesmann-bischoff": {
    headline: "Niesmann+Bischoff • Luxus-Integrierte der Erwin Hymer Group",
    usps: ["Luxussegment", "Vollintegrierte", "Individuelle Ausstattung", "Oberste Klasse"],
    history:
      "Niesmann+Bischoff ist die Luxusmarke der Erwin Hymer Group und steht für vollintegrierte Reisemobile der obersten Klasse.",
    headquarters: "Deutschland (Erwin Hymer Group)",
    vehicleTypes: ["Vollintegriert", "Linermobil"],
    seoBody:
      "Die Fahrzeuge bieten individuelle Ausstattung, hochwertige Materialien und maximalen Reisekomfort. Auf Caravamo erscheinen Niesmann+Bischoff Angebote im Premiumsegment – mit echten Bestandszahlen aus dem Marktplatz.",
  },
  morelo: {
    headline: "Morelo • Luxusliner der Knaus-Tabbert-Gruppe",
    usps: ["Luxusliner", "Große Wohnflächen", "Premium-Ausstattung", "Langstreckenkomfort"],
    history:
      "Morelo ist die Luxusliner-Marke der Knaus-Tabbert-Gruppe und baut großzügige Premium-Reisemobile für das oberste Preissegment.",
    headquarters: "Schlüsselfeld, Deutschland",
    vehicleTypes: ["Linermobil", "Vollintegriert"],
    seoBody:
      "Morelo spricht Käufer im obersten Preissegment an. Bei Caravamo findest du Morelo Inserate, sobald entsprechende Fahrzeuge angeboten werden.",
  },
  poessl: {
    headline: "Pössl • Spezialist für Kastenwagen und Campervans",
    usps: ["Campervans", "Kompakte Grundrisse", "Alltagstauglichkeit", "Pössl Group"],
    history:
      "Pössl ist einer der führenden Spezialisten für Kastenwagen und Campervans und setzt auf kompakte, alltagstaugliche Ausbauten.",
    headquarters: "Neu-Ulm, Deutschland",
    series: [
      { name: "Roadcruiser / 2Win", blurb: "Klassische Kastenwagen-Layouts für Alltag und Reise.", focus: "Campervan" },
      { name: "Campster / Trenta", blurb: "Kompakte Vans mit cleverer Raumaufteilung.", focus: "Campervan" },
    ],
    vehicleTypes: ["Kastenwagen (Campervan)"],
    seoBody:
      "Pössl eignet sich für Stadtnutzer und Kurzreisende. Auf Caravamo kannst du Pössl Campervans nach Preis und Ausstattung filtern und verwandte Marken wie Globecar, Clever oder Roadcar vergleichen.",
  },
  globecar: {
    headline: "Globecar • Praktische Campervans der Pössl Group",
    usps: ["Kastenwagen", "Kompakte Maße", "Alltagsnutzung", "Pössl Group"],
    history:
      "Globecar gehört zur Pössl Group und baut praxisnahe Campervans mit durchdachten Kastenwagen-Layouts.",
    headquarters: "Deutschland (Pössl Group)",
    vehicleTypes: ["Kastenwagen (Campervan)"],
    seoBody:
      "Globecar trifft Käufer, die ein Fahrzeug für Alltag und Wochenendtrip wollen. Bei Caravamo erscheinen Globecar Inserate im Van-Segment.",
  },
  malibu: {
    headline: "Malibu • Stilvolle Vans und Reisemobile der Carthago-Familie",
    usps: ["Campervans", "Modernes Design", "Premium-Nähe", "Carthago"],
    history:
      "Malibu gehört zur Carthago-Familie und verbindet stilvolle Campervans mit modernen Reisemobil-Konzepten.",
    headquarters: "Deutschland (Carthago)",
    vehicleTypes: ["Kastenwagen (Campervan)", "Teilintegriert"],
    seoBody:
      "Malibu spricht Käufer an, die Design und Komfort im Van- und Teilintegriert-Segment suchen. Auf Caravamo findest du Malibu Fahrzeuge, sobald Angebote vorliegen.",
  },
  sunlight: {
    headline: "Sunlight • Zugängliche Reisemobile der Erwin Hymer Group",
    usps: ["Einstiegsmodelle", "Junges Design", "Campervans & Teilintegrierte", "Attraktive Preise"],
    history:
      "Sunlight ist die zugängliche Marke der Erwin Hymer Group und richtet sich an Einsteiger und junge Camper.",
    headquarters: "Deutschland (Erwin Hymer Group)",
    vehicleTypes: ["Kastenwagen (Campervan)", "Teilintegriert", "Vollintegriert", "Alkoven"],
    seoBody:
      "Das Portfolio umfasst Campervans sowie teil- und vollintegrierte Reisemobile zu attraktiven Preisen. Bei Caravamo kannst du Sunlight Inserate direkt durchsuchen und mit Carado oder Etrusco vergleichen.",
  },
  carado: {
    headline: "Carado • Preisbewusste Reisemobile und Vans",
    usps: ["Günstige Einstiege", "Campervans", "Teilintegrierte", "Erwin Hymer Group"],
    history:
      "Carado gehört zur Erwin Hymer Group und teilt sich Fertigung und viele Konzepte mit Sunlight.",
    headquarters: "Deutschland (Erwin Hymer Group)",
    vehicleTypes: ["Kastenwagen (Campervan)", "Teilintegriert", "Alkoven"],
    seoBody:
      "Carado steht für preisbewusste Reisemobile und Campervans. Auf Caravamo erscheinen Carado Angebote mit Filter nach Typ und Preis.",
  },
  lmc: {
    headline: "LMC • Funktionale Wohnwagen und Reisemobile",
    usps: ["Wohnwagen", "Reisemobile", "Praktische Layouts", "Erwin Hymer Group"],
    history:
      "LMC bietet Wohnwagen und Reisemobile mit funktionalen Layouts und gehört zur Erwin Hymer Group.",
    headquarters: "Deutschland (Erwin Hymer Group)",
    vehicleTypes: ["Familien-Wohnwagen", "Teilintegriert", "Alkoven"],
    seoBody:
      "Die Marke trifft Käufer, die Praxis vor Showmanship stellen. Bei Caravamo findest du LMC Fahrzeuge, sobald Inserate verfügbar sind.",
  },
  eriba: {
    headline: "Eriba • Ikonische Wohnwagen und markante Campervans",
    usps: ["Kult-Wohnwagen", "Kompakte Maße", "Wiedererkennungswert", "Erwin Hymer Group"],
    history:
      "Eriba ist die Kultmarke für charakteristische Wohnwagen mit hohem Wiedererkennungswert – ergänzt um moderne Campervan-Konzepte.",
    headquarters: "Deutschland (Erwin Hymer Group)",
    series: [
      { name: "Touring", blurb: "Die klassischen, ikonischen Eriba-Wohnwagen.", focus: "Wohnwagen" },
      { name: "Carena / Feeling", blurb: "Modernere Caravan-Linien mit mehr Wohnraum.", focus: "Wohnwagen" },
      { name: "Carlo / Vans", blurb: "Campervan-Konzepte der Marke.", focus: "Campervan" },
    ],
    vehicleTypes: ["Mini-Wohnwagen (Tear Drop)", "Familien-Wohnwagen", "Kastenwagen (Campervan)"],
    seoBody:
      "Eriba spricht Designliebhaber und leichte Gespanne an. Auf Caravamo kannst du Eriba Wohnwagen und Camper suchen und mit Hymer-Angeboten der gleichen Gruppe vergleichen.",
  },
  fendt: {
    headline: "Fendt-Caravan • Premium-Wohnwagen mit starker Verarbeitung",
    usps: ["Premium-Wohnwagen", "Verarbeitung", "Komfort", "Hobby-Gruppe"],
    history:
      "Fendt-Caravan steht für hochwertige Wohnwagen mit starker Verarbeitung und Komfort und richtet sich an anspruchsvolle Caravan-Käufer.",
    headquarters: "Deutschland",
    vehicleTypes: ["Familien-Wohnwagen", "Tandemachser"],
    seoBody:
      "Bei Caravamo erscheinen Fendt Wohnwagen, sobald Angebote eingestellt werden – inklusive Filter nach Länge, Gewicht und Ausstattung.",
  },
  tabbert: {
    headline: "Tabbert • Komfort-Wohnwagen der Knaus-Tabbert-Gruppe",
    usps: ["Wohnwagen", "Komfortlayouts", "Deutsche Marke", "Knaus Tabbert"],
    history:
      "Tabbert ist die Wohnwagenmarke der Knaus-Tabbert-Gruppe und steht für komfortable Caravans.",
    headquarters: "Deutschland (Knaus Tabbert)",
    vehicleTypes: ["Familien-Wohnwagen", "Tandemachser"],
    seoBody:
      "Die Modelle sprechen Familien und Paare an, die Wert auf Wohnqualität legen. Auf Caravamo findest du Tabbert Wohnwagen im aktuellen Angebot.",
  },
  westfalia: {
    headline: "Westfalia • Traditionsmarke für Campervan-Ausbauten",
    usps: ["Campervans", "Ausbaukompetenz", "Kompakte Modelle", "Rapido-Gruppe"],
    history:
      "Westfalia ist eine Traditionsmarke für Campervan-Ausbauten und gehört zur Rapido-Gruppe.",
    headquarters: "Deutschland (Rapido)",
    vehicleTypes: ["Kastenwagen (Campervan)"],
    seoBody:
      "Die Marke steht für kompakte, gut durchdachte Vans. Bei Caravamo erscheinen Westfalia Camper, sobald Inserate vorliegen.",
  },
  "roller-team": {
    headline: "Roller Team • Italienische Reisemobile der Trigano-Gruppe",
    usps: ["Teilintegrierte", "Alkoven", "Campervans", "Italienisches Design"],
    history:
      "Roller Team ist eine italienische Marke der Trigano-Gruppe und bietet Reisemobile sowie Campervans mit mediterranem Design.",
    headquarters: "Italien (Trigano)",
    vehicleTypes: ["Teilintegriert", "Alkoven", "Kastenwagen (Campervan)"],
    seoBody:
      "Die Marke deckt Einstieg bis Mittelklasse ab. Auf Caravamo kannst du Roller-Team-Fahrzeuge suchen und vergleichen.",
  },
  benimar: {
    headline: "Benimar • Spanische Reisemobile mit starkem Raumangebot",
    usps: ["Teilintegrierte", "Campervans", "Preis-Leistung", "Trigano"],
    history:
      "Benimar gehört zur Trigano-Gruppe und baut spanische Reisemobile und Campervans mit gutem Raumangebot.",
    headquarters: "Spanien (Trigano)",
    vehicleTypes: ["Teilintegriert", "Kastenwagen (Campervan)", "Alkoven"],
    seoBody:
      "Bei Caravamo erscheinen Benimar Inserate im aktuellen Marktangebot – mit echten Counts aus der Suche.",
  },
  rimor: {
    headline: "Rimor • Italienische Familien-Reisemobile",
    usps: ["Alkoven", "Teilintegrierte", "Familienlayouts", "Trigano"],
    history:
      "Rimor ist eine italienische Trigano-Marke und bekannt für familienfreundliche Reisemobile.",
    headquarters: "Italien (Trigano)",
    vehicleTypes: ["Alkoven", "Teilintegriert"],
    seoBody:
      "Auf Caravamo findest du Rimor Fahrzeuge, sobald Angebote verfügbar sind.",
  },
  mclouis: {
    headline: "McLouis • Reisemobile mit ausgewogenem Preisniveau",
    usps: ["Teilintegrierte", "Campervans", "Preis-Leistung", "Trigano"],
    history:
      "McLouis gehört zur Trigano-Gruppe und bietet Reisemobile und Campervans mit ausgewogenem Preisniveau.",
    headquarters: "Italien (Trigano)",
    vehicleTypes: ["Teilintegriert", "Kastenwagen (Campervan)"],
    seoBody:
      "Die Marke richtet sich an preisbewusste Käufer mit Qualitätsanspruch. Bei Caravamo erscheinen McLouis Inserate im Marktplatz.",
  },
  mobilvetta: {
    headline: "Mobilvetta • Italienische Premium-Ambition in der Trigano-Gruppe",
    usps: ["Design", "Komfort", "Integrierte", "Oberes Segment"],
    history:
      "Mobilvetta ist die designstarke italienische Marke in der Trigano-Gruppe und positioniert sich oberhalb vieler Einstiegsmarken.",
    headquarters: "Italien (Trigano)",
    vehicleTypes: ["Vollintegriert", "Teilintegriert"],
    seoBody:
      "Auf Caravamo kannst du Mobilvetta Angebote suchen und stil- sowie komfortorientierte Alternativen vergleichen.",
  },
  randger: {
    headline: "Randger • Kompakte Campervans der Trigano-Gruppe",
    usps: ["Kastenwagen", "Kompakte Maße", "Alltagstauglichkeit", "Trigano"],
    history:
      "Randger ist die Campervan-Marke der Trigano-Gruppe und baut kompakte Kastenwagen für Alltag und Kurzreisen.",
    headquarters: "Trigano",
    vehicleTypes: ["Kastenwagen (Campervan)"],
    seoBody:
      "Bei Caravamo erscheinen Randger Vans, sobald Händler oder Privatpersonen inserieren – auch im CarWo-Bestand oft vertreten.",
  },
  karmann: {
    headline: "Karmann-Mobil • Deutsche Campervan-Ausbauten",
    usps: ["Campervans", "Deutsche Marke", "Kompakte Modelle", "Trigano"],
    history:
      "Karmann-Mobil steht für deutsche Campervan-Ausbauten und gehört zur Trigano-Gruppe.",
    headquarters: "Deutschland (Trigano)",
    vehicleTypes: ["Kastenwagen (Campervan)"],
    seoBody:
      "Auf Caravamo findest du Karmann-Mobil Inserate im Van-Segment.",
  },
  forster: {
    headline: "Forster • Praxisnahe Reisemobile mit Fokus auf Nutzen",
    usps: ["Teilintegrierte", "Preis-Leistung", "Alltagstauglichkeit", "Trigano"],
    history:
      "Forster baut praxisnahe Reisemobile und ist Teil der Trigano-Welt.",
    headquarters: "Deutschland (Trigano)",
    vehicleTypes: ["Teilintegriert", "Alkoven"],
    seoBody:
      "Bei Caravamo erscheinen Forster Wohnmobile im aktuellen Angebot.",
  },
  clever: {
    headline: "Clever • Kompakte Van-Layouts der Pössl Group",
    usps: ["Campervans", "Kompakte Layouts", "Alltag", "Pössl Group"],
    history:
      "Clever gehört zur Pössl Group und baut kompakte Campervans mit cleveren Layouts.",
    headquarters: "Deutschland (Pössl Group)",
    vehicleTypes: ["Kastenwagen (Campervan)"],
    seoBody:
      "Die Marke trifft Stadtnutzer und Weekend-Camper. Auf Caravamo kannst du Clever Vans suchen und vergleichen.",
  },
  roadcar: {
    headline: "Roadcar • Alltagstaugliche Campervans",
    usps: ["Kastenwagen", "Alltag", "Kompakte Maße", "Pössl Group"],
    history:
      "Roadcar ist eine Campervan-Marke der Pössl Group und setzt auf alltagstaugliche Kastenwagen.",
    headquarters: "Deutschland (Pössl Group)",
    vehicleTypes: ["Kastenwagen (Campervan)"],
    seoBody:
      "Bei Caravamo erscheinen Roadcar Inserate im Van-Segment.",
  },
  concorde: {
    headline: "Concorde • Unabhängige Luxusliner",
    usps: ["Luxussegment", "Große Reisemobile", "Individuelle Ausstattung", "Premium"],
    history:
      "Concorde ist eine unabhängige Luxusmarke für große Reisemobile und Liner mit hohen Ansprüchen an Komfort und Individualisierung.",
    headquarters: "Deutschland",
    vehicleTypes: ["Linermobil", "Vollintegriert"],
    seoBody:
      "Auf Caravamo findest du Concorde Angebote, sobald Fahrzeuge inseriert werden.",
  },
  volkswagen: {
    headline: "Volkswagen • California und Bulli-Kultur",
    usps: ["California", "Alltagstauglichkeit", "Hohe Nachfrage", "Campervan-Ikone"],
    history:
      "Volkswagen ist mit dem California einer der bekanntesten Campervan-Hersteller überhaupt und verbindet Alltagstauglichkeit mit Campingfunktion.",
    headquarters: "Wolfsburg / Hannover, Deutschland",
    series: [
      { name: "California Beach / Ocean", blurb: "Serien-Campervans mit Aufstelldach und Alltagsnutzen.", focus: "Campervan" },
      { name: "Grand California", blurb: "Größerer Crafter-basierter Camper für mehr Wohnraum.", focus: "Campervan" },
    ],
    vehicleTypes: ["Kastenwagen (Campervan)"],
    seoBody:
      "Bei Caravamo kannst du Volkswagen California und verwandte Camper suchen – mit echten Angebotszahlen aus dem Marktplatz.",
  },
  "mercedes-benz": {
    headline: "Mercedes-Benz • Marco Polo und Premium-Basisfahrzeuge",
    usps: ["Marco Polo", "Sprinter-Basis", "Premium-Feeling", "Fahrkomfort"],
    history:
      "Mercedes-Benz liefert mit Marco Polo und dem Sprinter die Basis für viele Premium-Camper.",
    headquarters: "Stuttgart, Deutschland",
    series: [
      { name: "Marco Polo", blurb: "Serien-Campervan auf V-Klasse-Basis.", focus: "Campervan" },
      { name: "Sprinter-Ausbauten", blurb: "Basis für zahlreiche Premium-Kastenwagen und Reisemobile.", focus: "Basis" },
    ],
    vehicleTypes: ["Kastenwagen (Campervan)"],
    seoBody:
      "Auf Caravamo erscheinen Mercedes-Benz Camper und darauf aufbauende Ausbauten.",
  },
  fiat: {
    headline: "Fiat • Ducato-Basis für europäische Reisemobile",
    usps: ["Ducato-Basis", "Breite Verfügbarkeit", "Service-Netz", "Standard vieler Marken"],
    history:
      "Fiat stellt mit dem Ducato die am weitesten verbreitete Basis für europäische Reisemobile und Campervans.",
    headquarters: "Italien (Stellantis)",
    vehicleTypes: ["Kastenwagen (Campervan)", "Teilintegriert", "Vollintegriert"],
    seoBody:
      "Viele Marken bauen auf Fiat auf. Bei Caravamo findest du Fahrzeuge auf Fiat-Basis über Markenfilter und Suche.",
  },
  etrusco: {
    headline: "Etrusco • Zugängliche Reisemobile der Erwin Hymer Group",
    usps: ["Einstieg", "Teilintegrierte", "Campervans", "Erwin Hymer Group"],
    history:
      "Etrusco gehört zur Erwin Hymer Group und bietet zugängliche Reisemobile und Campervans.",
    headquarters: "Erwin Hymer Group",
    vehicleTypes: ["Teilintegriert", "Kastenwagen (Campervan)", "Alkoven"],
    seoBody:
      "Auf Caravamo erscheinen Etrusco Inserate im aktuellen Angebot.",
  },
  xgo: {
    headline: "XGO • Moderne Reisemobile mit Fokus auf Preis-Leistung",
    usps: ["Teilintegrierte", "Campervans", "Preis-Leistung", "Trigano"],
    history:
      "XGO ist eine Trigano-Marke für moderne Reisemobile und Campervans.",
    headquarters: "Trigano",
    vehicleTypes: ["Teilintegriert", "Kastenwagen (Campervan)"],
    seoBody:
      "Bei Caravamo findest du XGO Angebote, sobald Fahrzeuge inseriert sind.",
  },
  sterckeman: {
    headline: "Sterckeman • Französische Wohnwagen der Trigano-Gruppe",
    usps: ["Wohnwagen", "Leichte bis mittelschwere Modelle", "Trigano-Qualität", "Klares Design"],
    history:
      "Sterckeman ist die französische Wohnwagenmarke der Trigano-Gruppe und bietet Caravans für Paare und Familien.",
    headquarters: "Frankreich (Trigano)",
    vehicleTypes: ["Familien-Wohnwagen", "Mini-Wohnwagen (Tear Drop)"],
    seoBody:
      "Auf Caravamo erscheinen Sterckeman Wohnwagen im Marktplatz.",
  },
  caravelair: {
    headline: "Caravelair • Leichte und mittelgroße Trigano-Wohnwagen",
    usps: ["Wohnwagen", "Einsteigerfreundlich", "Trigano-Gruppe", "Kompakte bis mittlere Gespanne"],
    history:
      "Caravelair gehört zur Trigano-Gruppe und baut Wohnwagen für Einsteiger und Familien.",
    headquarters: "Frankreich (Trigano)",
    vehicleTypes: ["Familien-Wohnwagen", "Mini-Wohnwagen (Tear Drop)"],
    seoBody:
      "Bei Caravamo findest du Caravelair Inserate, sobald Angebote vorliegen.",
  },
  autostar: {
    headline: "Autostar • Französische Reisemobile mit Komfortfokus",
    usps: ["Teilintegrierte", "Campervans", "Komfort", "Trigano"],
    history:
      "Autostar ist eine französische Reisemobil-Marke der Trigano-Gruppe.",
    headquarters: "Frankreich (Trigano)",
    vehicleTypes: ["Teilintegriert", "Kastenwagen (Campervan)"],
    seoBody:
      "Auf Caravamo erscheinen Autostar Fahrzeuge im aktuellen Angebot.",
  },
  itineo: {
    headline: "Itineo • Integrierte Reisemobile mit Raumgefühl",
    usps: ["Vollintegrierte", "Raumgefühl", "Rapido-Gruppe", "Komfort"],
    history:
      "Itineo gehört zur Rapido-Gruppe und baut integrierte Reisemobile mit Fokus auf Raumgefühl.",
    headquarters: "Frankreich (Rapido)",
    vehicleTypes: ["Vollintegriert"],
    seoBody:
      "Bei Caravamo findest du Itineo Angebote, sobald Fahrzeuge inseriert werden.",
  },
  "le-voyageur": {
    headline: "Le Voyageur • Premiummarke der Groupe Pilote",
    usps: ["Premium", "Teilintegrierte", "Integrierte", "Hochwertige Ausstattung"],
    history:
      "Le Voyageur ist die Premiummarke der Groupe Pilote und steht für hochwertige Reisemobile.",
    headquarters: "Frankreich (Groupe Pilote)",
    vehicleTypes: ["Teilintegriert", "Vollintegriert"],
    seoBody:
      "Auf Caravamo erscheinen Le-Voyageur-Inserate im Premiumsegment.",
  },
  crosscamp: {
    headline: "Crosscamp • Urbane Campervans der Erwin Hymer Group",
    usps: ["Campervans", "Kompakte Maße", "Alltag", "Urbaner Auftritt"],
    history:
      "Crosscamp ist die Campervan-Marke der Erwin Hymer Group und richtet sich an urbane Nutzer.",
    headquarters: "Erwin Hymer Group",
    vehicleTypes: ["Kastenwagen (Campervan)"],
    seoBody:
      "Bei Caravamo findest du Crosscamp Vans, sobald Angebote vorliegen.",
  },
  "sun-living": {
    headline: "Sun Living • Zugängliche Reisemobile im Trigano-/Adria-Umfeld",
    usps: ["Teilintegrierte", "Campervans", "Preis-Leistung", "Modernes Design"],
    history:
      "Sun Living bietet zugängliche Reisemobile und Campervans im Trigano-Umfeld.",
    headquarters: "Trigano / Adria-Umfeld",
    vehicleTypes: ["Teilintegriert", "Kastenwagen (Campervan)"],
    seoBody:
      "Auf Caravamo erscheinen Sun-Living-Inserate im Marktplatz.",
  },
};

export function getManufacturerProfile(slug: string): ManufacturerProfile | null {
  return profiles[slug] ?? null;
}

export function resolveManufacturerContent(manufacturer: Manufacturer): ManufacturerProfile {
  const profile = profiles[manufacturer.slug];
  if (profile) {
    return profile;
  }

  return {
    headline: `${manufacturer.name} • ${manufacturer.focus}`,
    usps: manufacturer.strengths,
    history: manufacturer.summary,
    headquarters: manufacturer.group || undefined,
    vehicleTypes: inferVehicleTypes(manufacturer.focus),
    seoBody: manufacturer.seoBody,
  };
}

export function manufacturerHeroImage(manufacturer: Manufacturer): string {
  const focus = manufacturer.focus.toLocaleLowerCase("de-DE");
  if (focus.includes("wohnwagen") || focus.includes("caravan")) {
    return "/media/browse-caravan.jpg";
  }
  if (focus.includes("van") || focus.includes("kastenwagen") || focus.includes("california") || focus.includes("marco polo")) {
    return "/media/browse-van.jpg";
  }
  return "/media/hero-camper.jpg";
}

function inferVehicleTypes(focus: string): readonly string[] {
  const lower = focus.toLocaleLowerCase("de-DE");
  const types: string[] = [];
  if (lower.includes("van") || lower.includes("kastenwagen") || lower.includes("california") || lower.includes("marco polo")) {
    types.push("Kastenwagen (Campervan)");
  }
  if (lower.includes("teilintegriert")) {
    types.push("Teilintegriert");
  }
  if (lower.includes("vollintegriert") || lower.includes("integriert") || lower.includes("liner")) {
    types.push(lower.includes("liner") ? "Linermobil" : "Vollintegriert");
  }
  if (lower.includes("wohnwagen") || lower.includes("caravan")) {
    types.push("Familien-Wohnwagen");
  }
  if (lower.includes("alkoven")) {
    types.push("Alkoven");
  }
  if (types.length === 0) {
    return ["Teilintegriert", "Kastenwagen (Campervan)", "Vollintegriert"];
  }
  return types;
}
