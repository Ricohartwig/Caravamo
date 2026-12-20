-- Stufe 2: Indexe, Trigger, Suchvektor, Qualitäts-/Risiko-Scores, Helper

set search_path = public, extensions, pg_catalog;

-- GIN
create index if not exists vehicles_search_tsv_gin_idx on public.vehicles using gin (search_tsv);
create index if not exists vehicles_bed_types_gin_idx on public.vehicles using gin (bed_types);
create index if not exists vehicle_features_gin_idx on public.vehicle_features using gin (vehicle_id, feature_id);
create index if not exists motorhome_specs_gsr2_flags_gin_idx on public.motorhome_specs using gin (gsr2_flags);
create index if not exists features_synonyms_gin_idx on public.features using gin (synonyms);
create index if not exists vehicles_title_trgm_idx on public.vehicles using gin (title gin_trgm_ops);

-- GIST
create index if not exists locations_geo_point_gist_idx on public.locations using gist (geo_point);
create index if not exists vehicles_geo_point_gist_idx on public.vehicles using gist (geo_point);

-- B-Tree Filter
create index if not exists vehicles_category_idx on public.vehicles (category);
create index if not exists vehicles_status_idx on public.vehicles (status);
create index if not exists vehicles_price_cents_idx on public.vehicles (price_cents);
create index if not exists vehicles_gvw_kg_idx on public.vehicles (gvw_kg);
create index if not exists vehicles_length_cm_idx on public.vehicles (length_cm);
create index if not exists vehicles_model_year_idx on public.vehicles (model_year);
create index if not exists vehicles_status_category_price_idx on public.vehicles (status, category, price_cents);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_catalog
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.vehicles_sync_search_tsv()
returns trigger
language plpgsql
set search_path = public, pg_catalog
as $$
begin
  new.search_tsv :=
    setweight(to_tsvector('german', coalesce(new.title, '')), 'A') ||
    setweight(to_tsvector('german', coalesce(new.make, '')), 'A') ||
    setweight(to_tsvector('german', coalesce(new.series, '')), 'B') ||
    setweight(to_tsvector('german', coalesce(new.model, '')), 'B') ||
    setweight(to_tsvector('german', coalesce(new.description, '')), 'C') ||
    setweight(to_tsvector('german', coalesce(new.category::text, '')), 'C');
  return new;
end;
$$;

create or replace function public.vehicles_prepare_price_change()
returns trigger
language plpgsql
set search_path = public, pg_catalog
as $$
begin
  if tg_op = 'UPDATE' and new.price_cents is distinct from old.price_cents then
    new.previous_price_cents := old.price_cents;
    if old.price_cents is not null and old.price_cents > 0 and new.price_cents is not null and new.price_cents < old.price_cents then
      new.discount_percent := round(((old.price_cents - new.price_cents)::numeric / old.price_cents::numeric) * 100, 2);
    elsif new.price_cents is not null and old.price_cents is not null and new.price_cents >= old.price_cents then
      new.discount_percent := 0;
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.vehicles_write_price_history()
returns trigger
language plpgsql
set search_path = public, pg_catalog
as $$
begin
  if new.price_cents is null then
    return new;
  end if;

  if tg_op = 'INSERT' or new.price_cents is distinct from old.price_cents then
    insert into public.price_history (vehicle_id, price_cents, recorded_at)
    values (new.id, new.price_cents, now());
  end if;

  return new;
end;
$$;

create or replace function public.vehicles_refresh_quality_and_risk()
returns trigger
language plpgsql
set search_path = public, pg_catalog
as $$
declare
  score integer := 0;
  risk integer := 0;
begin
  if new.title is not null and length(trim(new.title)) >= 8 then score := score + 10; end if;
  if new.description is not null and length(trim(new.description)) >= 80 then score := score + 15; end if;
  if new.price_cents is not null and new.price_cents > 0 then score := score + 10; end if;
  if new.make is not null and new.model is not null then score := score + 10; end if;
  if new.length_cm is not null and new.width_cm is not null and new.height_cm is not null then score := score + 10; end if;
  if new.gvw_kg is not null and new.mass_in_running_order_kg is not null then score := score + 10; end if;
  if new.sleeps is not null and new.sleeps > 0 then score := score + 5; end if;
  if new.g607_valid_until is not null then score := score + 10; end if;
  if new.location_id is not null or new.geo_point is not null then score := score + 5; end if;
  if new.registration_class is not null then score := score + 5; end if;
  if new.model_year is not null then score := score + 5; end if;
  if new.vat_mode is not null then score := score + 5; end if;

  if new.g607_valid_until is null then
    risk := risk + 15;
  elsif new.g607_valid_until < current_date then
    risk := risk + 25;
  end if;

  if new.price_cents is not null and new.price_cents > 0 and new.price_cents < 150000 then
    risk := risk + 30;
  end if;

  if new.moisture_damage then risk := risk + 15; end if;
  if new.hail_damage then risk := risk + 10; end if;
  if new.gvw_kg is not null and new.mass_in_running_order_kg is not null
     and new.mass_in_running_order_kg > new.gvw_kg then
    risk := risk + 35;
  end if;
  if new.weighed_actual_kg is not null and new.gvw_kg is not null
     and new.weighed_actual_kg > new.gvw_kg then
    risk := risk + 20;
  end if;
  if new.category = 'caravan' and new.registration_class is not null and new.registration_class <> 'SE' then
    risk := risk + 40;
  end if;
  if new.vin is null and new.category <> 'caravan' then
    risk := risk + 10;
  end if;

  new.quality_score := greatest(0, least(100, score));
  new.fraud_risk_score := greatest(0, least(100, risk));
  return new;
