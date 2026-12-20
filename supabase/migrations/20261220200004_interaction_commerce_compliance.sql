-- Stufe 2: Interaktion, DMS, Abrechnung, Compliance, CMS, Phase-3-Struktur

set search_path = public, extensions, pg_catalog;

create table if not exists public.saved_vehicles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  folder text,
  note text,
  stars integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint saved_vehicles_user_vehicle_unique unique (user_id, vehicle_id),
  constraint saved_vehicles_stars_range check (stars is null or (stars >= 0 and stars <= 5))
);

create table if not exists public.saved_searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text,
  filters jsonb not null default '{}'::jsonb,
  route_geojson jsonb,
  frequency text,
  channels text[] not null default '{}',
  last_notified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid references public.vehicles (id) on delete set null,
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  assigned_to uuid references public.profiles (id) on delete set null,
  stage public.lead_stage not null default 'new',
  channel text,
  first_reply_at timestamptz,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  lead_id uuid not null unique references public.leads (id) on delete restrict,
  rating integer not null,
  comment text,
  dealer_reply text,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reviews_rating_range check (rating >= 1 and rating <= 5)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  vehicle_id uuid references public.vehicles (id) on delete set null,
  lead_id uuid references public.leads (id) on delete set null,
  buyer_user_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_user_id uuid references public.profiles (id) on delete set null,
  body text,
  r2_attachment_key text,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  lead_id uuid references public.leads (id) on delete set null,
  vehicle_id uuid references public.vehicles (id) on delete set null,
  location_id uuid references public.locations (id) on delete set null,
  user_id uuid references public.profiles (id) on delete set null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  status text not null default 'requested',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.dms_feeds (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  provider text not null,
  endpoint_url text,
  is_active boolean not null default true,
  last_sync_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dms_feeds_provider_check check (provider in ('mobile_de', 'syscara', 'caracamp', 'custom'))
);

