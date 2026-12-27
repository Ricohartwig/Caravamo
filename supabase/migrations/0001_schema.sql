-- Caravamo: Kernschema
-- Grundsatz: Clients dürfen nur unkritische Spalten schreiben. Status, Laufzeiten, Kontingente,
-- Verifizierung und Abos ändern ausschließlich Datenbankfunktionen oder der Server (service_role).

create type public.user_role as enum ('private', 'dealer', 'admin');
create type public.seller_type as enum ('private', 'dealer');
create type public.listing_status as enum ('draft', 'active', 'paused', 'expired', 'sold');
create type public.vehicle_category as enum ('kastenwagen', 'campingbus', 'teilintegriert', 'vollintegriert', 'alkoven', 'wohnwagen');
create type public.bed_type as enum ('einzelbetten', 'querbett', 'queensbett', 'hubbett', 'etagenbett');
create type public.gearbox_type as enum ('schaltung', 'automatik');
create type public.fuel_type as enum ('diesel', 'benzin', 'elektro', 'hybrid');
create type public.vehicle_condition as enum ('neu', 'gebraucht');
create type public.country_code as enum ('DE', 'AT', 'CH');
create type public.currency_code as enum ('EUR', 'CHF');
create type public.verification_status as enum ('unverified', 'pending', 'verified');
create type public.inquiry_status as enum ('new', 'read', 'answered', 'archived');

-- ---------------------------------------------------------------- Stammdaten

create table public.postal_codes (
  country public.country_code not null,
  postal_code text not null,
  place text not null,
  lat double precision not null,
  lng double precision not null,
  primary key (country, postal_code)
);

create table public.exchange_rates (
  currency public.currency_code primary key,
  eur_per_unit numeric(12, 6) not null check (eur_per_unit > 0),
  updated_at timestamptz not null default now()
);
insert into public.exchange_rates (currency, eur_per_unit) values ('EUR', 1), ('CHF', 1.07);

-- Technische Limits je Händler-Paket. Preise und Texte liegen in src/config/plans.ts.
create table public.plans (
  id text primary key,
  max_active_listings integer,           -- null = unbegrenzt
  max_images integer not null,
  allows_video boolean not null,
  full_showroom boolean not null
);
insert into public.plans values
  ('starter', 10, 15, false, false),
  ('pro', 50, 30, true, true),
  ('enterprise', null, 40, true, true);

-- ---------------------------------------------------------------- Konten

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'private',
  display_name text not null default '' check (char_length(display_name) <= 80),
  phone text check (char_length(phone) <= 40),
  stripe_customer_id text unique,
  created_at timestamptz not null default now()
);

