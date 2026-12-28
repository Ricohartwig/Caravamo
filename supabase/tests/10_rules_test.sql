-- Prüft Rechte, Kontingente, Upgrades und Suche. Bricht beim ersten Fehler ab.
\set ON_ERROR_STOP on
\set QUIET on
create function pg_temp.act_as(u uuid) returns void language sql as $$ select set_config('request.jwt.sub', coalesce(u::text, ''), false) $$;
create function public.t_expect_error(stmt text, expected text) returns void language plpgsql as $$
begin
  begin execute stmt; exception when others then
    if sqlerrm not like '%' || expected || '%' then raise exception 'Falscher Fehler für [%]: % (erwartet %)', stmt, sqlerrm, expected; end if;
    return;
  end;
  raise exception 'Kein Fehler für [%], erwartet %', stmt, expected;
end $$;
create function public.t_assert(ok boolean, label text) returns void language plpgsql as $$
begin if ok is not true then raise exception 'FEHLGESCHLAGEN: %', label; end if; raise notice 'ok  %', label; end $$;
grant execute on all functions in schema public to authenticated, anon;
-- Der Test hat eben alle Funktionen freigegeben, daher die Serverfunktionen wieder sperren.
revoke execute on function public.apply_listing_purchase, public.sync_dealer_subscription, public.expire_listings, public.set_chf_rate, public.dealer_plan, public.set_listing_status, public.listing_problem from authenticated, anon;

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'privat@example.org', '{"role":"private","name":"Pia Privat"}'),
  ('00000000-0000-0000-0000-00000000000b', 'info@example.org', '{"role":"dealer","name":"Dora","company":"Wohnmobile Müller & Söhne"}'),
  ('00000000-0000-0000-0000-00000000000c', 'x@example.org', '{"role":"admin","name":"Eve"}');

select t_assert((select role from profiles where display_name = 'Eve') = 'private', 'Admin-Rolle lässt sich nicht bei der Registrierung setzen');
select t_assert((select slug from dealers) = 'wohnmobile-mueller-soehne', 'Händler-Slug mit Umlauten');

-- Privatnutzer
set role authenticated;
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
insert into listings (owner_id, title, category, make, model, first_registration, gvw_kg, sleeps, length_cm, price, postal_code, city, lat, lng, beds, features, mileage_km)
values (auth.uid(), 'Kastenwagen A', 'kastenwagen', 'Testmarke', 'Fjord 600', '2021-04-01', 3500, 2, 599, 48900, '80331', 'München', 48.135, 11.571, '{querbett}', '{solar,markise}', 42000);
select t_assert((select seller_type = 'private' and lat is not null and price_eur = 48900 and slug like 'testmarke-fjord-600-%' from listings), 'Privatinserat: Verkäuferart, Koordinaten, Slug, Preis');
select t_expect_error('update listings set status = ''active''', 'permission denied');
select t_expect_error('update listings set max_images = 99', 'permission denied');
select t_expect_error('update listings set top_until = now() + interval ''1 year''', 'permission denied');
select t_expect_error('update profiles set role = ''admin''', 'permission denied');
select t_expect_error('insert into listing_media (listing_id, kind, video_id) select id, ''video'', ''x'' from listings', 'permission denied');
select t_expect_error('select apply_listing_purchase(null, null, ''top'', ''x'', 1, ''eur'')', 'permission denied');
select t_expect_error('update listings set vat_deductible = true', 'vat_only_for_dealers');
select t_expect_error('insert into listings (owner_id) values (''00000000-0000-0000-0000-00000000000b'')', 'row-level security');
select t_expect_error('select set_listing_status((select id from listings), auth.uid(), ''active'')', 'permission denied');
reset role;
create function public.t_status(p_title text, p_user uuid, p_status listing_status) returns listing_status language sql as $$ select set_listing_status((select id from listings where title = p_title), p_user, p_status) $$;
select t_expect_error('select t_status(''Kastenwagen A'', ''00000000-0000-0000-0000-00000000000a'', ''active'')', 'image_required');
insert into listing_media (listing_id, kind, object_key, thumb_key, position) select id, 'image', 'a' || g, 'b' || g, g from listings, generate_series(1, 8) g;
select t_expect_error('insert into listing_media (listing_id, kind, object_key, thumb_key) select id, ''image'', ''x'', ''y'' from listings', 'image_limit_reached');
select t_expect_error('insert into listing_media (listing_id, kind, video_id) select id, ''video'', ''v'' from listings', 'video_not_allowed');
select t_expect_error('select t_status(''Kastenwagen A'', ''00000000-0000-0000-0000-00000000000a'', ''active'')', 'payment_required');
select t_assert(apply_listing_purchase((select id from listings), '00000000-0000-0000-0000-00000000000a', 'inserat', 'cs_0', 499, 'eur'), 'Zahlung veröffentlicht das Privatinserat');
select t_assert(not apply_listing_purchase((select id from listings), '00000000-0000-0000-0000-00000000000a', 'inserat', 'cs_0', 499, 'eur'), 'Doppelter Webhook wird ignoriert');
select t_assert((select status = 'active' and expires_at between now() + interval '29 days' and now() + interval '31 days' from listings), 'Laufzeit 30 Tage');
select t_assert(t_status('Kastenwagen A', '00000000-0000-0000-0000-00000000000a', 'paused') = 'paused' and t_status('Kastenwagen A', '00000000-0000-0000-0000-00000000000a', 'active') = 'active', 'Pausieren und Fortsetzen innerhalb der Laufzeit ohne neue Zahlung');
set role authenticated;
select t_expect_error('update listings set price = null', 'active_is_complete');
select t_expect_error('update listings set expires_at = null', 'permission denied');

