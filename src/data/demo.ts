import "server-only";
import { findPostalCode } from "@/lib/geo";
import type { Account, Dealer, Inquiry, Listing, Media } from "@/lib/types";
import type { Bed, Category, Condition, Country, Feature, Fuel, Gearbox } from "@/lib/vehicle";
import type { Paint } from "@/lib/drawings/vehicle";
import type { SceneName } from "@/lib/drawings/scene";

/**
 * Beispieldaten für den Demo-Modus. Marken, Händler und Fahrzeuge sind erfunden,
 * die Bilder sind gezeichnet. Sobald Supabase verbunden ist, wird diese Datei nicht mehr verwendet.
 */
const DAY = 86_400_000;
const EUR_PER_CHF = 1.07;

const hours = [
  { day: "Montag bis Freitag", hours: "9:00 bis 18:00 Uhr" },
  { day: "Samstag", hours: "9:00 bis 14:00 Uhr" },
  { day: "Sonntag", hours: "Geschlossen" },
];

function dealer(id: string, slug: string, name: string, country: Country, plz: string, city: string, phone: string, description: string, verified = true): Dealer {
  const geo = findPostalCode(country, plz);
  return {
    id, slug, name, logoUrl: null, coverUrl: null, description, street: "Musterstraße 1", postalCode: plz, city, country,
    lat: geo?.lat ?? null, lng: geo?.lng ?? null, phone, whatsapp: "", email: `${slug}@example.org`, website: "",
    openingHours: hours, legalName: `${name} (Demo)`, legalRepresentative: "Vorname Nachname", registerEntry: "Beispielregister 00000",
    vatId: country === "DE" ? "DE000000000" : country === "AT" ? "ATU00000000" : "CHE-000.000.000 MWST", supervisoryAuthority: "",
    verification: verified ? "verified" : "unverified",
  };
}

export const demoDealers: Dealer[] = [
  dealer("d1", "reisemobile-seeblick", "Reisemobile Seeblick", "DE", "78462", "Konstanz", "+49 30 23125 011", "Beispielhändler. Seit drei Generationen dreht sich auf unserem Hof am Bodensee alles um Reisemobile. Wir verkaufen Neufahrzeuge und geprüfte Gebrauchte, nehmen Ihr Fahrzeug in Zahlung und übergeben jedes Mobil mit frischer Gasprüfung und einer Einweisung von gut zwei Stunden."),
  dealer("d2", "camperhof-nordlicht", "Camperhof Nordlicht", "DE", "24103", "Kiel", "+49 30 23125 012", "Beispielhändler. Kastenwagen und Campingbusse für alle, die gern spontan losfahren. Probeliegen und Probefahrt sind bei uns ausdrücklich erwünscht. Auf Wunsch rüsten wir Solar, Lithium-Batterien und Standheizung in der eigenen Werkstatt nach."),
  dealer("d3", "alpen-caravan-zentrum", "Alpen Caravan Zentrum", "AT", "6020", "Innsbruck", "+43 1 0000 013", "Beispielhändler. Wohnwagen und wintertaugliche Reisemobile mitten in den Alpen. Unsere Fahrzeuge sind für Minusgrade ausgerüstet, und wir zeigen Ihnen vor Ort, wie Sie Tanks und Leitungen frostsicher halten."),
  dealer("d4", "wohnmobile-aaretal", "Wohnmobile Aaretal", "CH", "3011", "Bern", "+41 31 000 00 14", "Beispielhändler. Reisemobile für die Schweiz, mit frischer MFK und auf Wunsch mit Zulassung. Preise in Franken inklusive MwSt.", false),
];

type Seed = {
  cat: Category; make: string; model: string; title: string; price: number; plz: string; country?: Country; dealer?: string;
  year?: number; month?: number; km?: number; kw?: number; gear?: Gearbox; fuel?: Fuel; gvw: number; mass: number; sleeps: number; seats?: number;
  dims: [number, number, number]; beds: Bed[]; x: Feature[]; paint: [string, string]; scene: SceneName; top?: boolean; owners?: number; vat?: boolean; text: string; neg?: boolean;
};