create table public.dealers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles (id) on delete cascade,
  slug text not null unique,
  name text not null check (char_length(name) between 2 and 100),
  logo_url text,
  cover_url text,
  description text not null default '' check (char_length(description) <= 4000),
  street text not null default '',
  postal_code text not null default '',
  city text not null default '',
  country public.country_code not null default 'DE',
  lat double precision,
  lng double precision,
  phone text not null default '',
  whatsapp text not null default '',
  email text not null default '',
  website text not null default '',
  opening_hours jsonb not null default '[]'::jsonb,
  -- Anbieterkennzeichnung (Impressum)
  legal_name text not null default '',
  legal_representative text not null default '',
  register_entry text not null default '',
  vat_id text not null default '',
  supervisory_authority text not null default '',
  verification public.verification_status not null default 'unverified',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subscriptions (
  dealer_id uuid primary key references public.dealers (id) on delete cascade,
  stripe_subscription_id text not null unique,
  plan_id text not null references public.plans (id),
  status text not null,
  billing_interval text not null default 'month' check (billing_interval in ('month', 'year')),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- Inserate

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  dealer_id uuid references public.dealers (id) on delete cascade,
  seller_type public.seller_type not null default 'private',
  status public.listing_status not null default 'draft',

  title text not null default '' check (char_length(title) <= 90),
  category public.vehicle_category,
  condition public.vehicle_condition not null default 'gebraucht',
  make text not null default '' check (char_length(make) <= 60),
  model text not null default '' check (char_length(model) <= 80),
  base_vehicle text not null default '' check (char_length(base_vehicle) <= 80),
  first_registration date,
  mileage_km integer check (mileage_km between 0 and 2000000),
  power_kw integer check (power_kw between 1 and 1000),
  gearbox public.gearbox_type,
  fuel public.fuel_type,
  emission_class text not null default '' check (char_length(emission_class) <= 30),
  previous_owners smallint check (previous_owners between 0 and 30),

  gvw_kg integer check (gvw_kg between 300 and 20000),        -- zulässiges Gesamtgewicht
  mass_kg integer check (mass_kg between 200 and 20000),      -- Masse in fahrbereitem Zustand
  sleeps smallint check (sleeps between 1 and 12),
  seats smallint check (seats between 0 and 12),
  length_cm integer check (length_cm between 200 and 1500),
  width_cm integer check (width_cm between 120 and 300),
  height_cm integer check (height_cm between 120 and 420),
  beds public.bed_type[] not null default '{}',
  features text[] not null default '{}' check (features <@ array[
    'solar','lifepo4','wechselrichter','markise','ahk','standheizung','klima','fahrradtraeger',
    'dusche','toilette','winterfest','rueckfahrkamera','heckgarage','hubstuetzen','sat','mover']),
  hu_until date,                                               -- TÜV / Pickerl / MFK
  gas_until date,
  description text not null default '' check (char_length(description) <= 6000),

  price integer check (price between 1 and 5000000),           -- ganze Währungseinheiten
  currency public.currency_code not null default 'EUR',
  price_eur integer,                                           -- für Filter und Sortierung über Währungen hinweg
  negotiable boolean not null default false,
  vat_deductible boolean not null default false,

  postal_code text not null default '',
  city text not null default '',
  country public.country_code not null default 'DE',
  lat double precision,
  lng double precision,

  max_images integer not null default 8,                       -- gilt für Privatinserate
  allows_video boolean not null default false,                 -- gilt für Privatinserate
  top_until timestamptz,
  published_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint vat_only_for_dealers check (not vat_deductible or seller_type = 'dealer'),
  -- Aktive Inserate sind immer vollständig, auch nach späteren Änderungen.
  constraint active_is_complete check (
    status <> 'active' or (
      category is not null and make <> '' and model <> '' and title <> '' and price is not null
      and gvw_kg is not null and sleeps is not null and length_cm is not null and lat is not null
      and (condition = 'neu' or first_registration is not null)
    )
  )
);

create index listings_active_idx on public.listings (published_at desc) where status = 'active';
create index listings_category_idx on public.listings (category, price_eur) where status = 'active';
create index listings_geo_idx on public.listings (lat, lng) where status = 'active';
create index listings_dealer_idx on public.listings (dealer_id, status);
create index listings_owner_idx on public.listings (owner_id);
create index listings_features_idx on public.listings using gin (features);
create index listings_beds_idx on public.listings using gin (beds);

create table public.listing_media (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  kind text not null check (kind in ('image', 'video')),
  object_key text,          -- R2-Schlüssel des großen Bildes
  thumb_key text,           -- R2-Schlüssel der kleinen Variante
  video_id text,            -- Bunny Stream
  position integer not null default 0,
  created_at timestamptz not null default now(),
  constraint media_has_source check ((kind = 'image' and object_key is not null and thumb_key is not null) or (kind = 'video' and video_id is not null))
);
create index listing_media_idx on public.listing_media (listing_id, position);

create table public.listing_purchases (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references public.listings (id) on delete set null,
  user_id uuid references public.profiles (id) on delete set null,
  upgrade text not null check (upgrade in ('top', 'medien', 'verlaengerung')),
  stripe_session_id text not null unique,
  amount_total integer,
  currency text,
  created_at timestamptz not null default now()
);

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  listing_id uuid references public.listings (id) on delete set null,
  dealer_id uuid references public.dealers (id) on delete cascade,
  sender_name text not null check (char_length(sender_name) between 2 and 80),
  sender_email text not null check (char_length(sender_email) <= 200),
  sender_phone text not null default '' check (char_length(sender_phone) <= 40),
  message text not null check (char_length(message) between 10 and 3000),
  status public.inquiry_status not null default 'new',
  sender_hash text,         -- gesalzener Hash gegen Missbrauch, keine IP-Adresse
  created_at timestamptz not null default now()
);
create index inquiries_recipient_idx on public.inquiries (recipient_id, created_at desc);
create index inquiries_hash_idx on public.inquiries (sender_hash, created_at desc);