-- Fremder Nutzer
select pg_temp.act_as('00000000-0000-0000-0000-00000000000c');
update listings set title = 'gehackt';
delete from listings;
select t_assert((select title from listings) = 'Kastenwagen A', 'Fremde können Inserate nicht ändern oder löschen');
select t_assert((select count(*) from profiles) = 1, 'Profile anderer Nutzer sind unsichtbar');

-- Upgrades
reset role;
select t_expect_error('select t_status(''Kastenwagen A'', ''00000000-0000-0000-0000-00000000000c'', ''sold'')', 'not_found');
select t_assert(apply_listing_purchase((select id from listings), '00000000-0000-0000-0000-00000000000a', 'medien', 'cs_1', 990, 'eur'), 'Upgrade gebucht');
insert into listing_media (listing_id, kind, video_id) select id, 'video', 'v' from listings;
insert into listing_media (listing_id, kind, object_key, thumb_key) select id, 'image', 'x', 'y' from listings;
select t_assert((select count(*) from listing_media) = 10, 'Nach Upgrade: mehr Bilder und Video');
update listings set expires_at = now() - interval '1 day';
select t_assert((select count(*) from search_listings()) = 0, 'Abgelaufene Inserate erscheinen sofort nicht mehr in der Suche');
select t_assert(expire_listings() = 1, 'Cron setzt abgelaufene Inserate auf expired');
select t_expect_error('select t_status(''Kastenwagen A'', ''00000000-0000-0000-0000-00000000000a'', ''active'')', 'payment_required');
select apply_listing_purchase((select id from listings), '00000000-0000-0000-0000-00000000000a', 'inserat', 'cs_2', 499, 'eur');
select t_assert((select status = 'active' and expires_at > now() + interval '29 days' from listings), 'Erneute Zahlung bringt abgelaufenes Inserat zurück');

-- Händler
set role authenticated;
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b');
insert into listings (owner_id, title, category, make, model, condition, gvw_kg, sleeps, length_cm, price, currency, postal_code, country, lat, lng, vat_deductible, beds, features, gearbox)
select auth.uid(), 'Bus ' || g, 'teilintegriert', 'Marke', 'M' || g, 'neu', 3500 + g * 10, 4, 700, 80000 + g, 'CHF', '8001', 'CH', 47.37, 8.54, true, '{queensbett,hubbett}', '{solar}', 'automatik' from generate_series(1, 12) g;
select t_assert((select count(*) from listings where seller_type = 'dealer' and dealer_id is not null) = 12, 'Händlerinserate sind dem Händler zugeordnet');
select t_assert((select price_eur from listings where title = 'Bus 1') = round(80001 * 1.07), 'CHF wird für Filter umgerechnet');
reset role;
insert into listing_media (listing_id, kind, object_key, thumb_key) select id, 'image', 'x', 'y' from listings where seller_type = 'dealer';
select t_expect_error('select t_status(''Bus 1'', ''00000000-0000-0000-0000-00000000000b'', ''active'')', 'imprint_required');
set role authenticated;
update dealers set legal_name = 'Müller GmbH', street = 'Weg 1', postal_code = '8001', country = 'CH', city = 'Zürich', phone = '+41 00', email = 'a@example.org' where owner_id = auth.uid();
select t_expect_error('update dealers set verification = ''verified'' where owner_id = auth.uid()', 'permission denied');
reset role;
select t_expect_error('select t_status(''Bus 1'', ''00000000-0000-0000-0000-00000000000b'', ''active'')', 'subscription_required');
select apply_listing_purchase((select id from listings where title = 'Bus 12'), '00000000-0000-0000-0000-00000000000b', 'inserat', 'cs_3', 699, 'eur');
select t_assert((select status from listings where title = 'Bus 12') = 'active', 'Händler können ohne Paket ein Einzelinserat kaufen');
select sync_dealer_subscription((select id from dealers), 'sub_1', 'haendler-paket-10', 'active', now() + interval '30 days', false);
select t_status('Bus ' || g, '00000000-0000-0000-0000-00000000000b', 'active') from generate_series(1, 10) g;
select t_expect_error('select t_status(''Bus 11'', ''00000000-0000-0000-0000-00000000000b'', ''active'')', 'quota_reached');
select sync_dealer_subscription((select id from dealers), 'sub_1', 'haendler-paket-20', 'active', now() + interval '30 days', false);
select t_assert(t_status('Bus 11', '00000000-0000-0000-0000-00000000000b', 'active') = 'active', 'Größeres Paket erhöht das Kontingent');
select t_assert(sync_dealer_subscription((select id from dealers), 'sub_1', 'haendler-paket-10', 'active', now(), false) = 1, 'Kleineres Paket pausiert überzählige Inserate');
select t_assert((select status from listings where title = 'Bus 12') = 'active', 'Einzeln bezahltes Inserat zählt nicht zum Paket');