const W = "#f4f6f7";
const seeds: Seed[] = [
  { cat: "kastenwagen", make: "Nordholm", model: "Fjord 600", title: "Kastenwagen mit Lithium und Solar, sofort reisefertig", price: 54900, plz: "24103", dealer: "d2", year: 2022, month: 4, km: 38400, kw: 103, gear: "automatik", fuel: "diesel", gvw: 3500, mass: 2890, sleeps: 2, seats: 4, dims: [599, 205, 261], beds: ["querbett"], x: ["solar", "lifepo4", "wechselrichter", "markise", "standheizung", "dusche", "toilette", "rueckfahrkamera"], paint: ["#dfe5e8", "#f0a51f"], scene: "kueste", top: true, vat: true, text: "Mit 200 Ah Lithium und 220 Wp Solar steht dieser Kastenwagen auch mal vier Tage ohne Landstrom. Das Querbett im Heck misst 195 x 140 cm, darunter passen zwei Fahrräder ohne Vorderrad.\n\nService und Zahnriemen sind gemacht, HU und Gasprüfung neu." },
  { cat: "teilintegriert", make: "Alvenia", model: "Tramontana 690 E", title: "Teilintegrierter mit Einzelbetten und Heckgarage", price: 78900, plz: "78462", dealer: "d1", year: 2023, month: 3, km: 21700, kw: 118, gear: "automatik", fuel: "diesel", gvw: 3500, mass: 2985, sleeps: 3, seats: 4, dims: [696, 232, 288], beds: ["einzelbetten", "hubbett"], x: ["solar", "markise", "standheizung", "klima", "dusche", "toilette", "rueckfahrkamera", "heckgarage", "sat"], paint: [W, "#35618a"], scene: "see", top: true, vat: true, text: "Der klassische Grundriss für zwei: Einzelbetten im Heck, großes Raumbad, Sitzgruppe mit gedrehten Fahrerhaussitzen. In die Heckgarage passen zwei E-Bikes.\n\nErsthand, Nichtraucherfahrzeug, scheckheftgepflegt." },
  { cat: "alkoven", make: "Familo", model: "Kinderstube 699", title: "Alkoven mit Etagenbetten für die ganze Familie", price: 46500, plz: "50667", year: 2017, month: 6, km: 84200, kw: 96, gear: "schaltung", fuel: "diesel", gvw: 3500, mass: 3040, sleeps: 6, seats: 6, dims: [699, 230, 312], beds: ["etagenbett"], x: ["markise", "standheizung", "dusche", "toilette", "fahrradtraeger", "ahk"], paint: [W, "#4b7f5a"], scene: "wald", owners: 2, neg: true, text: "Unser Alkoven sucht eine neue Familie, die Kinder sind zu groß geworden. Sechs Schlafplätze, sechs Gurtplätze, Etagenbetten im Heck. Unter dem unteren Bett ist Platz für Bobbycar und Campingstühle.\n\nKleine Schramme hinten links, siehe Besichtigung." },
  { cat: "wohnwagen", make: "Hallberg", model: "Duett 540", title: "Leichter Wohnwagen mit Einzelbetten und Mover", price: 18900, plz: "6020", country: "AT", dealer: "d3", year: 2019, month: 5, gvw: 1600, mass: 1290, sleeps: 4, dims: [735, 232, 261], beds: ["einzelbetten"], x: ["mover", "markise", "winterfest", "toilette", "dusche"], paint: ["#f7f5ef", "#c86b3c"], scene: "alpen", vat: false, text: "Mit 1.600 kg Gesamtgewicht ziehen ihn viele Mittelklassewagen. Der Mover rangiert ihn per Fernbedienung in jede Lücke. Warmwasserheizung, daher auch im Skiurlaub gemütlich." },
  { cat: "campingbus", make: "Kompass", model: "Surf 490", title: "Campingbus mit Aufstelldach, passt in die Garage", price: 42800, plz: "20095", dealer: "d2", year: 2021, month: 7, km: 46100, kw: 110, gear: "automatik", fuel: "diesel", gvw: 3000, mass: 2390, sleeps: 4, seats: 5, dims: [490, 190, 199], beds: ["querbett"], x: ["standheizung", "ahk", "markise", "solar", "rueckfahrkamera"], paint: [W, "#3f7f86"], scene: "kueste", vat: true, text: "Unter der Woche Familienauto, am Wochenende Schlafplatz für vier. 1,99 m Höhe passen in die meisten Tiefgaragen. Ausziehbare Küche im Heck, zweite Batterie, Standheizung mit Zeitschaltuhr." },
  { cat: "vollintegriert", make: "Alvenia", model: "Panorama 734 Q", title: "Vollintegrierter mit Queensbett und Alde-Heizung", price: 119500, plz: "78462", dealer: "d1", year: 2022, month: 9, km: 29800, kw: 130, gear: "automatik", fuel: "diesel", gvw: 4500, mass: 3560, sleeps: 4, seats: 4, dims: [734, 232, 294], beds: ["queensbett", "hubbett"], x: ["solar", "lifepo4", "wechselrichter", "markise", "klima", "winterfest", "hubstuetzen", "dusche", "toilette", "heckgarage", "sat", "rueckfahrkamera"], paint: ["#dfe4e7", "#7a2f35"], scene: "see", vat: true, text: "Viel Glas, viel Licht: Das Queensbett ist von drei Seiten zugänglich, das Hubbett über dem Fahrerhaus nimmt Besuch auf. Doppelboden und Warmwasserheizung machen ihn wintertauglich.\n\nHinweis: 4,5 t zulässiges Gesamtgewicht, Führerschein C1 nötig." },
  { cat: "kastenwagen", make: "Rovella", model: "Strada 541", title: "Kurzer Kastenwagen, ideal für die Stadt", price: 39900, plz: "10115", year: 2019, month: 3, km: 67300, kw: 96, gear: "schaltung", fuel: "diesel", gvw: 3300, mass: 2760, sleeps: 2, seats: 4, dims: [541, 205, 258], beds: ["querbett"], x: ["markise", "standheizung", "dusche", "toilette", "solar"], paint: ["#6d8494", "#1f3a50"], scene: "wald", owners: 1, text: "5,41 m kurz, damit passt er in normale Parklücken. Nasszelle mit Dusche, Kühlschrank 90 Liter, Solar 120 Wp. Steht überdacht in Berlin-Mitte und kann am Wochenende besichtigt werden." },
  { cat: "teilintegriert", make: "Rovella", model: "Granturismo 720 Q", title: "Neufahrzeug: Teilintegrierter mit Queensbett", price: 84990, plz: "78462", dealer: "d1", kw: 103, gear: "automatik", fuel: "diesel", gvw: 3500, mass: 3010, sleeps: 2, seats: 4, dims: [720, 232, 290], beds: ["queensbett"], x: ["markise", "standheizung", "klima", "dusche", "toilette", "rueckfahrkamera", "heckgarage"], paint: [W, "#2f6d9a"], scene: "alpen", vat: true, text: "Sofort verfügbares Neufahrzeug ohne Zulassung. Auf Wunsch rüsten wir vor der Übergabe Solar und Lithium nach." },
  { cat: "wohnwagen", make: "Hallberg", model: "Familie 590", title: "Familien-Wohnwagen mit Etagenbetten", price: 24900, plz: "6020", country: "AT", dealer: "d3", year: 2021, month: 4, gvw: 2000, mass: 1610, sleeps: 6, dims: [812, 250, 264], beds: ["etagenbett", "queensbett"], x: ["mover", "markise", "klima", "toilette", "dusche"], paint: [W, "#2f6d9a"], scene: "wald", vat: true, text: "Eltern vorn, Kinder hinten, dazwischen eine Schiebetür. So bleibt abends Ruhe für alle. Mit Vorzelt-Leiste und Klimaanlage auf dem Dach." },
  { cat: "campingbus", make: "Kompass", model: "Atlas 530", title: "Campingbus mit Allrad und Hochdach", price: 58700, plz: "3011", country: "CH", dealer: "d4", year: 2020, month: 10, km: 51900, kw: 146, gear: "automatik", fuel: "diesel", gvw: 3200, mass: 2610, sleeps: 2, seats: 4, dims: [530, 190, 235], beds: ["querbett"], x: ["standheizung", "solar", "lifepo4", "ahk", "winterfest", "rueckfahrkamera"], paint: ["#e7e2d6", "#8a4b2f"], scene: "alpen", vat: true, text: "Für Passstraßen gemacht. Allradantrieb, Standheizung mit Höhenkit bis 2.700 m, MFK frisch ab Platz. Preis in Franken." },
  { cat: "alkoven", make: "Familo", model: "Bergtour 650", title: "Alkoven mit Querbett im Heck, wenig Kilometer", price: 52300, plz: "80331", year: 2020, month: 5, km: 33800, kw: 103, gear: "schaltung", fuel: "diesel", gvw: 3500, mass: 2950, sleeps: 5, seats: 5, dims: [651, 230, 310], beds: ["querbett"], x: ["solar", "markise", "standheizung", "dusche", "toilette", "heckgarage", "fahrradtraeger"], paint: [W, "#b0552f"], scene: "alpen", owners: 1, text: "Kompakter Alkoven mit großer Garage unter dem Querbett. Wir waren damit jeden Sommer in Italien und steigen jetzt auf einen Kastenwagen um." },
  { cat: "vollintegriert", make: "Santero", model: "Liner 780 E", title: "Vollintegrierter mit Einzelbetten und Hubstützen", price: 138000, plz: "3011", country: "CH", dealer: "d4", year: 2021, month: 2, km: 40200, kw: 130, gear: "automatik", fuel: "diesel", gvw: 5000, mass: 4090, sleeps: 4, seats: 4, dims: [779, 235, 305], beds: ["einzelbetten", "hubbett"], x: ["solar", "lifepo4", "wechselrichter", "markise", "klima", "winterfest", "hubstuetzen", "sat", "heckgarage", "dusche", "toilette", "rueckfahrkamera", "ahk"], paint: ["#cfd6da", "#1f3a50"], scene: "abend", vat: true, text: "Reisemobil für lange Touren mit 160 Litern Frischwasser und begehbarer Heckgarage. Hydraulische Hubstützen richten ihn in einer Minute aus. Führerschein C1 nötig." },
  { cat: "kastenwagen", make: "Nordholm", model: "Fjord 640 E", title: "Langer Kastenwagen mit Einzelbetten", price: 61400, plz: "24103", dealer: "d2", year: 2023, month: 5, km: 17600, kw: 103, gear: "automatik", fuel: "diesel", gvw: 3500, mass: 3010, sleeps: 2, seats: 4, dims: [636, 205, 261], beds: ["einzelbetten"], x: ["solar", "markise", "standheizung", "dusche", "toilette", "rueckfahrkamera", "winterfest"], paint: ["#2f4a5c", "#f0a51f"], scene: "abend", vat: true, text: "Einzelbetten in Längsrichtung mit 200 und 190 cm, zwischen den Betten bleibt ein Durchgang zur Hecktür. Gut für alle, die nachts nicht übereinander klettern möchten." },
  { cat: "wohnwagen", make: "Lillebo", model: "Ei 390", title: "Kleiner Wohnwagen unter 1.000 kg", price: 12400, plz: "04109", year: 2018, month: 6, gvw: 1000, mass: 790, sleeps: 2, dims: [565, 212, 245], beds: ["querbett"], x: ["markise", "solar"], paint: ["#f7f5ef", "#d98f8f"], scene: "see", owners: 1, neg: true, text: "Passt hinter Kleinwagen und auf jeden Naturcampingplatz. Festes Bett 195 x 135 cm, Sitzgruppe, kleine Küche. Kein Bad, dafür unter einer Tonne." },
  { cat: "teilintegriert", make: "Santero", model: "Compact 599", title: "Teilintegrierter unter 6 Metern mit Hubbett", price: 64900, plz: "1010", country: "AT", year: 2021, month: 8, km: 28900, kw: 103, gear: "schaltung", fuel: "diesel", gvw: 3500, mass: 2790, sleeps: 4, seats: 4, dims: [599, 214, 280], beds: ["hubbett"], x: ["markise", "standheizung", "dusche", "toilette", "solar", "rueckfahrkamera"], paint: [W, "#3f7f86"], scene: "see", owners: 1, text: "Das Hubbett verschwindet tagsüber unter der Decke, deshalb ist er innen viel größer, als er von außen aussieht. Großes Bad über die ganze Heckbreite." },
  { cat: "alkoven", make: "Familo", model: "Großfamilie 735", title: "Sieben Schlafplätze, sechs Gurtplätze", price: 57800, plz: "78462", dealer: "d1", year: 2019, month: 4, km: 71500, kw: 110, gear: "schaltung", fuel: "diesel", gvw: 4250, mass: 3380, sleeps: 7, seats: 6, dims: [735, 232, 315], beds: ["etagenbett", "querbett"], x: ["markise", "standheizung", "dusche", "toilette", "heckgarage", "fahrradtraeger", "ahk", "rueckfahrkamera"], paint: [W, "#7a2f35"], scene: "kueste", vat: false, text: "Ehemaliges Mietfahrzeug mit lückenlosem Serviceheft. Drei Schlafbereiche, zwei Sitzgruppen. Achtung: 4,25 t, Führerschein C1 oder alte Klasse 3." },
  { cat: "campingbus", make: "Voltera", model: "E-Camp 510", title: "Elektrischer Campingbus mit Aufstelldach", price: 67500, plz: "70173", year: 2024, month: 3, km: 9800, kw: 150, gear: "automatik", fuel: "elektro", gvw: 3100, mass: 2590, sleeps: 4, seats: 5, dims: [512, 192, 205], beds: ["querbett"], x: ["ahk", "solar", "standheizung", "klima", "rueckfahrkamera"], paint: ["#e8eceb", "#2b6a4d"], scene: "wald", owners: 1, text: "Lautlos auf den Stellplatz. Reale Reichweite auf der Landstraße etwa 330 km, die große Batterie versorgt auch Kühlschrank und Kochfeld." },
  { cat: "kastenwagen", make: "Rovella", model: "Strada 599 F", title: "Kastenwagen mit vier Schlafplätzen", price: 57900, plz: "8001", country: "CH", year: 2022, month: 6, km: 24300, kw: 103, gear: "schaltung", fuel: "diesel", gvw: 3500, mass: 2930, sleeps: 4, seats: 4, dims: [599, 205, 265], beds: ["querbett", "hubbett"], x: ["markise", "standheizung", "dusche", "toilette", "fahrradtraeger", "solar"], paint: [W, "#b0552f"], scene: "alpen", owners: 1, text: "Querbett im Heck und Aufstelldach vorn, damit schlafen vier Personen in einem 6-Meter-Auto. Privatverkauf aus Zürich, Preis in Franken." },
];

