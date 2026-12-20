# Caravamo

Spezialisierter Fahrzeugmarktplatz für Wohnmobile und Wohnwagen.

## Stufe 1 — Fundament

- Next.js App Router, TypeScript strict, Tailwind CSS, shadcn/ui
- Design-Tokens und interne Route `/dev/design-system`
- Typisierte Env-Validierung und Feature-Flags
- CI: Typecheck, Lint, Build

Verbindliche Domänenregeln: [`ARCHITECTURE.md`](./ARCHITECTURE.md).

## Entwicklung

```bash
cp .env.example .env.local
npm install
npm run dev
```

Qualität:

```bash
npm run lint
npx next typegen && npx tsc --noEmit
npm run build
```

Die Design-System-Seite ist lokal unter `/dev/design-system` erreichbar. In Produktion nur mit `ENABLE_DESIGN_SYSTEM=true`.

## Stufe 2 — Datenbankschema

Migrationen liegen in `supabase/migrations/`. Mandantendaten sind über `organization_id` gescoped. Wohnwagen haben keine Motorfelder.

Lokal mit Postgres (PostGIS, pgvector, pg_trgm, pgcrypto):

```bash
npm run db:local
npm run test:rls
```

Typen neu erzeugen, sobald ein lokales oder verknüpftes Supabase-Projekt existiert:

```bash
npx supabase gen types typescript --local --schema public > src/types/database.ts
```

Migrationen auf das eigene Supabase-Projekt anwenden (nicht automatisch durch CI):

```bash
npx supabase login
npx supabase link --project-ref <SUPABASE_PROJECT_REF>
npx supabase db push
```

Seed-Daten sind für lokale/Dev-Datenbanken gedacht und gehören nicht ungeprüft auf Produktion.

## Stufe 3 — R2-Medien und Dokumenten-Tresor

- Öffentliche Fahrzeugfotos liegen im R2-Public-Bucket und werden über `NEXT_PUBLIC_R2_PUBLIC_CDN_URL` ausgeliefert.
- Private PDFs (G 607, KYBC, Chat, E-Rechnungen) liegen im R2-Private-Bucket und sind nur über 5-Minuten-URLs nach Session- und RLS-Prüfung erreichbar.
- Upload-Routen: `/api/media/upload`, `/api/documents/upload`, Löschen über `/api/media/[id]`.
- Interne UI: `/dev/media` (gleiche Sichtbarkeit wie das Design-System).

```bash
npm test
```

Die Upload-Oberfläche ist lokal unter `/dev/media` erreichbar. Migration `20261220210001_organization_documents_and_media_rls.sql` nach dem Stufe-2-Schema anwenden.

## Stufe 9 — Stripe, E-Rechnung und Admin

`tariff_plans` bleibt die Tarifquelle. Händler-Abos laufen über `/haendler-dashboard/abrechnung` mit SEPA als Vorzugsoption, Reverse-Charge für AT/CH/NL und Customer Portal. Boosts nutzen Stripe Checkout. Der Webhook `/api/webhooks/stripe` prüft die Signatur und ist über `stripe_webhook_events` idempotent. EN-16931-Dateien entstehen in `src/lib/einvoice/` und liegen im privaten R2-Archiv. `/admin` verlangt eine Plattformrolle und `aal2`.

## Stufe 8 — Händler-Dashboard und DMS-Import

`/haendler-dashboard` ist für Organisationsmitglieder geschützt. Ohne Organisation erscheint das Onboarding mit `kybc_status = pending`. Bestand, CSV/ZIP-Import, Leads, Termine, Marketing, KYBC und Team liegen darunter. Der Parser steht in `src/lib/dms/mobile-csv-parser.ts`, die Testdatei in `fixtures/mobile-demo-import.csv`.

## Stufe 7 — Auth und Mein Caravamo

`/login`, `/registrieren`, `/passwort-vergessen` und `/auth/callback` setzen eine Sitzung nur bei bewusster Anmeldung. `/konto` bündelt Merkliste, Suchaufträge mit Double-Opt-In, Nachrichten, Termine, Garage und Datenschutz. Die Garage belegt Zuladung und Gespannprüfung auf der Fahrzeugseite vor.

## Stufe 6 — Fahrzeugdetail

`/fahrzeug/[slug]` rendert alle zehn Module aus einem Datensatz. Verkaufte Fahrzeuge bleiben mit HTTP 200 erreichbar. `revalidateVehicle(slug)` aktualisiert die Seite gezielt.

## Stufe 5 — Suche und Facetten

`/suche` liest Filter aus der URL, ruft `search_vehicles` ohne Auth-Session auf und trennt Wohnmobil- und Wohnwagen-Karten. Mehrfachfilter sind `noindex, follow`.

## Stufe 4 — Layout, Startseite, Händler und Rechtliches

Öffentliche Seiten lesen über einen cookie-freien Supabase-Client und erzeugen keine Auth-Session. Cookie-Banner, Footer-Pflichtlinks und die Meldestelle unter `/melden` gehören dazu.

```bash
npx next typegen && npx tsc --noEmit
npm run build
```

