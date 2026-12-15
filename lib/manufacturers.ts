export type Manufacturer = {
  slug: string;
  name: string;
  logoFile: string;
  domain: string;
  rank: number;
  group: string;
  focus: string;
  summary: string;
  knownFor: string;
  strengths: readonly string[];
  seoBody: string;
};

/** Challenger, Mini Freestyle und Mooveo stehen fest vorne, danach die wichtigsten Marken. */
export const manufacturers: readonly Manufacturer[] = [
  {
    slug: "challenger",
    name: "Challenger",
    logoFile: "challenger.png",
    domain: "challenger-campingcars.com",
    rank: 1,
    group: "Trigano",
    focus: "Teilintegrierte und Kastenwagen",
    summary: "Französische Reisemobil-Marke mit starkem Fokus auf Alltagstauglichkeit und cleveren Grundrissen.",
    knownFor: "Teilintegrierte mit Garage und Kastenwagen für den Alltag",
    strengths: ["Kompakte Teilintegrierte", "Gute Raumausnutzung", "Breites Einstiegsangebot"],
    seoBody:
      "Challenger gehört zur Trigano-Gruppe und baut seit Jahrzehnten Wohnmobile und Campervans für Reisende, die Alltag und Urlaub verbinden wollen. Die Marke ist für durchdachte Teilintegrierte, praktische Garagen und alltagstaugliche Ausstattung bekannt. Wer ein Challenger Wohnmobil kaufen möchte, findet bei Caravamo aktuelle Inserate von Privat und Händlern – von kompakten Break-Modellen bis zu familientauglichen Grundrissen.",
  },
  {
    slug: "mini-freestyle",
    name: "Mini Freestyle",
    logoFile: "mini-freestyle.png",
    domain: "trigano.fr",
    rank: 2,
    group: "Trigano",
    focus: "Leichte Wohnwagen",
    summary: "Trigano-Wohnwagenmarke für kompakte, leichte Gespanne und Einsteiger in den Caravan-Bereich.",
    knownFor: "Kompakte Wohnwagen mit leichtem Zuggewicht",
    strengths: ["Leichte Gespanne", "Einsteigerfreundlich", "Kompakte Außenmaße"],
    seoBody:
      "Mini Freestyle ist die Wohnwagenmarke der Trigano-Gruppe für kompakte und leichte Caravans. Die Fahrzeuge richten sich an Paare und kleine Familien, die mit einem überschaubaren Zugfahrzeug unterwegs sein wollen. Typisch sind klare Grundrisse, geringes Leergewicht und ein unkompliziertes Handling. Auf Caravamo findest du Mini Freestyle Wohnwagen zum Kauf, sobald Händler oder Privatpersonen ein Angebot einstellen.",
  },
  {
    slug: "mooveo",
    name: "Mooveo",
    logoFile: "mooveo.png",
    domain: "mooveo.info",
    rank: 3,
    group: "Groupe Pilote",
    focus: "Wohnmobile und Campervans",
    summary: "Marke der Groupe Pilote mit Fokus auf moderne Reisemobile und praktische Campervan-Konzepte.",
    knownFor: "Preisbewusste Pilote-Gruppe-Modelle mit zeitgemäßer Ausstattung",
    strengths: ["Campervans und Teilintegrierte", "Moderne Ausstattung", "Gutes Preis-Leistungs-Verhältnis"],
    seoBody:
      "Mooveo gehört zur Groupe Pilote und positioniert sich als zugängliche Marke für Wohnmobile und Campervans. Die Modelle setzen auf moderne Optik, sinnvolle Ausstattung und ein attraktives Preis-Leistungs-Verhältnis. Mooveo eignet sich für Käufer, die Qualität aus dem Pilote-Umfeld suchen, ohne in die oberste Preisklasse zu gehen. Bei Caravamo erscheinen Mooveo Inserate, sobald Fahrzeuge auf dem Marktplatz angeboten werden.",
  },
  {
    slug: "hymer",
    name: "Hymer",
    logoFile: "hymer.png",
    domain: "hymer.com",
    rank: 10,
    group: "Erwin Hymer Group",
    focus: "Premium-Reisemobile und Campervans",
    summary: "Deutsche Premiummarke für hochwertige Reisemobile, von Campervans bis vollintegrierten Linern.",
    knownFor: "Premium-Qualität, Innovationskraft und hohe Wiederverkaufswerte",
    strengths: ["Hohe Verarbeitungsqualität", "Campervans bis Liner", "Starke Markenbekanntheit"],
    seoBody:
      "Hymer aus Bad Waldsee zählt zu den bekanntesten Wohnmobil-Marken Europas. Die Erwin-Hymer-Group-Marke steht für Premium-Qualität, durchdachte Innovationen und ein breites Portfolio von Campervans bis vollintegrierten Reisemobilen. Hymer-Fahrzeuge genießen hohe Wiederverkaufswerte und richten sich an Käufer, die Komfort und Langlebigkeit suchen. Auf Caravamo kannst du Hymer Wohnmobile und Campervans von Privat und Fachhändlern vergleichen.",
  },
  {
    slug: "dethleffs",
    name: "Dethleffs",
    logoFile: "dethleffs.png",
    domain: "dethleffs.de",
    rank: 11,
    group: "Erwin Hymer Group",
    focus: "Familien-Wohnmobile und Wohnwagen",
    summary: "Traditionelle Marke aus Isny mit starkem Familienfokus und breitem Aufbau-Portfolio.",
    knownFor: "Familienfreundliche Grundrisse und deutsche Fertigung",
    strengths: ["Familienlayouts", "Alkoven und Teilintegrierte", "Wohnwagen und Reisemobile"],
    seoBody:
      "Dethleffs ist eine der traditionsreichsten Camper-Marken Deutschlands und gehört zur Erwin Hymer Group. Bekannt ist die Marke für familienfreundliche Grundrisse, Alkoven-Modelle und zuverlässige Reisemobile aus Isny. Ob Paar oder Familie – Dethleffs deckt viele Nutzungsprofile ab. Bei Caravamo findest du Dethleffs Wohnmobile und Wohnwagen, sobald passende Inserate verfügbar sind.",
  },
  {
    slug: "knaus",
    name: "Knaus",
    logoFile: "knaus.png",
    domain: "knaus.com",
    rank: 12,
    group: "Knaus Tabbert",
    focus: "Wohnwagen, Wohnmobile und Vans",
    summary: "Bayerische Marke der Knaus-Tabbert-Gruppe mit starker Präsenz in der Mittelklasse.",
    knownFor: "Modernes Design und starke Mittelklasse-Position",
    strengths: ["Campervans", "Teilintegrierte", "Wohnwagen"],
    seoBody:
      "Knaus aus Jandelsbrunn ist die Leitmarke der Knaus-Tabbert-Gruppe und steht für modernes Design in der Mittelklasse. Das Portfolio reicht von Campervans über Teilintegrierte bis zu Wohnwagen. Knaus spricht Käufer an, die zeitgemäße Optik und alltagstaugliche Technik verbinden wollen. Auf Caravamo kannst du Knaus Fahrzeuge suchen und Angebote direkt vergleichen.",
  },
  {
    slug: "hobby",
    name: "Hobby",
    logoFile: "hobby.png",
    domain: "hobby-caravan.de",
    rank: 13,
    group: "Hobby-Wohnwagenwerk",
    focus: "Wohnwagen und Reisemobile",
    summary: "Einer der größten europäischen Hersteller mit Fokus auf Wohnwagen und Reisemobile für den Massenmarkt.",
    knownFor: "Breites Einstiegs- und Mittelklasseangebot",
    strengths: ["Große Modellvielfalt", "Attraktive Einstiegspreise", "Wohnwagen und Reisemobile"],
    seoBody:
      "Hobby gehört zu den produktivsten Caravan- und Reisemobil-Herstellern Europas. Die Marke bietet ein sehr breites Portfolio von leichten Wohnwagen bis zu teilintegrierten Reisemobilen und trifft damit Einsteiger ebenso wie erfahrene Camper. Hobby-Fahrzeuge sind weit verbreitet und gut am Gebrauchtmarkt vertreten. Bei Caravamo erscheinen Hobby Inserate mit Filtern nach Preis, Baujahr und Ausstattung.",
  },
  {
    slug: "buerstner",
    name: "Bürstner",
    logoFile: "buerstner.png",
    domain: "buerstner.com",
    rank: 14,
    group: "Erwin Hymer Group",
    focus: "Designstarke Reisemobile und Wohnwagen",
    summary: "Designorientierte Marke mit Wohnmobilen und Wohnwagen für stilbewusste Reisende.",
    knownFor: "Modernes Interieur und klare Linien",
    strengths: ["Design und Komfort", "Teilintegrierte", "Wohnwagen"],
    seoBody:
      "Bürstner steht für designstarke Wohnmobile und Wohnwagen innerhalb der Erwin Hymer Group. Die Marke verbindet modernes Interieur mit alltagstauglichen Layouts und richtet sich an stilbewusste Camper. Ob Teilintegrierter oder Caravan – Bürstner ist eine der sichtbarsten Marken auf dem deutschsprachigen Markt. Auf Caravamo findest du Bürstner Angebote zum direkten Vergleich.",
  },
  {
    slug: "carthago",
    name: "Carthago",
    logoFile: "carthago.png",
    domain: "carthago.com",
    rank: 15,
    group: "Carthago",
    focus: "Premium-Integrierte und Liner",
    summary: "Unabhängige Premiummarke für hochwertige Integrierte und luxuriöse Reisemobile.",
    knownFor: "Hochwertige Integrierte und starke Isolation",
    strengths: ["Premium-Verarbeitung", "Integrierte und Liner", "Ganzjahres-Tauglichkeit"],
    seoBody:
      "Carthago ist eine unabhängige Premiummarke aus Aulendorf und bekannt für hochwertige vollintegrierte Reisemobile. Die Fahrzeuge punkten mit solider Isolation, hochwertigen Materialien und einem klaren Premium-Anspruch. Carthago richtet sich an Käufer, die Langstreckenkomfort und Qualität priorisieren. Bei Caravamo kannst du Carthago Wohnmobile suchen, sobald Inserate vorliegen.",
  },
  {
    slug: "adria",
    name: "Adria",
    logoFile: "adria.png",
    domain: "adria-mobil.com",
    rank: 16,
    group: "Trigano",
    focus: "Wohnwagen, Wohnmobile und Vans",
    summary: "Slowenische Erfolgsmarke mit starkem Design und breitem Portfolio in der Trigano-Gruppe.",
    knownFor: "Modernes Design und gutes Preis-Leistungs-Verhältnis",
    strengths: ["Wohnwagen und Reisemobile", "Campervans", "Zeitgemäßes Design"],
    seoBody:
      "Adria aus Slowenien gehört zur Trigano-Gruppe und ist für modernes Design und ein starkes Preis-Leistungs-Verhältnis bekannt. Das Angebot reicht von Wohnwagen über Campervans bis zu teil- und vollintegrierten Reisemobilen. Adria spricht stilbewusste Einsteiger und Umsteiger gleichermaßen an. Auf Caravamo erscheinen Adria Fahrzeuge mit aktuellen Preisen und Ausstattungsdetails.",
  },
  {
    slug: "pilote",
    name: "Pilote",
    logoFile: "pilote.png",
    domain: "pilote.fr",
    rank: 17,
    group: "Groupe Pilote",
    focus: "Teilintegrierte und Premium-Reisemobile",
    summary: "Französische Leitmarke der Groupe Pilote mit Fokus auf Komfort und Fahrdynamik.",
    knownFor: "Komfortable Teilintegrierte und Premium-Baureihen",
    strengths: ["Fahrkomfort", "Teilintegrierte", "Premium-Linien"],
    seoBody:
      "Pilote ist die Leitmarke der Groupe Pilote und bekannt für komfortable Teilintegrierte sowie Premium-Reisemobile. Die Marke verbindet französische Bauweise mit alltagstauglichen Grundrissen und gutem Fahrverhalten. Viele Pilote-Modelle sprechen Paare und Vielreisende an. Bei Caravamo findest du Pilote Wohnmobile – inklusive der bei CarWo häufig angebotenen Baureihen.",
  },
  {
    slug: "weinsberg",
    name: "Weinsberg",
    logoFile: "weinsberg.png",
    domain: "weinsberg.com",
    rank: 18,
    group: "Knaus Tabbert",
    focus: "Preisbewusste Reisemobile und Wohnwagen",
    summary: "Marké der Knaus-Tabbert-Gruppe mit klarem Fokus auf Einstieg und Mittelklasse.",
    knownFor: "Attraktive Einstiegsmodelle und praktische Layouts",
    strengths: ["Gutes Preis-Leistungs-Verhältnis", "Teilintegrierte", "Wohnwagen"],
    seoBody:
      "Weinsberg gehört zur Knaus-Tabbert-Gruppe und positioniert sich als preisbewusste Marke für Wohnmobile und Wohnwagen. Die Fahrzeuge bieten praktische Layouts und richten sich an Einsteiger sowie Käufer mit klarem Budget. Weinsberg ist am deutschen Markt stark vertreten. Auf Caravamo kannst du Weinsberg Inserate nach Preis, Kilometerstand und Erstzulassung filtern.",
  },
  {
    slug: "rapido",
    name: "Rapido",
    logoFile: "rapido.png",
    domain: "rapido.fr",
    rank: 19,
    group: "Rapido",
    focus: "Teilintegrierte und Integrierte",
    summary: "Französische Gruppe mit Fokus auf komfortable Reisemobile und Premium-Linien.",
    knownFor: "Komfort und französische Bauqualität",
    strengths: ["Teilintegrierte", "Vollintegrierte", "Komfortausstattung"],
    seoBody:
      "Rapido ist eine der großen französischen Reisemobil-Marken und steht für komfortable Teilintegrierte sowie vollintegrierte Modelle. Die Gruppe umfasst weitere Spezialmarken und bedient anspruchsvolle Camper. Rapido-Fahrzeuge punkten mit solidem Innenausbau und Reisekomfort. Bei Caravamo erscheinen Rapido Angebote, sobald Fahrzeuge inseriert werden.",
  },
  {
    slug: "chausson",
    name: "Chausson",
    logoFile: "chausson.png",
    domain: "chausson.fr",
    rank: 20,
    group: "Trigano",
    focus: "Teilintegrierte und Campervans",
    summary: "Trigano-Marke mit starkem Ruf bei intelligenten Grundrissen und Einstiegsmodellen.",
    knownFor: "Intelligente Raumkonzepte und Einstiegs-Teilintegrierte",
    strengths: ["Clevere Grundrisse", "Teilintegrierte", "Campervans"],
    seoBody:
      "Chausson gehört zur Trigano-Gruppe und ist besonders für clevere Grundrisse und zugängliche Teilintegrierte bekannt. Die Marke trifft Käufer, die maximalen Nutzen auf begrenzter Länge suchen. Viele Modelle sind baugleich verwandt mit Challenger und daher am Markt gut vergleichbar. Auf Caravamo kannst du Chausson Wohnmobile direkt mit ähnlichen Marken vergleichen.",
  },
  {
    slug: "laika",
    name: "Laika",
    logoFile: "laika.png",
    domain: "laika.it",
    rank: 21,
    group: "Erwin Hymer Group",
    focus: "Italienisches Design-Reisemobil",
    summary: "Italienische Marke der Erwin Hymer Group mit designstarken Integrierten und Vans.",
    knownFor: "Italienisches Design und Premium-Ambition",
    strengths: ["Design", "Integrierte", "Campervans"],
    seoBody:
      "Laika steht für italienisches Reisemobil-Design innerhalb der Erwin Hymer Group. Die Marke kombiniert klare Linien mit komfortablen Grundrissen und richtet sich an designorientierte Käufer. Laika deckt Campervans bis integrierte Reisemobile ab. Bei Caravamo findest du Laika Fahrzeuge, sobald Angebote eingestellt sind.",
  },
  {
    slug: "eura-mobil",
    name: "Eura Mobil",
    logoFile: "eura-mobil.png",
    domain: "euramobil.de",
    rank: 22,
    group: "Trigano",
    focus: "Deutsche Reisemobile",
    summary: "Deutsche Trigano-Marke mit Fokus auf robuste Reisemobile und ganzjahresgeeignete Konzepte.",
    knownFor: "Robuste Bauweise und ganzjahresnahe Nutzung",
    strengths: ["Teilintegrierte", "Alkoven", "Robuste Verarbeitung"],
    seoBody:
      "Eura Mobil ist die deutsche Reisemobil-Marke in der Trigano-Gruppe und bekannt für robuste, alltagstaugliche Wohnmobile. Die Modelle sprechen Käufer an, die Wert auf solide Bauweise und ganzjahresnahe Nutzung legen. Eura Mobil ist am deutschen Markt fest verankert. Auf Caravamo erscheinen Eura-Mobil-Inserate mit Preis und Ausstattung.",
  },
  {
    slug: "frankia",
    name: "Frankia",
    logoFile: "frankia.png",
    domain: "frankia.de",
    rank: 23,
    group: "Groupe Pilote",
    focus: "Premium-Teilintegrierte",
    summary: "Deutsche Premiummarke der Groupe Pilote mit Fokus auf hochwertige Teilintegrierte.",
    knownFor: "Hochwertige Teilintegrierte und Isolation",
    strengths: ["Premium-Ausbau", "Teilintegrierte", "Ganzjahreskomfort"],
    seoBody:
      "Frankia gehört zur Groupe Pilote und baut premium positionierte Teilintegrierte. Die Marke ist für hochwertigen Ausbau, gute Isolation und ansprechende Grundrisse bekannt. Frankia richtet sich an Käufer im oberen Mittelklasse- und Premiumsegment. Bei Caravamo kannst du Frankia Wohnmobile suchen und vergleichen.",
  },
  {
    slug: "niesmann-bischoff",
    name: "Niesmann+Bischoff",
    logoFile: "niesmann-bischoff.png",
    domain: "niesmann-bischoff.com",
    rank: 24,
    group: "Erwin Hymer Group",
    focus: "Luxus-Integrierte",
    summary: "Luxusmarke der Erwin Hymer Group für hochwertige vollintegrierte Reisemobile.",
    knownFor: "Luxus-Integrierte und individuelle Ausstattung",
    strengths: ["Luxussegment", "Vollintegrierte", "Individuelle Ausstattung"],
    seoBody:
      "Niesmann+Bischoff ist die Luxusmarke der Erwin Hymer Group und steht für vollintegrierte Reisemobile der obersten Klasse. Die Fahrzeuge bieten individuelle Ausstattung, hochwertige Materialien und maximalen Reisekomfort. Die Marke richtet sich an anspruchsvolle Vielreisende. Auf Caravamo erscheinen Niesmann+Bischoff Angebote im Premiumsegment.",
  },
  {
    slug: "morelo",
    name: "Morelo",
    logoFile: "morelo.png",
    domain: "morelo.de",
    rank: 25,
    group: "Knaus Tabbert",
    focus: "Luxusliner",
    summary: "Luxusliner-Marke der Knaus-Tabbert-Gruppe für großzügige Premium-Reisemobile.",
    knownFor: "Großzügige Liner und Luxusausstattung",
    strengths: ["Luxusliner", "Große Wohnflächen", "Premium-Ausstattung"],
    seoBody:
      "Morelo ist die Luxusliner-Marke der Knaus-Tabbert-Gruppe. Die Fahrzeuge bieten großzügige Wohnflächen, hochwertige Materialien und sind auf Langstreckenkomfort ausgelegt. Morelo spricht Käufer im obersten Preissegment an. Bei Caravamo findest du Morelo Inserate, sobald entsprechende Fahrzeuge angeboten werden.",
  },
  {
    slug: "poessl",
    name: "Pössl",
    logoFile: "poessl.png",
    domain: "poessl.de",
    rank: 26,
    group: "Pössl Group",
    focus: "Kastenwagen und Campervans",
    summary: "Spezialist für Kastenwagen-Ausbauten mit starker Präsenz im Van-Segment.",
    knownFor: "Kastenwagen-Camper und kompakte Vans",
    strengths: ["Campervans", "Kompakte Grundrisse", "Alltagstauglichkeit"],
    seoBody:
      "Pössl ist einer der führenden Spezialisten für Kastenwagen und Campervans. Die Marke der Pössl Group setzt auf kompakte, alltagstaugliche Ausbauten auf Fiat- und anderen Basisfahrzeugen. Pössl eignet sich für Stadtnutzer und Kurzreisende. Auf Caravamo kannst du Pössl Campervans nach Preis und Ausstattung filtern.",
  },
  {
    slug: "globecar",
    name: "Globecar",
    logoFile: "globecar.png",
    domain: "globecar.com",
    rank: 27,
    group: "Pössl Group",
    focus: "Campervans",
    summary: "Van-Marke der Pössl Group mit Fokus auf praktische Kastenwagen-Camper.",
    knownFor: "Praktische Campervan-Layouts",
    strengths: ["Kastenwagen", "Kompakte Maße", "Alltagsnutzung"],
    seoBody:
      "Globecar gehört zur Pössl Group und baut praxisnahe Campervans. Die Marke ist für durchdachte Kastenwagen-Layouts und Alltagstauglichkeit bekannt. Globecar trifft Käufer, die ein Fahrzeug für Alltag und Wochenendtrip wollen. Bei Caravamo erscheinen Globecar Inserate im Van-Segment.",
  },
  {
    slug: "malibu",
    name: "Malibu",
    logoFile: "malibu.png",
    domain: "malibu-carthago.com",
    rank: 28,
    group: "Carthago",
    focus: "Campervans und Reisemobile",
    summary: "Carthago-Tochtermarke für stilvolle Vans und Reisemobile.",
    knownFor: "Stilvolle Campervans und moderne Reisemobile",
    strengths: ["Campervans", "Modernes Design", "Premium-Nähe"],
    seoBody:
      "Malibu gehört zur Carthago-Familie und verbindet stilvolle Campervans mit modernen Reisemobil-Konzepten. Die Marke spricht Käufer an, die Design und Komfort im Van- und Teilintegriert-Segment suchen. Auf Caravamo findest du Malibu Fahrzeuge, sobald Angebote vorliegen.",
  },
  {
    slug: "sunlight",
    name: "Sunlight",
    logoFile: "sunlight.png",
    domain: "sunlight.de",
    rank: 29,
    group: "Erwin Hymer Group",
    focus: "Einstiegs-Reisemobile und Vans",
    summary: "Einstiegs- und Mittelklassemarke der Erwin Hymer Group mit jungem Auftritt.",
    knownFor: "Zugängliche Preise und junges Design",
    strengths: ["Einstiegsmodelle", "Campervans", "Teilintegrierte"],
    seoBody:
      "Sunlight ist die zugängliche Marke der Erwin Hymer Group und richtet sich an Einsteiger und junge Camper. Das Portfolio umfasst Campervans sowie teil- und vollintegrierte Reisemobile zu attraktiven Preisen. Sunlight ist am Gebraucht- und Neuwagenmarkt stark vertreten. Bei Caravamo kannst du Sunlight Inserate direkt durchsuchen.",
  },
  {
    slug: "carado",
    name: "Carado",
    logoFile: "carado.png",
    domain: "carado.de",
    rank: 30,
    group: "Erwin Hymer Group",
    focus: "Preisbewusste Reisemobile",
    summary: "Schwestermarke von Sunlight mit Fokus auf preisbewusste Reisemobile und Vans.",
    knownFor: "Preisbewusste Einstiegsmodelle",
    strengths: ["Günstige Einstiege", "Campervans", "Teilintegrierte"],
    seoBody:
      "Carado gehört zur Erwin Hymer Group und teilt sich Fertigung und viele Konzepte mit Sunlight. Die Marke steht für preisbewusste Reisemobile und Campervans. Carado eignet sich für Käufer mit klarem Budget. Auf Caravamo erscheinen Carado Angebote mit Filter nach Typ und Preis.",
  },
  {
    slug: "lmc",
    name: "LMC",
    logoFile: "lmc.png",
    domain: "lmc-caravan.com",
    rank: 31,
    group: "Erwin Hymer Group",
    focus: "Wohnwagen und Reisemobile",
    summary: "Marké für Wohnwagen und Reisemobile mit Fokus auf Funktionalität.",
    knownFor: "Funktionale Wohnwagen und Reisemobile",
    strengths: ["Wohnwagen", "Reisemobile", "Praktische Layouts"],
    seoBody:
      "LMC bietet Wohnwagen und Reisemobile mit funktionalen Layouts und gehört zur Erwin Hymer Group. Die Marke trifft Käufer, die Praxis vor Showmanship stellen. Bei Caravamo findest du LMC Fahrzeuge, sobald Inserate verfügbar sind.",
  },
  {
    slug: "eriba",
    name: "Eriba",
    logoFile: "eriba.png",
    domain: "eriba.com",
    rank: 32,
    group: "Erwin Hymer Group",
    focus: "Ikonische Wohnwagen und Vans",
    summary: "Kultmarke für charakteristische Wohnwagen und moderne Campervans.",
    knownFor: "Ikonische Touring-Wohnwagen und markantes Design",
    strengths: ["Kult-Wohnwagen", "Kompakte Maße", "Wiedererkennungswert"],
    seoBody:
      "Eriba ist die Kultmarke für charakteristische Wohnwagen mit hohem Wiedererkennungswert. Neben den klassischen Touring-Modellen bietet die Marke auch moderne Campervan-Konzepte. Eriba spricht Designliebhaber und leichte Gespanne an. Auf Caravamo kannst du Eriba Wohnwagen und Camper suchen.",
  },
  {
    slug: "fendt",
    name: "Fendt-Caravan",
    logoFile: "fendt.png",
    domain: "fendt-caravan.com",
    rank: 33,
    group: "Hobby",
    focus: "Premium-Wohnwagen",
    summary: "Premium-Wohnwagenmarke mit Fokus auf Qualität und Komfort.",
    knownFor: "Hochwertige Wohnwagen und solider Bau",
    strengths: ["Premium-Wohnwagen", "Verarbeitung", "Komfort"],
    seoBody:
      "Fendt-Caravan steht für hochwertige Wohnwagen mit starker Verarbeitung und Komfort. Die Marke richtet sich an anspruchsvolle Caravan-Käufer. Bei Caravamo erscheinen Fendt Wohnwagen, sobald Angebote eingestellt werden.",
  },
  {
    slug: "tabbert",
    name: "Tabbert",
    logoFile: "tabbert.png",
    domain: "tabbert.com",
    rank: 34,
    group: "Knaus Tabbert",
    focus: "Wohnwagen",
    summary: "Wohnwagenmarke der Knaus-Tabbert-Gruppe mit Fokus auf Komfort-Caravans.",
    knownFor: "Komfortable Wohnwagen",
    strengths: ["Wohnwagen", "Komfortlayouts", "Deutsche Marke"],
    seoBody:
      "Tabbert ist die Wohnwagenmarke der Knaus-Tabbert-Gruppe und steht für komfortable Caravans. Die Modelle sprechen Familien und Paare an, die Wert auf Wohnqualität legen. Auf Caravamo findest du Tabbert Wohnwagen im aktuellen Angebot.",
  },
  {
    slug: "westfalia",
    name: "Westfalia",
    logoFile: "westfalia.png",
    domain: "westfalia-mobil.de",
    rank: 35,
    group: "Rapido",
    focus: "Campervans und Ausbauten",
    summary: "Traditionsmarke für Campervan-Ausbauten und kompakte Reisemobile.",
    knownFor: "Klassische Campervan-Kompetenz",
    strengths: ["Campervans", "Ausbaukompetenz", "Kompakte Modelle"],
    seoBody:
      "Westfalia ist eine Traditionsmarke für Campervan-Ausbauten und gehört zur Rapido-Gruppe. Die Marke steht für kompakte, gut durchdachte Vans. Bei Caravamo erscheinen Westfalia Camper, sobald Inserate vorliegen.",
  },
  {
    slug: "roller-team",
    name: "Roller Team",
    logoFile: "roller-team.png",
    domain: "rollerteam.it",
    rank: 36,
    group: "Trigano",
    focus: "Italienische Reisemobile",
    summary: "Italienische Trigano-Marke mit breitem Reisemobil- und Van-Angebot.",
    knownFor: "Italienisches Design und breites Portfolio",
    strengths: ["Teilintegrierte", "Alkoven", "Campervans"],
    seoBody:
      "Roller Team ist eine italienische Marke der Trigano-Gruppe und bietet Reisemobile sowie Campervans mit mediterranem Design. Die Marke deckt Einstieg bis Mittelklasse ab. Auf Caravamo kannst du Roller-Team-Fahrzeuge suchen und vergleichen.",
  },
  {
    slug: "benimar",
    name: "Benimar",
    logoFile: "benimar.png",
    domain: "benimar.com",
    rank: 37,
    group: "Trigano",
    focus: "Spanische Reisemobile",
    summary: "Spanische Trigano-Marke mit Fokus auf Teilintegrierte und Campervans.",
    knownFor: "Teilintegrierte mit gutem Raumangebot",
    strengths: ["Teilintegrierte", "Campervans", "Preis-Leistung"],
    seoBody:
      "Benimar gehört zur Trigano-Gruppe und baut spanische Reisemobile und Campervans. Die Marke ist für gutes Raumangebot und attraktive Preise bekannt. Bei Caravamo erscheinen Benimar Inserate im aktuellen Marktangebot.",
  },
  {
    slug: "rimor",
    name: "Rimor",
    logoFile: "rimor.png",
    domain: "rimor.it",
    rank: 38,
    group: "Trigano",
    focus: "Italienische Reisemobile",
    summary: "Italienische Reisemobil-Marke mit Fokus auf Familienlayouts.",
    knownFor: "Familienfreundliche Reisemobile",
    strengths: ["Alkoven", "Teilintegrierte", "Familienlayouts"],
    seoBody:
      "Rimor ist eine italienische Trigano-Marke und bekannt für familienfreundliche Reisemobile. Das Angebot umfasst Alkoven und Teilintegrierte. Auf Caravamo findest du Rimor Fahrzeuge, sobald Angebote verfügbar sind.",
  },
  {
    slug: "mclouis",
    name: "McLouis",
    logoFile: "mclouis.png",
    domain: "mclouis.com",
    rank: 39,
    group: "Trigano",
    focus: "Reisemobile und Vans",
    summary: "Trigano-Marke mit Fokus auf Reisemobile für den europäischen Markt.",
    knownFor: "Reisemobile mit ausgewogenem Preisniveau",
    strengths: ["Teilintegrierte", "Campervans", "Preis-Leistung"],
    seoBody:
      "McLouis gehört zur Trigano-Gruppe und bietet Reisemobile und Campervans mit ausgewogenem Preisniveau. Die Marke richtet sich an preisbewusste Käufer mit Qualitätsanspruch. Bei Caravamo erscheinen McLouis Inserate im Marktplatz.",
  },
  {
    slug: "mobilvetta",
    name: "Mobilvetta",
    logoFile: "mobilvetta.png",
    domain: "mobilvetta.com",
    rank: 40,
    group: "Trigano",
    focus: "Italienische Premium-Reisemobile",
    summary: "Italienische Marke mit Premium-Ambition innerhalb der Trigano-Gruppe.",
    knownFor: "Design und Komfort im oberen Segment",
    strengths: ["Design", "Komfort", "Integrierte"],
    seoBody:
      "Mobilvetta ist die designstarke italienische Marke in der Trigano-Gruppe und positioniert sich oberhalb vieler Einstiegsmarken. Die Fahrzeuge sprechen stil- und komfortorientierte Käufer an. Auf Caravamo kannst du Mobilvetta Angebote suchen.",
  },
  {
    slug: "randger",
    name: "Randger",
    logoFile: "randger.png",
    domain: "randger.com",
    rank: 41,
    group: "Trigano",
    focus: "Kastenwagen und Campervans",
    summary: "Trigano-Van-Marke mit Fokus auf kompakte Kastenwagen-Camper.",
    knownFor: "Kompakte Campervans",
    strengths: ["Kastenwagen", "Kompakte Maße", "Alltagstauglichkeit"],
    seoBody:
      "Randger ist die Campervan-Marke der Trigano-Gruppe und baut kompakte Kastenwagen. Die Marke eignet sich für Alltag und Kurzreisen. Bei Caravamo erscheinen Randger Vans, sobald Händler oder Privatpersonen inserieren – auch im CarWo-Bestand oft vertreten.",
  },
  {
    slug: "karmann",
    name: "Karmann-Mobil",
    logoFile: "karmann.png",
    domain: "karmann-mobil.de",
    rank: 42,
    group: "Trigano",
    focus: "Campervans",
    summary: "Deutsche Van-Marke mit Fokus auf hochwertige Kastenwagen-Ausbauten.",
    knownFor: "Hochwertige Campervan-Ausbauten",
    strengths: ["Campervans", "Deutsche Marke", "Kompakte Modelle"],
    seoBody:
      "Karmann-Mobil steht für deutsche Campervan-Ausbauten und gehört zur Trigano-Gruppe. Die Marke spricht Van-Liebhaber an, die kompakte, hochwertige Kastenwagen suchen. Auf Caravamo findest du Karmann-Mobil Inserate im Van-Segment.",
  },
  {
    slug: "forster",
    name: "Forster",
    logoFile: "forster.png",
    domain: "forster-reisemobile.de",
    rank: 43,
    group: "Trigano",
    focus: "Reisemobile",
    summary: "Deutsche Reisemobil-Marke mit Fokus auf Praxis und Preis-Leistung.",
    knownFor: "Praxisnahe Reisemobile",
    strengths: ["Teilintegrierte", "Preis-Leistung", "Alltagstauglichkeit"],
    seoBody:
      "Forster baut praxisnahe Reisemobile und ist Teil der Trigano-Welt. Die Marke richtet sich an Käufer mit Fokus auf Nutzen und Preis-Leistung. Bei Caravamo erscheinen Forster Wohnmobile im aktuellen Angebot.",
  },
  {
    slug: "clever",
    name: "Clever",
    logoFile: "clever.png",
    domain: "clever-vans.com",
    rank: 44,
    group: "Pössl Group",
    focus: "Campervans",
    summary: "Van-Marke der Pössl Group mit cleveren, kompakten Ausbauten.",
    knownFor: "Kompakte, clevere Van-Layouts",
    strengths: ["Campervans", "Kompakte Layouts", "Alltag"],
    seoBody:
      "Clever gehört zur Pössl Group und baut kompakte Campervans mit cleveren Layouts. Die Marke trifft Stadtnutzer und Weekend-Camper. Auf Caravamo kannst du Clever Vans suchen und vergleichen.",
  },
  {
    slug: "roadcar",
    name: "Roadcar",
    logoFile: "roadcar.png",
    domain: "roadcar.de",
    rank: 45,
    group: "Pössl Group",
    focus: "Campervans",
    summary: "Weitere Van-Marke der Pössl Group für alltagstaugliche Kastenwagen.",
    knownFor: "Alltagstaugliche Campervans",
    strengths: ["Kastenwagen", "Alltag", "Kompakte Maße"],
    seoBody:
      "Roadcar ist eine Campervan-Marke der Pössl Group und setzt auf alltagstaugliche Kastenwagen. Bei Caravamo erscheinen Roadcar Inserate im Van-Segment.",
  },
  {
    slug: "concorde",
    name: "Concorde",
    logoFile: "concorde.png",
    domain: "concorde.eu",
    rank: 46,
    group: "Concorde",
    focus: "Luxusliner",
    summary: "Unabhängige Luxusmarke für große, hochwertige Reisemobile.",
    knownFor: "Luxusliner und individuelle Fertigung",
    strengths: ["Luxussegment", "Große Reisemobile", "Individuelle Ausstattung"],
    seoBody:
      "Concorde ist eine unabhängige Luxusmarke für große Reisemobile und Liner. Die Fahrzeuge richten sich an Käufer im obersten Segment mit hohen Ansprüchen an Komfort und Individualisierung. Auf Caravamo findest du Concorde Angebote, sobald Fahrzeuge inseriert werden.",
  },
  {
    slug: "volkswagen",
    name: "Volkswagen",
    logoFile: "volkswagen.png",
    domain: "volkswagen.de",
    rank: 47,
    group: "Volkswagen",
    focus: "California Campervans",
    summary: "Hersteller der Kult-Camper California und weiterer Van-basierten Freizeitfahrzeuge.",
    knownFor: "Volkswagen California und Bulli-Kultur",
    strengths: ["California", "Alltagstauglichkeit", "Hohe Nachfrage"],
    seoBody:
      "Volkswagen ist mit dem California einer der bekanntesten Campervan-Hersteller überhaupt. Die Modelle verbinden Alltagstauglichkeit mit Campingfunktion und genießen hohe Nachfrage. Bei Caravamo kannst du Volkswagen California und verwandte Camper suchen.",
  },
  {
    slug: "mercedes-benz",
    name: "Mercedes-Benz",
    logoFile: "mercedes-benz.png",
    domain: "mercedes-benz.de",
    rank: 48,
    group: "Mercedes-Benz",
    focus: "Marco Polo und Basis-Transporter",
    summary: "Basis für viele Premium-Camper und Hersteller der Marco-Polo-Baureihe.",
    knownFor: "Marco Polo und hochwertige Sprinter-Basis",
    strengths: ["Marco Polo", "Sprinter-Basis", "Premium-Feeling"],
    seoBody:
      "Mercedes-Benz liefert mit Marco Polo und dem Sprinter die Basis für viele Premium-Camper. Die Marke steht für Fahrkomfort und Wertigkeit. Auf Caravamo erscheinen Mercedes-Benz Camper und darauf aufbauende Ausbauten.",
  },
  {
    slug: "fiat",
    name: "Fiat",
    logoFile: "fiat.png",
    domain: "fiat.de",
    rank: 49,
    group: "Stellantis",
    focus: "Ducato-Basis",
    summary: "Wichtigste Basisfahrzeug-Marke für europäische Reisemobile und Campervans.",
    knownFor: "Fiat Ducato als Standard-Basis vieler Reisemobile",
    strengths: ["Ducato-Basis", "Breite Verfügbarkeit", "Service-Netz"],
    seoBody:
      "Fiat stellt mit dem Ducato die am weitesten verbreitete Basis für europäische Reisemobile und Campervans. Viele Marken bauen auf Fiat auf. Bei Caravamo findest du Fahrzeuge auf Fiat-Basis über Markenfilter und Suche.",
  },
  {
    slug: "etrusco",
    name: "Etrusco",
    logoFile: "etrusco.png",
    domain: "etrusco.com",
    rank: 50,
    group: "Erwin Hymer Group",
    focus: "Einstiegs-Reisemobile",
    summary: "Weitere Einstiegs- und Mittelklassemarke der Erwin Hymer Group.",
    knownFor: "Zugängliche Reisemobile",
    strengths: ["Einstieg", "Teilintegrierte", "Campervans"],
    seoBody:
      "Etrusco gehört zur Erwin Hymer Group und bietet zugängliche Reisemobile und Campervans. Die Marke richtet sich an preisbewusste Käufer. Auf Caravamo erscheinen Etrusco Inserate im aktuellen Angebot.",
  },
  {
    slug: "xgo",
    name: "XGO",
    logoFile: "xgo.png",
    domain: "xgo.fr",
    rank: 51,
    group: "Trigano",
    focus: "Reisemobile",
    summary: "Trigano-Marke mit Fokus auf moderne Reisemobile für den europäischen Markt.",
    knownFor: "Moderne Einstiegs- und Mittelklassemodelle",
    strengths: ["Teilintegrierte", "Campervans", "Preis-Leistung"],
    seoBody:
      "XGO ist eine Trigano-Marke für moderne Reisemobile und Campervans. Die Fahrzeuge sprechen Käufer mit Fokus auf Preis-Leistung an. Bei Caravamo findest du XGO Angebote, sobald Fahrzeuge inseriert sind.",
  },
  {
    slug: "sterckeman",
    name: "Sterckeman",
    logoFile: "sterckeman.png",
    domain: "sterckeman.com",
    rank: 52,
    group: "Trigano",
    focus: "Wohnwagen",
    summary: "Französische Wohnwagenmarke der Trigano-Gruppe.",
    knownFor: "Französische Wohnwagen mit klarem Design",
    strengths: ["Wohnwagen", "Leichte bis mittelschwere Modelle", "Trigano-Qualität"],
    seoBody:
      "Sterckeman ist die französische Wohnwagenmarke der Trigano-Gruppe und bietet Caravans für Paare und Familien. Auf Caravamo erscheinen Sterckeman Wohnwagen im Marktplatz.",
  },
  {
    slug: "caravelair",
    name: "Caravelair",
    logoFile: "caravelair.png",
    domain: "caravelair.com",
    rank: 53,
    group: "Trigano",
    focus: "Wohnwagen",
    summary: "Weitere Trigano-Wohnwagenmarke mit Fokus auf leichte und mittelgroße Caravans.",
    knownFor: "Leichte und mittelgroße Wohnwagen",
    strengths: ["Wohnwagen", "Einsteigerfreundlich", "Trigano-Gruppe"],
    seoBody:
      "Caravelair gehört zur Trigano-Gruppe und baut Wohnwagen für Einsteiger und Familien. Bei Caravamo findest du Caravelair Inserate, sobald Angebote vorliegen.",
  },
  {
    slug: "autostar",
    name: "Autostar",
    logoFile: "autostar.png",
    domain: "autostar.fr",
    rank: 54,
    group: "Trigano",
    focus: "Französische Reisemobile",
    summary: "Französische Trigano-Marke für Reisemobile und Kastenwagen.",
    knownFor: "Französische Reisemobile mit Komfortfokus",
    strengths: ["Teilintegrierte", "Campervans", "Komfort"],
    seoBody:
      "Autostar ist eine französische Reisemobil-Marke der Trigano-Gruppe. Die Modelle sprechen Komfortkäufer an. Auf Caravamo erscheinen Autostar Fahrzeuge im aktuellen Angebot.",
  },
  {
    slug: "itineo",
    name: "Itineo",
    logoFile: "itineo.png",
    domain: "itineo.com",
    rank: 55,
    group: "Rapido",
    focus: "Integrierte Reisemobile",
    summary: "Rapido-Marke mit Fokus auf integrierte Reisemobile und Raumgefühl.",
    knownFor: "Integrierte mit großzügigem Raumgefühl",
    strengths: ["Vollintegrierte", "Raumgefühl", "Rapido-Gruppe"],
    seoBody:
      "Itineo gehört zur Rapido-Gruppe und baut integrierte Reisemobile mit Fokus auf Raumgefühl. Bei Caravamo findest du Itineo Angebote, sobald Fahrzeuge inseriert werden.",
  },
  {
    slug: "le-voyageur",
    name: "Le Voyageur",
    logoFile: "le-voyageur.png",
    domain: "levoyageur.fr",
    rank: 56,
    group: "Groupe Pilote",
    focus: "Premium-Reisemobile",
    summary: "Premiummarke der Groupe Pilote für anspruchsvolle Reisemobile.",
    knownFor: "Premium-Komfort und hochwertige Ausstattung",
    strengths: ["Premium", "Teilintegrierte", "Integrierte"],
    seoBody:
      "Le Voyageur ist die Premiummarke der Groupe Pilote und steht für hochwertige Reisemobile. Die Marke richtet sich an anspruchsvolle Käufer. Auf Caravamo erscheinen Le-Voyageur-Inserate im Premiumsegment.",
  },
  {
    slug: "crosscamp",
    name: "Crosscamp",
    logoFile: "crosscamp.png",
    domain: "crosscamp.eu",
    rank: 57,
    group: "Erwin Hymer Group",
    focus: "Campervans",
    summary: "Campervan-Marke der Erwin Hymer Group mit urbanem Auftritt.",
    knownFor: "Urbane Campervans",
    strengths: ["Campervans", "Kompakte Maße", "Alltag"],
    seoBody:
      "Crosscamp ist die Campervan-Marke der Erwin Hymer Group und richtet sich an urbane Nutzer. Bei Caravamo findest du Crosscamp Vans, sobald Angebote vorliegen.",
  },
  {
    slug: "sun-living",
    name: "Sun Living",
    logoFile: "sun-living.png",
    domain: "sunliving.it",
    rank: 58,
    group: "Trigano",
    focus: "Reisemobile und Vans",
    summary: "Trigano-/Adria-nahe Marke mit Fokus auf zugängliche Reisemobile.",
    knownFor: "Zugängliche Reisemobile mit modernem Auftritt",
    strengths: ["Teilintegrierte", "Campervans", "Preis-Leistung"],
    seoBody:
      "Sun Living bietet zugängliche Reisemobile und Campervans im Trigano-Umfeld. Die Marke trifft preisbewusste Käufer mit modernem Geschmack. Auf Caravamo erscheinen Sun-Living-Inserate im Marktplatz.",
  },
] as const;