create table public.favorites (
  user_id uuid not null references public.profiles (id) on delete cascade,
  listing_id uuid not null references public.listings (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

-- Meldungen rechtswidriger Inhalte (Art. 16 DSA)
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references public.listings (id) on delete set null,
  reason text not null,
  message text not null check (char_length(message) <= 3000),
  reporter_email text,
  sender_hash text,
  created_at timestamptz not null default now()
);

create table public.stripe_events (
  id text primary key,
  type text not null,
  processed_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- Hilfsfunktionen

create function public.slugify(value text) returns text
language sql immutable set search_path = '' as $$
  select trim(both '-' from regexp_replace(
    translate(replace(replace(replace(replace(lower(value), 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss'),
      'àáâãåçèéêëìíîïñòóôõùúûýÿ', 'aaaaaceeeeiiiinoooouuuyy'),
    '[^a-z0-9]+', '-', 'g'))
$$;

create function public.distance_km(lat1 double precision, lng1 double precision, lat2 double precision, lng2 double precision)
returns double precision language sql immutable parallel safe set search_path = '' as $$
  select 2 * 6371 * asin(least(1, sqrt(
    power(sin(radians(lat2 - lat1) / 2), 2) +
    cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2))))
$$;

-- Aktives Paket eines Händlers. past_due bleibt nutzbar, solange Stripe die Zahlung erneut versucht.
create function public.dealer_plan(p_dealer uuid) returns public.plans
language sql stable security definer set search_path = '' as $$
  select p.* from public.subscriptions s join public.plans p on p.id = s.plan_id
  where s.dealer_id = p_dealer and s.status in ('active', 'trialing', 'past_due')
$$;

create function public.listing_media_limits(p_listing uuid, out max_images integer, out allows_video boolean)
language plpgsql stable security definer set search_path = '' as $$
declare l public.listings; p public.plans;
begin
  select * into l from public.listings where id = p_listing;
  if l.dealer_id is null then
    max_images := l.max_images; allows_video := l.allows_video;
  else
    p := public.dealer_plan(l.dealer_id);
    -- Ohne Abo können Händler Entwürfe mit dem Starter-Limit vorbereiten.
    max_images := coalesce(p.max_images, 15); allows_video := coalesce(p.allows_video, false);
  end if;
end $$;

-- ---------------------------------------------------------------- Trigger

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_role public.user_role := case when new.raw_user_meta_data ->> 'role' = 'dealer' then 'dealer' else 'private' end;
  v_name text := left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1)), 80);
  v_company text := left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'company'), ''), v_name), 100);
  v_slug text;
begin
  insert into public.profiles (id, role, display_name) values (new.id, v_role, v_name);
  if v_role = 'dealer' then
    if char_length(v_company) < 2 then v_company := 'Händler'; end if;
    v_slug := coalesce(nullif(public.slugify(v_company), ''), 'haendler');
    if exists (select 1 from public.dealers where slug = v_slug) then
      v_slug := v_slug || '-' || left(replace(new.id::text, '-', ''), 6);
    end if;
    insert into public.dealers (owner_id, slug, name, email) values (new.id, v_slug, v_company, new.email);
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.listings_before_write() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_role public.user_role; v_place public.postal_codes;
begin
  if tg_op = 'INSERT' then
    -- Verkäuferart folgt immer dem Konto, nie den übermittelten Daten.
    select role into v_role from public.profiles where id = new.owner_id;
    if v_role = 'dealer' then
      new.seller_type := 'dealer';
      select id into new.dealer_id from public.dealers where owner_id = new.owner_id;
    else
      new.seller_type := 'private';
      new.dealer_id := null;
    end if;
  end if;
  if new.slug is null and new.make <> '' and new.model <> '' then
    new.slug := public.slugify(new.make || ' ' || new.model) || '-' || left(replace(new.id::text, '-', ''), 8);
  end if;
  if tg_op = 'INSERT' or new.postal_code is distinct from old.postal_code or new.country is distinct from old.country then
    select * into v_place from public.postal_codes where country = new.country and postal_code = new.postal_code;
    new.lat := v_place.lat; new.lng := v_place.lng;
    if new.city = '' then new.city := coalesce(v_place.place, ''); end if;
  end if;
  if new.price is null then new.price_eur := null;
  else
    select round(new.price * eur_per_unit) into new.price_eur from public.exchange_rates where currency = new.currency;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger listings_before_write before insert or update on public.listings
  for each row execute function public.listings_before_write();

