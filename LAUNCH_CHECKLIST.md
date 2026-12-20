# Launch-Checkliste Caravamo

Stand der Prüfung vor dem öffentlichen Start. Jeder Punkt wird mit Datum und Verantwortlichen abgehakt.

## Vercel Pro

- [ ] Projekt in Region `fra1` betreiben, `vercel.json` enthält `regions: ["fra1"]`.
- [ ] Spend-Management-Alerts für Bandwidth, Function-Aufrufe und Build-Minuten setzen.
- [ ] Production-Env ohne Platzhalter: Supabase, R2, Stripe, Turnstile, `CRON_SECRET`.
- [ ] Cron-Jobs aktiv: `/api/cron/gva-validate`, `/api/cron/search-alerts`, `/api/cron/dms-sync`.
- [ ] Kein periodisches ISR; Revalidation nur on-demand.

## Supabase Pro (EU)

- [ ] Projekt in der EU (`eu-central-1` oder gleichwertig).
- [ ] Entscheidung dokumentieren: tägliche Backups und Point-in-Time-Recovery ja oder nein, inklusive Aufbewahrung.
- [ ] RLS auf allen öffentlichen Tabellen geprüft, Service-Role nur serverseitig.
- [ ] Anonymes Browsen erzeugt keine Auth-Session.

## Cloudflare R2

- [ ] Custom Domain für das öffentliche Medien-CDN.
- [ ] Preisstand und Vertragsänderung zum 01.01.2027 prüfen und in der Kalkulation hinterlegen.
- [ ] Öffentlicher Bucket nur für WebP/AVIF-Derivate, privater Bucket nur über signierte URLs.
- [ ] Keine Vercel Image Optimization.

## AVV und Auftragsverarbeitung

- [ ] AVV mit Vercel.
- [ ] AVV mit Supabase.
- [ ] AVV mit Cloudflare.
- [ ] AVV mit Stripe.
- [ ] AVV mit dem E-Rechnungs-Dienstleister, falls produktiv geschaltet.
- [ ] AVV mit Resend oder dem genutzten Mail-Anbieter.

## Google Merchant Center / Vehicle Ads

- [ ] Feed `/api/feeds/google-vehicle-ads.xml` im Merchant Center hinterlegen.
- [ ] Consistency Triangle stichprobenartig prüfen: VDP-HTML, JSON-LD und Feed zeigen denselben Preis, dieselbe Verfügbarkeit und denselben Titel.
- [ ] Fotos mindestens 800×600 px, `gva_compliant = true`, ohne Wasserzeichen.
- [ ] `store_code` entspricht dem Google-Unternehmensprofil.
- [ ] Verkaufte Fahrzeuge bleiben `out_of_stock` und als „Verkauft“ erreichbar.
- [ ] Täglicher Cron `/api/cron/gva-validate` schreibt Berichte für Händler und Admin.

## Anwaltliche Prüfung

- [ ] AGB.
- [ ] ZAG/PSD2: kein eigenes Treuhand- oder Kautionskonto.
- [ ] DAC7/PStTG: Meldepflicht nur auslösen, wenn verbindlicher Kauf oder Miete aktiv ist.
- [ ] BFSG / WCAG 2.1 AA, Erklärung zur Barrierefreiheit.
- [ ] Pkw-EnVKV: `M1_PKW` getrennt von `M1_SA` und `SE`.
- [ ] DSA Art. 11/12/16 Meldewege.
- [ ] KI-Hinweis und Disclaimer „Keine Rechts- oder Steuerberatung“, falls `ENABLE_AI_PILOT` aktiv ist.
- [ ] Cookie-Banner: Ablehnen und Akzeptieren gleichwertig.

## Stripe live

- [ ] Live-Keys statt Test-Keys, Webhook-Secret für die Live-Umgebung.
- [ ] SEPA, Karte und Kundenportal im Live-Modus einmal durchspielen.
- [ ] E-Rechnungs-Pipeline bleibt von Stripe Invoicing entkoppelt.
- [ ] Dispute-Gebühr und Tarifquelle `tariff_plans` im Live-Konto gegenprüfen.
- [ ] Erst nach erfolgreichem Live-Smoke-Test den öffentlichen Checkout freigeben.
