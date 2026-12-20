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

Fahrzeugfotos laufen über den öffentlichen R2-Bucket und `NEXT_PUBLIC_R2_PUBLIC_CDN_URL`. Private PDFs liegen im privaten Bucket und sind nur über `/api/documents/[id]/download` mit 5-Minuten-URLs erreichbar.

```bash
npm test
npx next typegen && npx tsc --noEmit
npm run build
```

Die Upload-Oberfläche ist lokal unter `/dev/media` erreichbar. Migration `20261220210001_organization_documents.sql` nach dem Stufe-2-Schema anwenden.