create table if not exists public.dms_import_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  feed_id uuid not null references public.dms_feeds (id) on delete cascade,
  status text not null,
  imported_count integer not null default 0,
  error_count integer not null default 0,
  details jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.tariff_plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  stripe_product_id text,
  stripe_price_id text,
  monthly_price_cents integer,
  listing_quota integer,
  is_active boolean not null default true,
  features jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  tariff_plan_id uuid not null references public.tariff_plans (id) on delete restrict,
  stripe_subscription_id text,
  status text not null default 'inactive',
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.stripe_webhook_events (
  event_id text primary key,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  subscription_id uuid references public.subscriptions (id) on delete set null,
  stripe_invoice_id text,
  amount_cents integer not null,
  currency text not null default 'EUR',
  status text not null default 'draft',
  issued_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.e_invoices (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  invoice_id uuid not null references public.invoices (id) on delete cascade,
  status public.einvoice_status not null default 'created',
  format text not null,
  xml_r2_private_key text,
  pdf_r2_private_key text,
  validator_status text,
  gobd_locked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint e_invoices_format_check check (format in ('xrechnung', 'zugferd_2_0_1', 'zugferd_en16931'))
);

create table if not exists public.disputes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations (id) on delete set null,
  invoice_id uuid references public.invoices (id) on delete set null,
  stripe_dispute_id text,
  status text not null default 'open',
  reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ad_campaigns (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations (id) on delete cascade,
  name text not null,
  status text not null default 'draft',
  targeting_params jsonb not null default '{}'::jsonb,
  impressions integer not null default 0,
  clicks integer not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.moderation_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_user_id uuid references public.profiles (id) on delete set null,
  organization_id uuid references public.organizations (id) on delete set null,
  vehicle_id uuid references public.vehicles (id) on delete set null,
  reason text not null,
  details text,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.dsa_tickets (
  id uuid primary key default gen_random_uuid(),
  reporter_user_id uuid references public.profiles (id) on delete set null,
  organization_id uuid references public.organizations (id) on delete set null,
  vehicle_id uuid references public.vehicles (id) on delete set null,
  article text not null,
  is_trusted_flagger boolean not null default false,
  deadline_at timestamptz,
  human_reviewer_id uuid references public.profiles (id) on delete set null,
  decision_reason text,
  status text not null default 'open',
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dsa_tickets_article_check check (article in ('16', '20', '21', '22'))
);

create table if not exists public.gdpr_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  request_type text not null,
  status text not null default 'open',
  payload jsonb not null default '{}'::jsonb,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint gdpr_requests_type_check check (request_type in ('access', 'erasure', 'portability', 'restriction'))
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid,
  organization_id uuid,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.cms_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  body text,
  status text not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.seo_landing_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  body text,
  filters jsonb not null default '{}'::jsonb,
  status text not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.redirects (
  id uuid primary key default gen_random_uuid(),
  from_path text not null unique,
  to_path text not null,
  status_code integer not null default 301,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint redirects_status_code_check check (status_code in (301, 302, 307, 308))
);

create table if not exists public.feature_flags (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  enabled boolean not null default false,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.email_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations (id) on delete set null,
  user_id uuid references public.profiles (id) on delete set null,
  template_key text not null,
  recipient text not null,
  status text not null default 'queued',
  provider_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.system_status (
  id uuid primary key default gen_random_uuid(),
  component text not null unique,
  status text not null default 'ok',
  details jsonb not null default '{}'::jsonb,
  checked_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Phase 3: nur Struktur. Miete und C2C bleiben über Feature-Flags deaktiviert.
create table if not exists public.rental_availability (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  starts_on date not null,
  ends_on date not null,
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rental_availability_range check (ends_on >= starts_on)
);

create table if not exists public.rental_bookings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete restrict,
  user_id uuid references public.profiles (id) on delete set null,
  starts_on date not null,
  ends_on date not null,
  status text not null default 'draft',
  total_cents integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rental_bookings_range check (ends_on >= starts_on)
);

create table if not exists public.dac7_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations (id) on delete set null,
  user_id uuid references public.profiles (id) on delete set null,
  reporting_year integer not null,
  payload jsonb not null default '{}'::jsonb,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists saved_vehicles_user_id_idx on public.saved_vehicles (user_id);
create index if not exists saved_searches_user_id_idx on public.saved_searches (user_id);
create index if not exists leads_organization_id_idx on public.leads (organization_id);
create index if not exists leads_vehicle_id_idx on public.leads (vehicle_id);
create index if not exists leads_user_id_idx on public.leads (user_id);
create index if not exists reviews_organization_id_idx on public.reviews (organization_id);
create index if not exists conversations_organization_id_idx on public.conversations (organization_id);
create index if not exists conversations_buyer_user_id_idx on public.conversations (buyer_user_id);
create index if not exists messages_conversation_id_idx on public.messages (conversation_id);
create index if not exists appointments_organization_id_idx on public.appointments (organization_id);
create index if not exists dms_feeds_organization_id_idx on public.dms_feeds (organization_id);
create index if not exists dms_import_logs_feed_id_idx on public.dms_import_logs (feed_id);
create index if not exists subscriptions_organization_id_idx on public.subscriptions (organization_id);
create index if not exists invoices_organization_id_idx on public.invoices (organization_id);
create index if not exists e_invoices_organization_id_idx on public.e_invoices (organization_id);
create index if not exists ad_campaigns_organization_id_idx on public.ad_campaigns (organization_id);
create index if not exists gdpr_requests_user_id_idx on public.gdpr_requests (user_id);
create index if not exists rental_availability_vehicle_id_idx on public.rental_availability (vehicle_id);
create index if not exists rental_bookings_organization_id_idx on public.rental_bookings (organization_id);

insert into public.feature_flags (key, enabled, description)
values
  ('c2c', false, 'Privater C2C-Verkauf. Standard: aus.'),
  ('rental', false, 'Mietbuchungen. Standard: aus.'),
  ('ai_pilot', false, 'KI-Pilot. Standard: aus.'),
  ('max_15_years', false, 'Altersgrenze 15 Jahre. Standard: aus.'),
  ('maintenance_mode', false, 'Wartungsmodus. Standard: aus.')
on conflict (key) do nothing;