create function public.dealers_before_write() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_place public.postal_codes;
begin
  if tg_op = 'INSERT' or new.postal_code is distinct from old.postal_code or new.country is distinct from old.country then
    select * into v_place from public.postal_codes where country = new.country and postal_code = new.postal_code;
    new.lat := v_place.lat; new.lng := v_place.lng;
  end if;
  -- Geänderte Firmendaten müssen neu geprüft werden.
  if tg_op = 'UPDATE' and old.verification = 'verified' and new.verification = 'verified'
     and (new.legal_name, new.vat_id, new.register_entry) is distinct from (old.legal_name, old.vat_id, old.register_entry) then
    new.verification := 'pending';
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger dealers_before_write before insert or update on public.dealers
  for each row execute function public.dealers_before_write();

create function public.listing_media_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_limits record; v_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended('media:' || new.listing_id::text, 0));
  select * into v_limits from public.listing_media_limits(new.listing_id);
  select count(*) into v_count from public.listing_media where listing_id = new.listing_id and kind = new.kind;
  if new.kind = 'image' and v_count >= v_limits.max_images then
    raise exception 'image_limit_reached' using errcode = 'P0001';
  end if;
  if new.kind = 'video' and (not v_limits.allows_video or v_count >= 1) then
    raise exception 'video_not_allowed' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger listing_media_guard before insert on public.listing_media
  for each row execute function public.listing_media_guard();

-- ---------------------------------------------------------------- Inserat veröffentlichen, pausieren, verkaufen

create function public.set_listing_status(p_listing uuid, p_status public.listing_status) returns public.listing_status
language plpgsql security definer set search_path = '' as $$
declare l public.listings; d public.dealers; p public.plans; v_active integer;
begin
  select * into l from public.listings where id = p_listing and owner_id = auth.uid() for update;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;

  if p_status in ('paused', 'sold') then
    if p_status = 'paused' and l.status <> 'active' then raise exception 'not_active' using errcode = 'P0001'; end if;
    update public.listings set status = p_status where id = p_listing;
    return p_status;
  elsif p_status <> 'active' then
    raise exception 'invalid_status' using errcode = 'P0001';
  end if;

  if l.status = 'active' then return 'active'; end if;
  if l.category is null or l.make = '' or l.model = '' or l.title = '' or l.price is null or l.gvw_kg is null
     or l.sleeps is null or l.length_cm is null or (l.condition = 'gebraucht' and l.first_registration is null) then
    raise exception 'incomplete' using errcode = 'P0001';
  end if;
  if l.lat is null then raise exception 'unknown_postal_code' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.listing_media where listing_id = p_listing and kind = 'image') then
    raise exception 'image_required' using errcode = 'P0001';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('publish:' || l.owner_id::text, 0));

  if l.dealer_id is not null then
    select * into d from public.dealers where id = l.dealer_id;
    if d.legal_name = '' or d.street = '' or d.postal_code = '' or d.city = '' or d.email = '' or d.phone = '' then
      raise exception 'imprint_required' using errcode = 'P0001';
    end if;
    p := public.dealer_plan(l.dealer_id);
    if p.id is null then raise exception 'subscription_required' using errcode = 'P0001'; end if;
    select count(*) into v_active from public.listings where dealer_id = l.dealer_id and status = 'active';
    if p.max_active_listings is not null and v_active >= p.max_active_listings then
      raise exception 'quota_reached' using errcode = 'P0001';
    end if;
    update public.listings set status = 'active', published_at = coalesce(published_at, now()), expires_at = null where id = p_listing;
  else
    -- Abgelaufene Privatinserate gehen nur über die bezahlte Verlängerung wieder online.
    if l.expires_at is not null and l.expires_at <= now() then raise exception 'extension_required' using errcode = 'P0001'; end if;
    select count(*) into v_active from public.listings where owner_id = l.owner_id and status = 'active';
    if v_active >= 3 then raise exception 'private_quota_reached' using errcode = 'P0001'; end if;
    update public.listings set status = 'active', published_at = coalesce(published_at, now()),
      expires_at = coalesce(expires_at, now() + interval '30 days') where id = p_listing;
  end if;
  return 'active';
