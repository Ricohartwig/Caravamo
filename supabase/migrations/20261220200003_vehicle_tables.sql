-- Stufe 2: Polymorphe Fahrzeuge, Specs, Features, Medien, Dokumente, Preishistorie
-- Wohnwagen erhalten keine Motorfelder: diese liegen ausschließlich in motorhome_specs.

set search_path = public, extensions, pg_catalog;

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations (id) on delete restrict,
  seller_user_id uuid references public.profiles (id) on delete set null,
  location_id uuid references public.locations (id) on delete set null,
  slug text not null unique,
  category public.vehicle_category not null,
  offer_type public.offer_type not null default 'buy',
  status public.vehicle_status not null default 'draft',
  condition text,
  make text,
  series text,
  model text,
  title text not null,
  description text,
  price_cents integer,
  previous_price_cents integer,
  discount_percent numeric(5, 2),
  monthly_rate_cents integer,
  vat_mode public.vat_mode,
  first_registration date,
  model_year integer,
  owners_count integer,
  is_ex_rental boolean not null default false,
  service_book boolean,
  accident_status text,
  hail_damage boolean not null default false,
  moisture_damage boolean not null default false,
  available_from date,
  length_cm integer,
  width_cm integer,
  height_cm integer,
  interior_height_cm integer,
  gvw_kg integer,
  mass_in_running_order_kg integer,
  weighed_actual_kg integer,
  uprating_possible boolean,
  downrating_3500_possible boolean,
  sleeps integer,
  bed_types text[] not null default '{}',
  min_bed_length_cm integer,
  requires_dinette_conversion boolean not null default false,
  bath_type text,
  wc_type text,
  fridge_type text,
  fridge_volume_l integer,
  g607_valid_until date,
  hu_au_valid_until date,
  damp_test_valid_until date,
  warranty_months integer,
  registration_class public.registration_class,
  vin text,
  search_tsv tsvector,
  geo_point geography(Point, 4326),
  quality_score integer not null default 0,
  fraud_risk_score integer not null default 0,
  dms_external_id text,
  sold_at timestamptz,
  published_at timestamptz,
  embedding vector(1536),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint vehicles_seller_or_org check (organization_id is not null or seller_user_id is not null),
  constraint vehicles_price_cents_nonneg check (price_cents is null or price_cents >= 0),
  constraint vehicles_previous_price_cents_nonneg check (previous_price_cents is null or previous_price_cents >= 0),
  constraint vehicles_quality_score_range check (quality_score >= 0 and quality_score <= 100),
  constraint vehicles_fraud_risk_score_range check (fraud_risk_score >= 0 and fraud_risk_score <= 100),
  constraint vehicles_model_year_range check (model_year is null or (model_year >= 1950 and model_year <= 2100)),
  constraint vehicles_registration_class_matches_category check (
    registration_class is null
    or (category = 'caravan' and registration_class = 'SE')
    or (category <> 'caravan' and registration_class in ('M1_SA', 'M1_PKW'))
  )
);

create table if not exists public.motorhome_specs (
  vehicle_id uuid primary key references public.vehicles (id) on delete cascade,
  body_type text,
  chassis_brand text,
  engine_power_kw integer,
  engine_displacement_ccm integer,
  fuel_type text,
  drivetrain text,
  transmission text,
  timing_drive text,
  mileage_km integer,
  emission_class text,
  env_badge text,
  fuel_tank_l integer,
  belt_seats integer,
  isofix_count integer,
  tow_capacity_braked_kg integer,
  tow_capacity_unbraked_kg integer,
  wltp_consumption numeric(6, 2),
  wltp_co2_g_km integer,
  wltp_co2_class text,
  wltp_power_kwh numeric(6, 2),
  wltp_electric_range_km integer,
  gsr2_flags jsonb not null default '{}'::jsonb,
  garage_door_height_cm integer,
  garage_load_kg integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint motorhome_specs_timing_drive_check check (timing_drive is null or timing_drive in ('chain', 'belt'))
);