end;
$$;

create or replace function public.protect_platform_role()
returns trigger
language plpgsql
set search_path = public, pg_catalog
as $$
begin
  if tg_op = 'UPDATE'
     and new.platform_role is distinct from old.platform_role
     and not public.is_platform_role(array['super_admin']::public.platform_role[]) then
    raise exception 'platform_role darf nur von super_admin geändert werden';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_platform_role on public.profiles;
create trigger profiles_protect_platform_role
before update on public.profiles
for each row execute function public.protect_platform_role();

create or replace function public.audit_logs_forbid_mutation()
returns trigger
language plpgsql
set search_path = public, pg_catalog
as $$
begin
  raise exception 'audit_logs ist append-only: % ist nicht erlaubt', tg_op;
end;
$$;

-- updated_at auf allen Tabellen mit dieser Spalte
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles', 'user_garages', 'organizations', 'locations', 'organization_members',
    'vehicles', 'motorhome_specs', 'caravan_specs', 'features', 'vehicle_media',
    'vehicle_documents', 'makes_models', 'saved_vehicles', 'saved_searches', 'reviews',
    'conversations', 'messages', 'leads', 'appointments', 'dms_feeds', 'tariff_plans',
    'subscriptions', 'invoices', 'e_invoices', 'disputes', 'ad_campaigns',
    'moderation_reports', 'dsa_tickets', 'gdpr_requests', 'cms_pages', 'seo_landing_pages',
    'redirects', 'feature_flags', 'system_status', 'rental_availability', 'rental_bookings',
    'dac7_records'
  ]
  loop
    execute format('drop trigger if exists set_updated_at on public.%I', tbl);
    execute format(
      'create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      tbl
    );
  end loop;
end $$;

drop trigger if exists vehicles_search_tsv_trg on public.vehicles;
create trigger vehicles_search_tsv_trg
before insert or update of title, make, series, model, description, category
on public.vehicles
for each row execute function public.vehicles_sync_search_tsv();

drop trigger if exists vehicles_quality_risk_trg on public.vehicles;
create trigger vehicles_quality_risk_trg
before insert or update
on public.vehicles
for each row execute function public.vehicles_refresh_quality_and_risk();

drop trigger if exists vehicles_price_prepare_trg on public.vehicles;
create trigger vehicles_price_prepare_trg
before insert or update of price_cents
on public.vehicles
for each row execute function public.vehicles_prepare_price_change();

drop trigger if exists vehicles_price_history_trg on public.vehicles;
create trigger vehicles_price_history_trg
after insert or update of price_cents
on public.vehicles
for each row execute function public.vehicles_write_price_history();

drop trigger if exists audit_logs_no_update on public.audit_logs;
create trigger audit_logs_no_update
before update on public.audit_logs
for each row execute function public.audit_logs_forbid_mutation();

drop trigger if exists audit_logs_no_delete on public.audit_logs;
create trigger audit_logs_no_delete
before delete on public.audit_logs
for each row execute function public.audit_logs_forbid_mutation();

create or replace function public.is_org_member(org_id uuid, allowed_roles public.org_role[])
returns boolean
language sql
stable
security definer
set search_path = public, pg_catalog
as $$
  select exists (
    select 1
    from public.organization_members m
    where m.organization_id = is_org_member.org_id
      and m.user_id = (select auth.uid())
      and (
        allowed_roles is null
        or cardinality(allowed_roles) = 0
        or m.role = any (allowed_roles)
      )
  );
$$;

create or replace function public.is_platform_role(allowed_roles public.platform_role[])
returns boolean
language sql
stable
security definer
set search_path = public, pg_catalog
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.platform_role is not null
      and (
        allowed_roles is null
        or cardinality(allowed_roles) = 0
        or p.platform_role = any (allowed_roles)
      )
  );
$$;

revoke all on function public.is_org_member(uuid, public.org_role[]) from public;
revoke all on function public.is_platform_role(public.platform_role[]) from public;
grant execute on function public.is_org_member(uuid, public.org_role[]) to anon, authenticated, service_role;
grant execute on function public.is_platform_role(public.platform_role[]) to anon, authenticated, service_role;