const paintById = new Map<string, { cat: Category; paint: Paint; scene: SceneName; bed: Bed; dims: [number, number, number] }>();
export const demoImageSpec = (id: string) => paintById.get(id);
export const demoImageIds = () => [...paintById.keys()];

const slug = (s: string) => s.toLowerCase().replaceAll("ä", "ae").replaceAll("ö", "oe").replaceAll("ü", "ue").replaceAll("ß", "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const demoListings: Listing[] = seeds.map((s, i) => {
  const id = `demo-${i + 1}`;
  const country = s.country ?? "DE";
  const geo = findPostalCode(country, s.plz);
  const d = demoDealers.find((x) => x.id === s.dealer) ?? null;
  paintById.set(id, { cat: s.cat, paint: { body: s.paint[0], accent: s.paint[1] }, scene: s.scene, bed: s.beds[0], dims: s.dims });
  const media: Media[] = ["aussen", "grundriss", "detail"].map((v) => ({ id: `${id}-${v}`, kind: "image", url: `/demo-bild/${id}/${v}`, thumb: `/demo-bild/${id}/${v}` }));
  const published = new Date(Date.now() - (i * 1.7 + 0.4) * DAY).toISOString();
  const condition: Condition = s.year ? "gebraucht" : "neu";
  const nextYear = new Date().getFullYear() + 1;
  return {
    id, slug: `${slug(`${s.make} ${s.model}`)}-${id}`, status: "active", sellerType: d ? "dealer" : "private",
    dealer: d && { id: d.id, slug: d.slug, name: d.name, verification: d.verification, phone: d.phone, logoUrl: null },
    title: s.title, category: s.cat, condition, make: s.make, model: s.model, baseVehicle: "",
    firstRegistration: s.year ? `${s.year}-${String(s.month ?? 1).padStart(2, "0")}-01` : null,
    mileageKm: s.cat === "wohnwagen" ? null : (s.km ?? 25), powerKw: s.kw ?? null, gearbox: s.gear ?? null, fuel: s.fuel ?? null,
    emissionClass: s.fuel === "diesel" ? ((s.year ?? 2026) >= 2019 ? "Euro 6d" : "Euro 6") : "", previousOwners: s.owners ?? (s.year ? 1 : 0),
    gvwKg: s.gvw, massKg: s.mass, sleeps: s.sleeps, seats: s.seats ?? null, lengthCm: s.dims[0], widthCm: s.dims[1], heightCm: s.dims[2],
    beds: s.beds, features: s.x, huUntil: `${nextYear}-${String((i % 9) + 3).padStart(2, "0")}-01`, gasUntil: i % 5 === 3 ? null : `${nextYear}-${String((i % 9) + 3).padStart(2, "0")}-01`,
    description: s.text, price: s.price, currency: country === "CH" ? "CHF" : "EUR", priceEur: country === "CH" ? Math.round(s.price * EUR_PER_CHF) : s.price,
    negotiable: s.neg ?? false, vatDeductible: Boolean(d && s.vat), postalCode: s.plz, city: geo?.place ?? "", country, lat: geo?.lat ?? null, lng: geo?.lng ?? null,
    maxImages: d ? 30 : 8, allowsVideo: Boolean(d), topUntil: s.top ? new Date(Date.now() + 10 * DAY).toISOString() : null, publishedAt: published,
    expiresAt: d ? null : new Date(Date.now() + (28 - i) * DAY).toISOString(), updatedAt: published, media,
  };
});