create table if not exists public.caravan_specs (
  vehicle_id uuid primary key references public.vehicles (id) on delete cascade,
  caravan_type text,
  axles integer,
  body_length_cm integer,
  total_length_cm integer,
  awning_length_cm integer,
  nose_weight_kg integer,
  tempo_100 boolean not null default false,
  anti_sway boolean not null default false,
  atc_control boolean not null default false,
  mover_type text,
  grp_roof boolean not null default false,
  grp_walls boolean not null default false,
  included_awning boolean not null default false,
  has_round_seating boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.features (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  group_key text not null,
  label_de text not null,
  applies_to text[] not null default '{}',
  synonyms text[] not null default '{}',
  dms_mapping jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint features_group_key_check check (group_key in ('A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'))
);

create table if not exists public.vehicle_features (
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  feature_id uuid not null references public.features (id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (vehicle_id, feature_id)
);

create table if not exists public.vehicle_media (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  r2_key_thumb text,
  r2_key_card text,
  r2_key_full text,
  width_px integer,
  height_px integer,
  category_tag text,
  sort_order integer not null default 0,
  gva_compliant boolean not null default false,
  phash text,
  alt_text text,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vehicle_documents (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  doc_type text not null,
  r2_private_key text not null,
  label text,
  valid_until date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.price_history (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  price_cents integer not null,
  recorded_at timestamptz not null default now(),
  constraint price_history_price_cents_nonneg check (price_cents >= 0)
);

create table if not exists public.makes_models (
  id uuid primary key default gen_random_uuid(),
  category public.vehicle_category not null,
  make text not null,
  series text,
  model text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint makes_models_unique unique (category, make, series, model)
);

create index if not exists vehicles_organization_id_idx on public.vehicles (organization_id);
create index if not exists vehicles_location_id_idx on public.vehicles (location_id);
create index if not exists vehicles_seller_user_id_idx on public.vehicles (seller_user_id);
create index if not exists vehicle_media_vehicle_id_idx on public.vehicle_media (vehicle_id);
create index if not exists vehicle_documents_vehicle_id_idx on public.vehicle_documents (vehicle_id);
create index if not exists price_history_vehicle_id_idx on public.price_history (vehicle_id);
create index if not exists vehicle_features_feature_id_idx on public.vehicle_features (feature_id);

create or replace function public.enforce_vehicle_spec_category()
returns trigger
language plpgsql
set search_path = public, extensions, pg_catalog
as $$
declare
  v_category public.vehicle_category;
begin
  select category into v_category from public.vehicles where id = new.vehicle_id;
  if v_category is null then
    raise exception 'Fahrzeug % existiert nicht', new.vehicle_id;
  end if;

  if tg_table_name = 'caravan_specs' and v_category <> 'caravan' then
    raise exception 'caravan_specs ist nur für category=caravan erlaubt (Fahrzeug %, category=%)', new.vehicle_id, v_category;
  end if;

  if tg_table_name = 'motorhome_specs' and v_category = 'caravan' then
    raise exception 'motorhome_specs ist für Wohnwagen verboten (Fahrzeug %)', new.vehicle_id;
  end if;

  if tg_table_name = 'motorhome_specs' and v_category not in ('motorhome', 'cabin') then
    raise exception 'motorhome_specs ist nur für motorhome/cabin erlaubt (Fahrzeug %, category=%)', new.vehicle_id, v_category;
  end if;

  return new;
end;
$$;

drop trigger if exists caravan_specs_category_guard on public.caravan_specs;
create trigger caravan_specs_category_guard
before insert or update on public.caravan_specs
for each row execute function public.enforce_vehicle_spec_category();

drop trigger if exists motorhome_specs_category_guard on public.motorhome_specs;
create trigger motorhome_specs_category_guard
before insert or update on public.motorhome_specs
for each row execute function public.enforce_vehicle_spec_category();