export type ManufacturerSlug = (typeof manufacturers)[number]["slug"];

export function listManufacturers(): Manufacturer[] {
  return [...manufacturers].sort((left, right) => left.rank - right.rank || left.name.localeCompare(right.name, "de"));
}

export function getManufacturer(slug: string): Manufacturer | null {
  return manufacturers.find((entry) => entry.slug === slug) ?? null;
}

export function manufacturerLogoPath(manufacturer: Manufacturer): string {
  return `/media/brands/${manufacturer.logoFile}`;
}

export function manufacturerHref(manufacturer: Manufacturer): string {
  return `/marke/${manufacturer.slug}`;
}

export function manufacturerWebsiteUrl(manufacturer: Manufacturer): string | null {
  const domain = manufacturer.domain.trim().toLocaleLowerCase("de-DE");
  if (!domain || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) {
    return null;
  }
  return `https://${domain}`;
}

export function relatedManufacturers(manufacturer: Manufacturer, limit = 6): Manufacturer[] {
  const sameGroup = listManufacturers().filter(
    (entry) => entry.slug !== manufacturer.slug && entry.group && entry.group === manufacturer.group,
  );
  if (sameGroup.length >= limit) {
    return sameGroup.slice(0, limit);
  }

  const extras = listManufacturers().filter(
    (entry) => entry.slug !== manufacturer.slug && !sameGroup.some((item) => item.slug === entry.slug),
  );
  return [...sameGroup, ...extras].slice(0, limit);
}

export function isManufacturerSlug(value: string): value is ManufacturerSlug {
  return manufacturers.some((entry) => entry.slug === value);
}