/** Das Demo-Konto zeigt das Dashboard des ersten Beispielhändlers. */
export const demoAccount: Account = {
  id: "demo-user", email: "demo@example.org", name: "Demo-Konto", phone: "", role: "dealer", dealer: demoDealers[0],
  subscription: { plan: "haendler-paket-10", status: "active", currentPeriodEnd: new Date(Date.now() + 19 * DAY).toISOString(), cancelAtPeriodEnd: false },
  hasBillingProfile: false,
};

const inquiry = (n: number, listing: Listing, name: string, message: string, status: Inquiry["status"], hoursAgo: number): Inquiry => ({
  id: `demo-inq-${n}`, listing: { slug: listing.slug, title: listing.title }, senderName: name, senderEmail: `anfrage${n}@example.org`, senderPhone: "",
  message, status, createdAt: new Date(Date.now() - hoursAgo * 3_600_000).toISOString(),
});
const own = demoListings.filter((l) => l.dealer?.id === "d1");
export const demoInquiries: Inquiry[] = [
  inquiry(1, own[0], "Beispiel Interessentin", "Guten Tag, ist das Fahrzeug noch verfügbar? Wir würden gern am Samstag zur Besichtigung kommen und fragen uns, ob zwei E-Bikes mit breitem Lenker in die Garage passen.", "new", 5),
  inquiry(2, own[1], "Beispiel Interessent", "Hallo, nehmen Sie einen Teilintegrierten von 2016 in Zahlung? Fotos und Serviceheft kann ich vorab schicken.", "new", 27),
  inquiry(3, own[2], "Beispiel Anfrage", "Wie lange dauert es ungefähr, bis Solar und Lithium nachgerüstet sind, und was kostet das zusätzlich?", "answered", 74),
];
