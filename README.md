# Caravamo

Marktplatz für Wohnmobile und Wohnwagen in Deutschland, Österreich und der Schweiz.
Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Supabase, Cloudflare R2, Stripe, Resend, optional Bunny Stream.

## Lokal starten

```bash
npm install
cp .env.example .env.local   # leer lassen = Demo-Modus mit erfundenen Fahrzeugen
npm run dev
```

| Befehl | Prüft |
| --- | --- |
| `npm run typecheck`, `npm run lint` | Typen und Stil |
| `npm run test:db` | Zugriffsregeln, Kontingente und Suche in einer lokalen Postgres-Datenbank |
| `npm run test:e2e` | den ganzen Ablauf im Browser: Registrierung, Upload, Zahlung, Anfrage, Händlerpaket, Löschung. Braucht lokales Postgres und `CHROME_PATH`, alle anderen Dienste werden nachgestellt |

## Einrichtung

Alle Werte kommen in Vercel unter Project → Settings → Environment Variables. Die Namen stehen in `.env.example`.
Danach neu deployen, weil `NEXT_PUBLIC_*` beim Build eingesetzt wird.

1. **Supabase**, Projekt `caravamo-marktplatz`: Das Schema ist eingespielt (`supabase/migrations`).
   - Project Settings → API Keys: Publishable Key und Secret Key kopieren.
   - Authentication → URL Configuration: Site URL `https://caravamo.de`, Redirect URL `https://caravamo.de/auth/callback**` (für Tests zusätzlich die Vorschau-Adresse).
   - Authentication → Emails → SMTP: Resend eintragen (Host `smtp.resend.com`, Port 465, Nutzer `resend`, Passwort = Resend-API-Key). Ohne eigenes SMTP verschickt Supabase nur sehr wenige E-Mails.
   - Authentication → Emails → Templates: „Confirm sign up“ und „Reset password“ durch die Dateien aus `supabase/templates` ersetzen. Nur mit diesen Vorlagen funktionieren die Links auch auf einem anderen Gerät.
2. **Cloudflare R2**, Bucket `caravamo`: CORS und öffentlicher Zugriff sind eingerichtet.
   - R2 → API Tokens: Token mit „Object Read & Write“ nur für diesen Bucket anlegen.
   - Vor dem Start eine eigene Bilddomain verbinden (z. B. `media.caravamo.de`) und als `NEXT_PUBLIC_MEDIA_URL` setzen. Die `r2.dev`-Adresse ist gedrosselt und nur zum Testen gedacht.
3. **Stripe**: Produkte und Preise der Sandbox sind angelegt, für Live `npm run stripe:setup` mit Live-Schlüssel ausführen.
   - Eingeschränkten Schlüssel anlegen, Schreibrechte für Checkout Sessions, Customers, Customer Portal; Leserechte für Prices, Products, Subscriptions.
   - Webhook auf `https://caravamo.de/api/webhooks/stripe` mit: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`, `charge.refunded`, `charge.dispute.created`.
   - Kundenportal: Kündigung zum Periodenende und Wechsel zwischen den acht Paketen erlauben.
   - Umsatzsteuer mit der Steuerberatung klären, dann Stripe Tax einrichten und `STRIPE_AUTOMATIC_TAX=1` setzen.
4. **Resend**: Domain `caravamo.de` verifizieren, API-Key mit reinem Senderecht anlegen.
5. **Bunny Stream** (optional): Library in der EU anlegen, erlaubte Domain eintragen. Ohne Bunny ist der Video-Upload ausgeblendet. Texte und Pakete passen sich automatisch an.
6. **Recht**: `OPERATOR_*` für das Impressum ausfüllen. AGB, Datenschutz und Impressum prüfen lassen, danach `LEGAL_APPROVED=1`.

## Suchmaschinen

- Im Demo-Modus ist die Seite für Google gesperrt. Mit verbundener Datenbank fällt die Sperre auf der Produktionsdomain weg, Vorschauen bleiben gesperrt.
- Nach dem Start: Domain in der Google Search Console anmelden und `https://caravamo.de/sitemap.xml` einreichen, ebenso in den Bing Webmaster Tools.
- Indexiert werden Themenseiten (`/wohnmobile/…`, `/wohnwagen`), Marken ab zwei Fahrzeugen, Fahrzeuge, Händler und Ratgeber. Filterkombinationen unter `/suche` nicht.
- Ratgeber zu Rechtsthemen (Führerschein, Gasprüfung) mindestens halbjährlich prüfen und `updated` anpassen.

## Betrieb

- **Händler prüfen:** In Supabase in der Tabelle `dealers` die Spalte `verification` auf `verified` setzen. Ändert ein Händler später Firma, Register oder USt-IdNr., fällt der Status automatisch auf `pending`.
- **Gemeldete Inserate:** Tabelle `reports`, zusätzlich kommt eine E-Mail an `OPERATOR_EMAIL`. Zum Sperren in `listings` die Spalte `blocked_at` auf das aktuelle Datum setzen, zum Aufheben leeren.
- **Täglicher Job** (`/api/cron/daily`, `vercel.json`): beendet abgelaufene Inserate, erinnert drei Tage vorher, holt den EZB-Kurs für Franken und löscht alte technische Daten.
- **Preise ändern:** `src/config/plans.ts` anpassen und `npm run stripe:setup` ausführen. Fahrzeugzahlen stehen zusätzlich in der Tabelle `plans`.

## Aufbau

| Ort | Inhalt |
| --- | --- |
| `src/app` | Seiten und API-Routen |
| `src/actions` | Serverfunktionen für Formulare |
| `src/lib/data` | Datenzugriff, trennt Demo und Supabase |
| `src/lib/drawings` | Fahrzeug- und Grundrisszeichnungen |
| `src/content` | Texte der Themenseiten und des Ratgebers. Ein neuer Eintrag erscheint automatisch in Sitemap und Navigation |
| `src/config` | Preise und Betreiberangaben |
| `supabase` | Migrationen, Tests, E-Mail-Vorlagen |

PLZ-Daten: [GeoNames](https://www.geonames.org), CC BY 4.0, aufbereitet mit `scripts/build-plz.mjs`.
