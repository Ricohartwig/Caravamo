/**
 * Durchlauf des ganzen Marktplatzes gegen lokale Ersatzdienste.
 * Aufruf: PGHOST=… PGUSER=postgres CHROME_PATH=/pfad/zu/chrome node tests/e2e/run.mjs
 */
import { exec, execSync, spawn } from "node:child_process";
import { promisify } from "node:util";
import { createHmac } from "node:crypto";
import { readdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";
import { start, state } from "./fake-services.mjs";

const B = "http://localhost:3200", F = "http://localhost:4400", DB = "caravamo_test";
const sh = (c, env = {}) => execSync(c, { stdio: "pipe", env: { ...process.env, ...env } }).toString();
let failed = 0; const step = (t) => console.log(`\n${t}`);
const ok = (label, cond, extra = "") => { if (!cond) failed++; console.log(`  ${cond ? "ok " : "FEHLER"} ${label}${cond ? "" : ` ${extra}`}`); };

sh(`psql -q -d postgres -c "drop database if exists ${DB}" -c "drop role if exists anon" -c "drop role if exists authenticated" -c "drop role if exists service_role" -c "create database ${DB}"`);
for (const f of ["supabase/tests/00_setup.sql", ...readdirSync("supabase/migrations").sort().map((x) => `supabase/migrations/${x}`)]) sh(`psql -q -v ON_ERROR_STOP=1 -d ${DB} -f ${f}`);
const env = {
  NEXT_PUBLIC_SUPABASE_URL: F, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", SUPABASE_SECRET_KEY: "sb_secret_test", NEXT_PUBLIC_SITE_URL: B, NEXT_PUBLIC_MEDIA_URL: `${F}/media`,
  R2_ACCOUNT_ID: "test", R2_BUCKET: "caravamo", R2_ACCESS_KEY_ID: "a", R2_SECRET_ACCESS_KEY: "b", R2_ENDPOINT: `${F}/r2`, STRIPE_SECRET_KEY: "sk_test_lokal", STRIPE_WEBHOOK_SECRET: "whsec_lokal", STRIPE_TEST_PORT: "4400",
  RESEND_API_KEY: "re_lokal", RESEND_API_URL: `${F}/resend`, EMAIL_FROM: "Caravamo <service@example.org>", CRON_SECRET: "geheim",
  OPERATOR_NAME: "Test GmbH", OPERATOR_STREET: "Weg 1", OPERATOR_CITY: "10115 Berlin", OPERATOR_EMAIL: "betreiber@example.org", OPERATOR_PHONE: "030 1",
};
const svc = await start();
const q = async (sql, v) => (await svc.pool.query(sql, v)).rows;
// Nicht blockierend, denn der Build fragt schon die Ersatzdienste ab.
await promisify(exec)("npx next build", { env: { ...process.env, ...env }, maxBuffer: 1e7 }).catch((e) => { console.log(e.stdout.slice(-2500), e.stderr.slice(-1500), state.log); process.exit(1); });
const app = spawn("npx", ["next", "start", "-p", "3200"], { env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"], detached: true });
let appLog = ""; app.stdout.on("data", (d) => (appLog += d)); app.stderr.on("data", (d) => (appLog += d));
await new Promise((r) => setTimeout(r, 4000));

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const open = async () => { const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "de-DE" }); const p = await c.newPage(); p.errs = []; p.on("pageerror", (e) => p.errs.push(String(e).slice(0, 300))); p.on("console", (m) => m.type() === "error" && !/404|406/.test(m.text()) && p.errs.push(m.text().slice(0, 300))); p.setDefaultTimeout(12000); return p; };
const webhook = async (type, object, id = `evt_${Math.random()}`, secret = "whsec_lokal") => { const body = JSON.stringify({ id, object: "event", type, data: { object } }), t = Math.floor(Date.now() / 1000); return (await fetch(`${B}/api/webhooks/stripe`, { method: "POST", body, headers: { "stripe-signature": `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${body}`).digest("hex")}` } })).status; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const jpg = Buffer.from("/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAAIAAgBAREA/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/9oACAEBAAA/APn+v//Z", "base64");
writeFileSync("/tmp/e2e.jpg", jpg);

async function register(p, { dealer, name, mail }) {
  await p.goto(`${B}/registrieren${dealer ? "?typ=haendler" : ""}`);
  if (dealer) await p.getByLabel("Name des Betriebs").fill(name);
  await p.getByLabel(dealer ? "Ansprechperson" : "Name", { exact: true }).fill("Test Person");
  await p.getByLabel("E-Mail").fill(mail); await p.getByLabel("Passwort").fill("Sicher-12345"); await p.getByRole("checkbox").check();
  await p.getByRole("button", { name: "Konto anlegen" }).click(); await p.getByText("Fast fertig").waitFor();
  const m = state.authMails.findLast((x) => x.to === mail);
  await p.goto(`${m.redirect}&token_hash=${m.token}&type=${m.type}`); await p.waitForURL("**/konto**");
}
async function fillListing(p, { make, price }) {
  await p.goto(`${B}/konto/inserate/neu`); const next = async () => { await p.getByRole("button", { name: "Weiter" }).click(); await sleep(900); const toast = await p.locator("[data-sonner-toast]").allInnerTexts(); if (toast.length) console.log("  Hinweis im Formular:", toast.join(" | "), p.errs.join(" ")); };
  await p.locator("label", { hasText: "Teilintegriert" }).click(); await p.getByLabel("Marke").fill(make); await p.getByLabel("Modell").fill("Probe 700"); await p.getByLabel("Erstzulassung").fill("2021-05"); await p.getByLabel("Kilometerstand").fill("42.000"); await next();
  await p.locator("label", { hasText: "Queensbett" }).click(); await p.getByLabel("Schlafplätze").fill("4"); await p.getByLabel("Länge in cm").fill("699"); await p.getByLabel("Zulässiges Gesamtgewicht in kg").fill("3500"); await p.getByLabel("Masse in fahrbereitem").fill("2950"); await next();
  await p.getByLabel("Solaranlage").check(); await next();
  await p.locator("input[type=file]").first().setInputFiles(["/tmp/e2e.jpg", "/tmp/e2e.jpg"]); await p.getByText("2 von").waitFor(); await sleep(700); await next();
  await p.getByLabel("Titel").fill("Gepflegt und dicht"); await p.getByLabel("Preis", { exact: true }).fill(price); await p.getByLabel("PLZ").fill("80331"); await p.getByLabel("PLZ").blur(); await sleep(700); await next();
}

try {
  step("Leerer Marktplatz");
  const guest = await open();
  await guest.goto(B); ok("Startseite ohne Fahrzeuge", await guest.locator("h1").count() === 1); ok("Kein Demo-Hinweis", await guest.getByText("Demo-Modus").count() === 0);
  ok("robots.txt erlaubt Suchmaschinen", (await (await fetch(`${B}/robots.txt`)).text()).includes("Allow: /")); ok("Kein noindex", !(await guest.content()).includes('name="robots" content="noindex'));
  await guest.goto(`${B}/konto`); ok("Konto verlangt Anmeldung", guest.url().includes("/anmelden?weiter="));

  step("Privatverkauf");
  const seller = await open(); await register(seller, { name: "Pia", mail: "pia@example.org" });
  ok("Nach Bestätigung angemeldet", seller.url().endsWith("/konto")); ok("Kopfzeile zeigt Konto", await seller.getByRole("link", { name: "Mein Konto" }).count() > 0);
  await fillListing(seller, { make: "Hymer", price: "48.900" });
  let [l] = await q("select * from listings"); ok("Entwurf gespeichert", l?.status === "draft" && l.price === 48900 && l.lat > 48 && l.city === "München", JSON.stringify(l));
  const media = await q("select * from listing_media order by position"); ok("Zwei Bilder in R2 und Datenbank", media.length === 2 && state.objects.size === 4); ok("Upload-Größe ist mitsigniert", [...state.objects.values()][0]?.signed?.includes("content-length"));
  await seller.getByRole("button", { name: "Bezahlen und veröffentlichen" }).click(); const pay = seller.getByRole("button", { name: /weiter zur Bezahlung/ }); ok("Ohne Widerrufshinweis gesperrt", await pay.isDisabled()); await seller.getByRole("dialog").getByRole("checkbox").check(); await pay.click(); await seller.waitForURL("**/bezahlseite");
  const cs = state.stripe.sessions.at(-1); ok("Checkout mit richtigem Preis", cs?.form["line_items[0][price]"] === "price_caravamo-inserat-privat", JSON.stringify(cs?.form)); ok("Keine festen Zahlarten", !Object.keys(cs?.form ?? {}).some((k) => k.startsWith("payment_method_types")));
  const paid = { id: cs.id, object: "checkout.session", mode: "payment", payment_status: "paid", amount_total: 499, currency: "eur", customer_details: { email: "pia@example.org" }, metadata: { listing_id: cs.form["metadata[listing_id]"], user_id: cs.form["metadata[user_id]"], purchase: cs.form["metadata[purchase]"] } };
  ok("Falsche Signatur abgelehnt", await webhook("checkout.session.completed", paid, "evt_x", "whsec_falsch") === 400);
  ok("Unbezahlt schaltet nicht frei", await webhook("checkout.session.completed", { ...paid, payment_status: "unpaid" }) === 200 && (await q("select status from listings"))[0].status === "draft");
  ok("Zahlung verarbeitet", await webhook("checkout.session.completed", paid, "evt_1") === 200); await webhook("checkout.session.completed", paid, "evt_1"); await webhook("checkout.session.async_payment_succeeded", paid, "evt_2");
  [l] = await q("select * from listings"); ok("Inserat online, genau 30 Tage", l.status === "active" && Math.round((l.expires_at - Date.now()) / 864e5) === 30, l.status); ok("Eine Bestätigungsmail", state.mails.filter((m) => m.key.startsWith("kauf/")).length === 1);

  step("Käufer");
  await guest.goto(`${B}/suche?plz=80331&umkreis=50&bett=queensbett&gewichtBis=3500`); ok("Suche findet das Fahrzeug", (await guest.locator("h1").innerText()).startsWith("1 "), await guest.locator("h1").innerText());
  await guest.goto(`${B}/fahrzeug/${l.slug}`); ok("Fahrzeugseite", await guest.locator("h1").innerText() === "Hymer Probe 700"); ok("Foto wird geladen", await guest.locator("img").first().evaluate((i) => i.complete && i.naturalWidth > 0)); ok("Zuladung berechnet", await guest.getByText("550 kg").count() > 0);
  await guest.getByRole("button", { name: "Anbieter kontaktieren" }).click(); await guest.getByLabel("Name", { exact: true }).fill("Karl <b>Käufer</b>"); await guest.getByLabel("E-Mail", { exact: true }).fill("karl@example.org"); await guest.getByRole("button", { name: "Anfrage senden" }).click(); await guest.getByText("Deine Anfrage ist beim Anbieter").waitFor();
  const mail = state.mails.at(-1); ok("Mail an Verkäufer, Antwort an Käufer", mail.to[0] === "pia@example.org" && mail.reply_to === "karl@example.org"); ok("HTML in Namen wird entschärft", mail.html.includes("Karl &lt;b&gt;"));
  await guest.goto(`${B}/fahrzeug/${l.slug}`); await guest.getByRole("button", { name: "Inserat melden" }).click(); await guest.getByLabel("Was ist dir aufgefallen?").fill("Das ist nur ein Testhinweis."); await guest.getByRole("button", { name: "Meldung senden" }).click(); await guest.getByText("Danke für den Hinweis").waitFor(); ok("Meldung gespeichert", (await q("select 1 from reports")).length === 1);
  await guest.goto(`${B}/marken/hymer`); ok("Markenseite", (await guest.locator("h1").innerText()) === "Hymer kaufen"); await guest.goto(`${B}/wohnmobile/queensbett`); ok("Themenseite mit Bestand", await guest.getByRole("link", { name: "Hymer Probe 700" }).count() > 0);

  step("Verwalten");
  await seller.goto(`${B}/konto/anfragen`); ok("Anfrage im Konto", await seller.getByText("Karl <b>Käufer</b>").count() > 0); await seller.getByRole("button", { name: "Als gelesen markieren" }).click(); await sleep(900); ok("Als gelesen gespeichert", (await q("select status from inquiries"))[0].status === "read");
  await seller.goto(`${B}/konto`); await seller.getByRole("button", { name: "Pausieren" }).click(); await seller.getByText("Das Inserat ist pausiert.").waitFor(); await sleep(400); ok("Pausiert ist nicht öffentlich", (await fetch(`${B}/fahrzeug/${l.slug}`)).status === 404);
  await seller.getByRole("button", { name: "Wieder online stellen" }).click(); await seller.getByText("Das Inserat ist online.").waitFor(); await sleep(400); ok("Wieder öffentlich", (await fetch(`${B}/fahrzeug/${l.slug}`)).status === 200);
  await seller.goto(`${B}/konto/inserate/${l.id}`); await seller.getByRole("button", { name: "Preis und Text" }).click(); await seller.getByLabel("Preis", { exact: true }).fill("46900"); await seller.getByRole("button", { name: "Weiter" }).click(); await sleep(1200); await fetch(`${B}/fahrzeug/${l.slug}`); ok("Preisänderung sofort sichtbar", (await (await fetch(`${B}/fahrzeug/${l.slug}`)).text()).includes("46.900"));
  await seller.goto(`${B}/fahrzeug/${l.slug}`); await sleep(500); await seller.getByRole("button", { name: "Merken", exact: true }).click(); await sleep(600); ok("Merkliste in der Datenbank", (await q("select 1 from favorites")).length === 1); await seller.goto(`${B}/merkliste`); ok("Merkliste zeigt Fahrzeug", await seller.getByRole("link", { name: "Hymer Probe 700" }).first().isVisible().catch(() => false) || (await sleep(800), await seller.getByRole("link", { name: "Hymer Probe 700" }).count() > 0));

  step("Händler");
  const dealer = await open(); await register(dealer, { dealer: true, name: "Müller Mobile", mail: "info@example.org" }); ok("Führt zum Händlerprofil", dealer.url().endsWith("/konto/haendlerprofil"));
  await dealer.goto(`${B}/konto/inserate/${l.id}`); ok("Fremdes Inserat nicht erreichbar", await dealer.getByText("Diese Seite gibt es nicht mehr").count() > 0);
  await dealer.goto(`${B}/konto/haendlerprofil`); await dealer.getByRole("button", { name: "Händlerprofil speichern" }).click(); await dealer.getByText("Bitte prüf die markierten Felder.").waitFor();
  for (const [k, v] of [["Straße und Hausnummer", "Hofweg 3"], ["PLZ", "78462"], ["Ort", "Konstanz"], ["Telefon", "+49 7531 000"], ["Firma mit Rechtsform", "Müller Mobile GmbH"], ["Öffnungszeiten", "Montag bis Freitag: 9:00 bis 18:00 Uhr"]]) await dealer.getByLabel(k).first().fill(v);
  await dealer.getByRole("button", { name: "Händlerprofil speichern" }).click(); await dealer.getByText("Händlerprofil gespeichert.").waitFor(); const [d] = await q("select * from dealers"); ok("Profil mit Koordinaten", d.lat > 47 && d.opening_hours[0].hours === "9:00 bis 18:00 Uhr", JSON.stringify(d.opening_hours));
  await dealer.locator("input[type=file]").first().setInputFiles("/tmp/e2e.jpg"); await dealer.getByText("Logo gespeichert.").waitFor(); ok("Logo gespeichert", (await q("select logo_url from dealers"))[0].logo_url?.includes("/media/haendler/"));
  await dealer.goto(`${B}/konto/abo`); await dealer.locator("label", { hasText: /^3$/ }).click(); await dealer.getByRole("button", { name: "3 Fahrzeuge buchen" }).click(); await dealer.waitForURL("**/bezahlseite"); const cs2 = state.stripe.sessions.at(-1); ok("Abo-Checkout mit 3er-Paket", cs2.form.mode === "subscription" && cs2.form["line_items[0][price]"] === "price_haendler-paket-3");
  const sub = { id: "sub_1", object: "subscription", customer: cs2.form.customer, status: "active", cancel_at_period_end: false, cancel_at: null, items: { data: [{ price: { lookup_key: "haendler-paket-3" }, current_period_end: Math.floor(Date.now() / 1000) + 2592000 }] } }; state.stripe.subscriptions.set("sub_1", sub);
  ok("Abo-Webhook", await webhook("customer.subscription.created", sub) === 200); await dealer.goto(`${B}/konto/abo`); ok("Paket aktiv", await dealer.getByText("Paket für 3 Fahrzeuge").count() > 0);
  await fillListing(dealer, { make: "Bürstner", price: "71900" }); await dealer.getByRole("button", { name: "Inserat veröffentlichen" }).click(); await dealer.getByText("Dein Inserat ist online.").waitFor(); ok("Mit Paket sofort online", (await q("select status from listings where make = 'Bürstner'"))[0].status === "active");
  await guest.goto(`${B}/haendler/${d.slug}`); ok("Händlerseite mit Bestand und Impressum", await guest.getByRole("link", { name: "Bürstner Probe 700" }).count() > 0 && await guest.getByText("Müller Mobile GmbH").count() > 0); await guest.goto(`${B}/haendler`); 
  await dealer.goto(`${B}/konto/abo`); await dealer.locator("label", { hasText: /^10$/ }).click(); await dealer.getByRole("button", { name: "Paket wechseln" }).click(); await dealer.waitForURL("**/portal"); ok("Paketwechsel läuft über das Kundenportal", state.stripe.sessions.length === 2);
  state.stripe.subscriptions.set("sub_1", { ...sub, status: "canceled" }); await webhook("customer.subscription.deleted", sub); ok("Kündigung pausiert Fahrzeuge", (await q("select status from listings where make = 'Bürstner'"))[0].status === "paused");

  step("Betrieb");
  ok("Cron ohne Schlüssel gesperrt", (await fetch(`${B}/api/cron/daily`)).status === 401); await q("update listings set expires_at = now() - interval '1 hour' where make = 'Hymer'"); const cron = await fetch(`${B}/api/cron/daily`, { headers: { authorization: "Bearer geheim" } }); ok("Cron beendet abgelaufene Inserate", cron.status === 200 && (await cron.json()).expired === 1);
  await guest.goto(`${B}/passwort-vergessen`); await guest.getByLabel("E-Mail").fill("pia@example.org"); await guest.getByRole("button", { name: "Link anfordern" }).click(); await guest.getByText("ist jetzt eine E-Mail").waitFor(); const rm = state.authMails.at(-1); await guest.goto(`${rm.redirect}&token_hash=${rm.token}&type=recovery`); await guest.getByLabel("Neues Passwort").fill("Neues-Wort-99"); await guest.getByRole("button", { name: "Passwort speichern" }).click(); await guest.getByText("Dein neues Passwort ist gespeichert.").waitFor(); ok("Passwort zurückgesetzt", true);
  const again = await open(); await again.goto(`${B}/anmelden?weiter=https://boese.example`); await again.getByLabel("E-Mail").fill("pia@example.org"); await again.getByLabel("Passwort").fill("falsch"); await again.getByRole("button", { name: "Anmelden" }).click(); await again.getByText("stimmt nicht").waitFor(); await again.getByLabel("Passwort").fill("Neues-Wort-99"); await again.getByRole("button", { name: "Anmelden" }).click(); await again.waitForURL("**/konto"); ok("Anmeldung leitet nie auf fremde Seiten", again.url().startsWith(B));
  await again.goto(`${B}/konto/einstellungen`); await again.getByLabel("Tippe zur Bestätigung").fill("löschen"); await again.getByRole("button", { name: "Konto endgültig löschen" }).click(); await again.waitForURL("**/?konto=geloescht"); ok("Konto, Inserate und Bilder gelöscht", (await q("select 1 from profiles where id = $1", [l.owner_id])).length === 0 && ![...state.objects.keys()].some((k) => k.includes(l.id)));
  for (const [n, p] of [["Gast", guest], ["Verkäufer", seller], ["Händler", dealer], ["Erneut", again]]) ok(`Keine Browserfehler (${n})`, p.errs.length === 0, JSON.stringify(p.errs.slice(0, 4)));
} catch (e) { failed++; console.log("ABBRUCH", e.message.slice(0, 900)); for (const c of browser.contexts()) for (const p of c.pages()) { await p.screenshot({ path: `/tmp/e2e_${browser.contexts().indexOf(c)}.jpg`, type: "jpeg", quality: 70 }).catch(() => {}); } }
if (state.log.length) console.log("\nAbgelehnte Datenbankzugriffe:\n" + [...new Set(state.log)].join("\n"));
if (/error|⨯/i.test(appLog)) console.log("\nServerprotokoll:\n" + appLog.split("\n").filter((x) => /error|⨯|fehl/i.test(x)).slice(0, 15).join("\n"));
console.log(failed ? `\n${failed} FEHLER` : "\nALLE ABLÄUFE BESTANDEN");
await browser.close(); process.kill(-app.pid); svc.stop(); process.exit(failed ? 1 : 0);
