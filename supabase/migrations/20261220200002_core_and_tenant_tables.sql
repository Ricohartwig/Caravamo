-- Stufe 2: Profile, Garagen, Organisationen, Standorte, Mitglieder
-- Mandanten-Spalte: durchgängig organization_id (ARCHITECTURE.md / .cursorrules).

set search_path = public, extensions, pg_catalog;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  platform_role public.platform_role,
  display_name text,
  license_classes text[] not null default '{}',
  household_adults integer,
  household_kids integer,
  has_pet boolean not null default false,
  target_luggage_kg integer,
  gdpr_consents jsonb not null default '{}'::jsonb,
  newsletter_doi_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_household_adults_nonneg check (household_adults is null or household_adults >= 0),
  constraint profiles_household_kids_nonneg check (household_kids is null or household_kids >= 0),
  constraint profiles_target_luggage_nonneg check (target_luggage_kg is null or target_luggage_kg >= 0)
);

create table if not exists public.user_garages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  tow_capacity_braked_kg integer,
  tow_capacity_unbraked_kg integer,
  max_weight_kg integer,
  curb_weight_kg integer,
  nose_weight_kg integer,
  gross_train_weight_kg integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  org_type text not null default 'dealer',
  vat_id text,
  trade_register text,
  ubo_info jsonb not null default '{}'::jsonb,
  kybc_status text not null default 'pending',
  trust_badge text,
  vies_checked_at timestamptz,
  stripe_customer_id text,
  stripe_connect_account_id text,
  avg_response_minutes integer,
  rating_avg numeric(3, 2),
  rating_count integer not null default 0,
  is_frozen boolean not null default false,
  imprint_text text,
  terms_url text,
  privacy_url text,
  withdrawal_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint organizations_org_type_check check (org_type in ('dealer', 'rental', 'hybrid')),
  constraint organizations_rating_avg_range check (rating_avg is null or (rating_avg >= 0 and rating_avg <= 5)),
  constraint organizations_rating_count_nonneg check (rating_count >= 0)
);

create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null,
  store_code text not null,
  street text,
  postal_code text,
  city text not null,
  state text,
  country text not null default 'DE',
  geo_point geography(Point, 4326),
  sales_hours jsonb not null default '{}'::jsonb,
  workshop_hours jsonb not null default '{}'::jsonb,
  services text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint locations_store_code_unique unique (organization_id, store_code)
);

create table if not exists public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.org_role not null,
  location_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint organization_members_org_user_unique unique (organization_id, user_id)
);

create index if not exists user_garages_user_id_idx on public.user_garages (user_id);
create index if not exists locations_organization_id_idx on public.locations (organization_id);
create index if not exists organization_members_user_id_idx on public.organization_members (user_id);
create index if not exists organization_members_organization_id_idx on public.organization_members (organization_id);
create index if not exists organizations_slug_trgm_idx on public.organizations using gin (slug gin_trgm_ops);
