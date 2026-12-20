-- Stufe 4: öffentliche Meldestelle, Newsletter-DOI, Consent-Log, Statusseite

set search_path = public, extensions, pg_catalog;

create table if not exists public.newsletter_subscriptions (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  status text not null default 'pending',
  confirm_token text not null unique,
  consent_text text not null,
  consented_at timestamptz not null default now(),
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint newsletter_subscriptions_status_check check (
    status in ('pending', 'confirmed', 'unsubscribed')
  )
);

create table if not exists public.consent_logs (
  id uuid primary key default gen_random_uuid(),
  purpose text not null,
  granted boolean not null,
  source text not null,
  email text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

drop trigger if exists set_updated_at on public.newsletter_subscriptions;
create trigger set_updated_at
before update on public.newsletter_subscriptions
for each row execute function public.set_updated_at();

alter table public.newsletter_subscriptions enable row level security;
alter table public.newsletter_subscriptions force row level security;
alter table public.consent_logs enable row level security;
alter table public.consent_logs force row level security;

revoke all on table public.newsletter_subscriptions from anon, authenticated, public;
revoke all on table public.consent_logs from anon, authenticated, public;
grant all on table public.newsletter_subscriptions to service_role;
grant all on table public.consent_logs to service_role;
grant select on table public.newsletter_subscriptions to authenticated;
grant select on table public.consent_logs to authenticated;

drop policy if exists newsletter_admin_read on public.newsletter_subscriptions;
create policy newsletter_admin_read on public.newsletter_subscriptions
for select to authenticated
using ((select public.is_platform_role(array['super_admin', 'support']::public.platform_role[])));

drop policy if exists consent_logs_admin_read on public.consent_logs;
create policy consent_logs_admin_read on public.consent_logs
for select to authenticated
using ((select public.is_platform_role(array['super_admin', 'support']::public.platform_role[])));

grant insert on public.moderation_reports to anon;
grant insert on public.dsa_tickets to anon;
grant select on public.system_status to anon;

drop policy if exists moderation_reports_anon_insert on public.moderation_reports;
create policy moderation_reports_anon_insert on public.moderation_reports
for insert to anon
with check (reporter_user_id is null);

drop policy if exists dsa_tickets_anon_insert on public.dsa_tickets;
create policy dsa_tickets_anon_insert on public.dsa_tickets
for insert to anon
with check (
  reporter_user_id is null
  and article = '16'
);

drop policy if exists system_status_anon_read on public.system_status;
create policy system_status_anon_read on public.system_status
for select to anon
using (true);

create or replace view public.locations_public
with (security_invoker = true) as
select
  id,
  organization_id,
  name,
  street,
  postal_code,
  city,
  state,
  country,
  sales_hours,
  workshop_hours,
  services,
  extensions.st_y(geo_point::extensions.geometry) as lat,
  extensions.st_x(geo_point::extensions.geometry) as lng
from public.locations;

grant select on public.locations_public to anon, authenticated;