-- Suche als Besucher
set role anon;
select pg_temp.act_as(null);
select t_assert((select total from search_listings('{}', 'empfohlen', 5) limit 1) = 12, 'Suche zählt alle Treffer');
select t_assert((select count(*) from search_listings('{"categories":["kastenwagen"]}')) = 1, 'Filter Kategorie');
select t_assert((select count(*) from search_listings('{"beds":["queensbett"],"gearbox":"automatik","features":["solar"]}')) = 11, 'Filter Grundriss, Getriebe, Ausstattung');
select t_assert((select count(*) from search_listings('{"gvwMax":3500}')) = 1, 'Filter bis 3,5 t');
select t_assert((select count(*) from search_listings('{"priceMax":50000}')) = 1, 'Filter Preis');
select t_assert((select count(*) from search_listings('{"q":"fjord testmarke"}')) = 1, 'Freitext');
select t_assert((select count(*) from search_listings('{"lat":48.135,"lng":11.571,"radius":50}')) = 1, 'Umkreis 50 km um München');
select t_assert((select round(distance_km) from search_listings('{"lat":48.135,"lng":11.571,"radius":300}', 'entfernung') offset 1 limit 1) between 235 and 250, 'Entfernung München-Zürich plausibel');
select t_assert((select count(*) from listings where status <> 'active') = 0, 'Besucher sehen keine Entwürfe');
select t_assert((select count from listing_makes() where make = 'Marke') = 11, 'Marken mit Anzahl');
select t_expect_error('select * from inquiries', 'permission denied');
select t_expect_error('select * from profiles', 'permission denied');
select t_expect_error('select * from subscriptions', 'permission denied');

-- Kündigung
reset role;
select sync_dealer_subscription((select id from dealers), 'sub_2', 'haendler-paket-20', 'active', now(), false);
select sync_dealer_subscription((select id from dealers), 'sub_1', 'haendler-paket-10', 'canceled', now(), false);
select t_assert((select stripe_subscription_id from subscriptions) = 'sub_2', 'Altes Abo-Ende überschreibt neues Abo nicht');
select sync_dealer_subscription((select id from dealers), 'sub_2', 'haendler-paket-20', 'canceled', now(), false);
select t_assert((select count(*) from listings where dealer_id is not null and status = 'active' and expires_at is null) = 0, 'Kündigung pausiert alle Paketinserate');
select set_chf_rate(1.10);
select t_assert((select price_eur from listings where title = 'Bus 1') = round(80001 * 1.10), 'Neuer Wechselkurs rechnet Preise neu');

-- Sperre
update listings set blocked_at = now() where title = 'Kastenwagen A';
select t_assert((select status from listings where title = 'Kastenwagen A') = 'paused', 'Gesperrtes Inserat geht offline');
select t_expect_error('select t_status(''Kastenwagen A'', ''00000000-0000-0000-0000-00000000000a'', ''active'')', 'blocked');
select apply_listing_purchase((select id from listings where title = 'Kastenwagen A'), '00000000-0000-0000-0000-00000000000a', 'inserat', 'cs_9', 499, 'eur');
select t_assert((select status from listings where title = 'Kastenwagen A') = 'paused', 'Auch eine Zahlung hebt die Sperre nicht auf');
\echo ALLE DATENBANKTESTS BESTANDEN