end $$;

-- ---------------------------------------------------------------- Nur für den Server (Stripe-Webhook, Cron)

create function public.apply_listing_upgrade(p_listing uuid, p_user uuid, p_upgrade text, p_session text, p_amount integer, p_currency text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  -- Doppelt zugestellte Webhooks ändern nichts.
  insert into public.listing_purchases (listing_id, user_id, upgrade, stripe_session_id, amount_total, currency)
  values (p_listing, p_user, p_upgrade, p_session, p_amount, p_currency) on conflict (stripe_session_id) do nothing;
  if not found then return false; end if;
  if p_upgrade = 'top' then
    update public.listings set top_until = greatest(coalesce(top_until, now()), now()) + interval '14 days' where id = p_listing;
  elsif p_upgrade = 'medien' then
    update public.listings set max_images = 25, allows_video = true where id = p_listing;
  elsif p_upgrade = 'verlaengerung' then
    update public.listings set
      expires_at = greatest(coalesce(expires_at, now()), now()) + interval '30 days',
      status = case when status = 'expired' then 'active'::public.listing_status else status end
    where id = p_listing;
  end if;
  return true;
end $$;

create function public.sync_dealer_subscription(p_dealer uuid, p_subscription text, p_plan text, p_status text, p_interval text, p_period_end timestamptz, p_cancel boolean)
returns integer language plpgsql security definer set search_path = '' as $$
declare p public.plans; v_limit integer; v_paused integer := 0;
begin
  -- Ein verspätetes Ende eines alten Abos darf ein neues, laufendes Abo nicht überschreiben.
  if p_status not in ('active', 'trialing', 'past_due') and exists (
    select 1 from public.subscriptions where dealer_id = p_dealer and stripe_subscription_id <> p_subscription
      and status in ('active', 'trialing', 'past_due')) then
    return 0;
  end if;
  insert into public.subscriptions values (p_dealer, p_subscription, p_plan, p_status, p_interval, p_period_end, p_cancel, now())
  on conflict (dealer_id) do update set stripe_subscription_id = excluded.stripe_subscription_id, plan_id = excluded.plan_id,
    status = excluded.status, billing_interval = excluded.billing_interval, current_period_end = excluded.current_period_end,
    cancel_at_period_end = excluded.cancel_at_period_end, updated_at = now();

  p := public.dealer_plan(p_dealer);
  v_limit := case when p.id is null then 0 else p.max_active_listings end;
  if v_limit is not null then
    -- Bei Downgrade oder Kündigung bleiben die ältesten Inserate online, der Rest wird pausiert (nicht gelöscht).
    update public.listings set status = 'paused' where id in (
      select id from public.listings where dealer_id = p_dealer and status = 'active' order by published_at, id offset v_limit);
    get diagnostics v_paused = row_count;
  end if;
  return v_paused;
end $$;

create function public.expire_listings() returns integer
language plpgsql security definer set search_path = '' as $$
declare v integer;
begin
  update public.listings set status = 'expired' where status = 'active' and expires_at is not null and expires_at <= now();
  get diagnostics v = row_count;
  return v;
end $$;

create function public.set_chf_rate(p_eur_per_chf numeric) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.exchange_rates set eur_per_unit = p_eur_per_chf, updated_at = now() where currency = 'CHF';
  update public.listings set price_eur = null where currency = 'CHF' and price is not null; -- Trigger rechnet neu
end $$;

-- ---------------------------------------------------------------- Suche

create function public.search_listings(f jsonb default '{}'::jsonb, p_sort text default 'empfohlen', p_limit integer default 24, p_offset integer default 0)
returns table (id uuid, distance_km double precision, total bigint)
language sql stable set search_path = '' as $$
  with hits as (
    select l.*,
      case when f ? 'lat' then public.distance_km((f ->> 'lat')::float8, (f ->> 'lng')::float8, l.lat, l.lng) end as dist
    from public.listings l
    where l.status = 'active' and (l.expires_at is null or l.expires_at > now())
      and (not f ? 'categories' or l.category::text in (select jsonb_array_elements_text(f -> 'categories')))
      and (not f ? 'beds' or l.beds::text[] && array(select jsonb_array_elements_text(f -> 'beds')))
      and (not f ? 'features' or l.features @> array(select jsonb_array_elements_text(f -> 'features')))
      and (not f ? 'make' or lower(l.make) = lower(f ->> 'make'))
      and (not f ? 'q' or not exists (
        select 1 from regexp_split_to_table(lower(f ->> 'q'), '\s+') w
        where w <> '' and position(w in lower(l.make || ' ' || l.model || ' ' || l.title || ' ' || l.base_vehicle)) = 0))
      and (not f ? 'priceMin' or l.price_eur >= (f ->> 'priceMin')::int)
      and (not f ? 'priceMax' or l.price_eur <= (f ->> 'priceMax')::int)
      and (not f ? 'gvwMax' or l.gvw_kg <= (f ->> 'gvwMax')::int)
      and (not f ? 'sleepsMin' or l.sleeps >= (f ->> 'sleepsMin')::int)
      and (not f ? 'seatsMin' or l.seats >= (f ->> 'seatsMin')::int)
      and (not f ? 'lengthMax' or l.length_cm <= (f ->> 'lengthMax')::int)
      and (not f ? 'heightMax' or l.height_cm <= (f ->> 'heightMax')::int)
      and (not f ? 'widthMax' or l.width_cm <= (f ->> 'widthMax')::int)
      and (not f ? 'yearMin' or l.condition = 'neu' or extract(year from l.first_registration) >= (f ->> 'yearMin')::int)
      and (not f ? 'kmMax' or l.mileage_km is null or l.mileage_km <= (f ->> 'kmMax')::int)
      and (not f ? 'powerMin' or l.power_kw >= (f ->> 'powerMin')::int)
      and (not f ? 'gearbox' or l.gearbox::text = f ->> 'gearbox')
      and (not f ? 'condition' or l.condition::text = f ->> 'condition')
      and (not f ? 'seller' or l.seller_type::text = f ->> 'seller')
      and (not f ? 'country' or l.country::text = f ->> 'country')
      and (not f ? 'dealerId' or l.dealer_id = (f ->> 'dealerId')::uuid)
      and (not f ? 'vat' or l.vat_deductible)
      and (not f ? 'hu' or l.hu_until > current_date)
      and (not f ? 'gas' or l.gas_until > current_date)
  )
  select h.id, h.dist, count(*) over ()
  from hits h
  where not f ? 'radius' or h.dist <= (f ->> 'radius')::float8
  order by
    case when p_sort = 'empfohlen' then (h.top_until is not null and h.top_until > now()) end desc nulls last,
    case when p_sort = 'preis' then h.price_eur end asc nulls last,
    case when p_sort = 'preis-ab' then h.price_eur end desc nulls last,
    case when p_sort = 'km' then h.mileage_km end asc nulls last,
    case when p_sort = 'jahr' then coalesce(h.first_registration, current_date) end desc nulls last,
    case when p_sort = 'entfernung' then h.dist end asc nulls last,
    h.published_at desc, h.id
  limit least(greatest(p_limit, 1), 60) offset greatest(p_offset, 0)
$$;

-- ---------------------------------------------------------------- Rechte und Row Level Security

alter table public.postal_codes enable row level security;
alter table public.exchange_rates enable row level security;
alter table public.plans enable row level security;
alter table public.profiles enable row level security;
alter table public.dealers enable row level security;
alter table public.subscriptions enable row level security;
alter table public.listings enable row level security;
alter table public.listing_media enable row level security;
alter table public.listing_purchases enable row level security;
alter table public.inquiries enable row level security;
alter table public.favorites enable row level security;
alter table public.reports enable row level security;
alter table public.stripe_events enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant execute on all functions in schema public to service_role;

grant select on public.postal_codes, public.exchange_rates, public.plans, public.dealers, public.listings, public.listing_media to anon, authenticated;
grant select on public.profiles, public.subscriptions, public.listing_purchases to authenticated;
-- sender_hash bleibt auch für Empfänger unsichtbar
grant select (id, recipient_id, listing_id, dealer_id, sender_name, sender_email, sender_phone, message, status, created_at) on public.inquiries to authenticated;
grant select, insert, delete on public.favorites to authenticated;
grant update (display_name, phone) on public.profiles to authenticated;
grant update (name, description, street, postal_code, city, country, phone, whatsapp, email, website, opening_hours,
  legal_name, legal_representative, register_entry, vat_id, supervisory_authority) on public.dealers to authenticated;
grant insert (owner_id, title, category, condition, make, model, base_vehicle, first_registration, mileage_km, power_kw, gearbox, fuel,
  emission_class, previous_owners, gvw_kg, mass_kg, sleeps, seats, length_cm, width_cm, height_cm, beds, features, hu_until, gas_until,
  description, price, currency, negotiable, vat_deductible, postal_code, city, country) on public.listings to authenticated;
grant update (title, category, condition, make, model, base_vehicle, first_registration, mileage_km, power_kw, gearbox, fuel,
  emission_class, previous_owners, gvw_kg, mass_kg, sleeps, seats, length_cm, width_cm, height_cm, beds, features, hu_until, gas_until,
  description, price, currency, negotiable, vat_deductible, postal_code, city, country) on public.listings to authenticated;
grant delete on public.listings to authenticated;
grant update (status) on public.inquiries to authenticated;
grant execute on function public.search_listings(jsonb, text, integer, integer), public.distance_km(double precision, double precision, double precision, double precision) to anon, authenticated;
grant execute on function public.set_listing_status(uuid, public.listing_status), public.listing_media_limits(uuid) to authenticated;

create policy "Stammdaten lesen" on public.postal_codes for select using (true);
create policy "Kurse lesen" on public.exchange_rates for select using (true);
create policy "Pakete lesen" on public.plans for select using (true);

create policy "Eigenes Profil lesen" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "Eigenes Profil ändern" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Händler lesen" on public.dealers for select using (true);
create policy "Eigenen Händler ändern" on public.dealers for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create policy "Eigenes Abo lesen" on public.subscriptions for select to authenticated
  using (exists (select 1 from public.dealers d where d.id = dealer_id and d.owner_id = (select auth.uid())));

create policy "Aktive oder eigene Inserate lesen" on public.listings for select using (status = 'active' or owner_id = (select auth.uid()));
create policy "Eigene Inserate anlegen" on public.listings for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "Eigene Inserate ändern" on public.listings for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "Eigene Inserate löschen" on public.listings for delete to authenticated using (owner_id = (select auth.uid()));

create policy "Medien sichtbarer Inserate lesen" on public.listing_media for select
  using (exists (select 1 from public.listings l where l.id = listing_id and (l.status = 'active' or l.owner_id = (select auth.uid()))));

create policy "Eigene Käufe lesen" on public.listing_purchases for select to authenticated using (user_id = (select auth.uid()));

create policy "Eigene Anfragen lesen" on public.inquiries for select to authenticated using (recipient_id = (select auth.uid()));
create policy "Eigene Anfragen bearbeiten" on public.inquiries for update to authenticated using (recipient_id = (select auth.uid())) with check (recipient_id = (select auth.uid()));

create policy "Eigene Merkliste lesen" on public.favorites for select to authenticated using (user_id = (select auth.uid()));
create policy "Eigene Merkliste füllen" on public.favorites for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Eigene Merkliste leeren" on public.favorites for delete to authenticated using (user_id = (select auth.uid()));
