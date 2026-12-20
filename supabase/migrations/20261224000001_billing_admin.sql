-- Stufe 9: Abrechnung, E-Rechnung, Impersonation und Admin-Schreibrechte

set search_path = public, extensions, pg_catalog;

alter table public.disputes
  add column if not exists fee_cents integer not null default 2000;

create table if not exists public.promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  percent_off integer,
  amount_off_cents integer,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.impersonation_sessions (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid not null references public.profiles (id) on delete cascade,
  organization_id uuid not null references public.organizations (id) on delete cascade,
  ticket_reason text not null,
  expires_at timestamptz not null,
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  constraint impersonation_reason_check check (char_length(ticket_reason) >= 8)
);

create table if not exists public.vat_rates (
  country_code text primary key,
  rate_bps integer not null,
  label text not null,
  updated_at timestamptz not null default now()
);

insert into public.vat_rates (country_code, rate_bps, label) values
  ('DE', 1900, 'Deutschland 19 %'),
  ('AT', 2000, 'Österreich 20 %'),
  ('NL', 2100, 'Niederlande 21 %'),
  ('CH', 810, 'Schweiz 8,1 %')
on conflict (country_code) do nothing;

insert into public.tariff_plans (code, name, description, monthly_price_cents, listing_quota, is_active, features)
values
  ('starter', 'Starter', 'Einstieg für kleine Bestände', 9900, 25, true, '{"stripe_sync":"pending"}'::jsonb),
  ('pro', 'Pro', 'Wachstum mit Boosts und DMS', 19900, 80, true, '{"stripe_sync":"pending"}'::jsonb),
  ('enterprise', 'Enterprise', 'Mehrere Filialen und API', 39900, 250, true, '{"stripe_sync":"pending"}'::jsonb)
on conflict (code) do nothing;

alter table public.promo_codes enable row level security;
alter table public.promo_codes force row level security;
alter table public.impersonation_sessions enable row level security;
alter table public.impersonation_sessions force row level security;
alter table public.vat_rates enable row level security;
alter table public.vat_rates force row level security;

revoke all on table public.promo_codes from anon, authenticated, public;
revoke all on table public.impersonation_sessions from anon, authenticated, public;
revoke all on table public.vat_rates from anon, authenticated, public;

grant select on public.promo_codes to authenticated;
grant select on public.impersonation_sessions to authenticated;
grant select on public.vat_rates to anon, authenticated;
grant insert, update on public.promo_codes to authenticated;
grant insert, update on public.vat_rates to authenticated;
grant insert, update on public.impersonation_sessions to authenticated;
grant insert on public.audit_logs to authenticated;
grant select, insert on public.user_blocks to authenticated;
grant update on public.dsa_tickets to authenticated;
grant update on public.moderation_reports to authenticated;
grant update on public.feature_flags to authenticated;
grant update on public.system_status to authenticated;
grant insert, update, delete on public.makes_models to authenticated;
grant insert, update, delete on public.features to authenticated;
grant update on public.organizations to authenticated;
grant update on public.profiles to authenticated;
grant update on public.vehicles to authenticated;
grant update on public.e_invoices to authenticated;
grant update on public.tariff_plans to authenticated;
grant insert, update on public.tariff_plans to authenticated;

drop policy if exists promo_codes_finance on public.promo_codes;
create policy promo_codes_finance on public.promo_codes
for all to authenticated
using ((select public.is_platform_role(array['super_admin', 'finance']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin', 'finance']::public.platform_role[])));

drop policy if exists vat_rates_read on public.vat_rates;
create policy vat_rates_read on public.vat_rates
for select to anon, authenticated
using (true);

drop policy if exists vat_rates_admin on public.vat_rates;
create policy vat_rates_admin on public.vat_rates
for all to authenticated
using ((select public.is_platform_role(array['super_admin', 'finance']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin', 'finance']::public.platform_role[])));

drop policy if exists impersonation_admin on public.impersonation_sessions;
create policy impersonation_admin on public.impersonation_sessions
for select to authenticated
using (
  admin_user_id = (select auth.uid())
  or (select public.is_platform_role(array['super_admin', 'support']::public.platform_role[]))
);

drop policy if exists impersonation_admin_insert on public.impersonation_sessions;
create policy impersonation_admin_insert on public.impersonation_sessions
for insert to authenticated
with check (
  admin_user_id = (select auth.uid())
  and (select public.is_platform_role(array['super_admin', 'support']::public.platform_role[]))
);

drop policy if exists audit_logs_admin_insert on public.audit_logs;
create policy audit_logs_admin_insert on public.audit_logs
for insert to authenticated
with check (
  actor_user_id = (select auth.uid())
  and (select public.is_platform_role(array['super_admin', 'moderator', 'finance', 'support', 'content_seo']::public.platform_role[]))
);

drop policy if exists dsa_tickets_admin_update on public.dsa_tickets;
create policy dsa_tickets_admin_update on public.dsa_tickets
for update to authenticated
using ((select public.is_platform_role(array['super_admin', 'moderator']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin', 'moderator']::public.platform_role[])));

drop policy if exists moderation_reports_admin_update on public.moderation_reports;
create policy moderation_reports_admin_update on public.moderation_reports
for update to authenticated
using ((select public.is_platform_role(array['super_admin', 'moderator']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin', 'moderator']::public.platform_role[])));

drop policy if exists feature_flags_admin_update on public.feature_flags;
create policy feature_flags_admin_update on public.feature_flags
for update to authenticated
using ((select public.is_platform_role(array['super_admin']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin']::public.platform_role[])));

drop policy if exists makes_models_admin_write on public.makes_models;
create policy makes_models_admin_write on public.makes_models
for all to authenticated
using ((select public.is_platform_role(array['super_admin', 'content_seo']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin', 'content_seo']::public.platform_role[])));

drop policy if exists features_admin_write on public.features;
create policy features_admin_write on public.features
for all to authenticated
using ((select public.is_platform_role(array['super_admin', 'content_seo']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin', 'content_seo']::public.platform_role[])));

alter table public.vehicles
  add column if not exists is_highlight boolean not null default false,
  add column if not exists is_gallery boolean not null default false;

alter table public.cms_pages
  add column if not exists author_name text,
  add column if not exists reviewed_at date;

alter table public.redirects drop constraint if exists redirects_status_code_check;
alter table public.redirects
  add constraint redirects_status_code_check check (status_code in (301, 302, 307, 308, 410));

create unique index if not exists subscriptions_stripe_subscription_id_uidx
  on public.subscriptions (stripe_subscription_id)
  where stripe_subscription_id is not null;

create unique index if not exists invoices_stripe_invoice_id_uidx
  on public.invoices (stripe_invoice_id)
  where stripe_invoice_id is not null;

create unique index if not exists e_invoices_invoice_id_uidx
  on public.e_invoices (invoice_id);

insert into public.feature_flags (key, enabled, description) values
  ('c2c', false, 'Privater Verkauf'),
  ('rental', false, 'Vermietung'),
  ('ai_pilot', false, 'KI-Pilot'),
  ('max_15_years', false, 'Maximal 15 Jahre'),
  ('maintenance', false, 'Wartungsmodus')
on conflict (key) do nothing;

insert into public.system_status (component, status, details)
values ('unit_economics', 'ok', '{"vercel_eur":0,"supabase_eur":0,"r2_eur":0}'::jsonb)
on conflict (component) do nothing;

grant all on table public.promo_codes to service_role;
grant all on table public.impersonation_sessions to service_role;
grant all on table public.vat_rates to service_role;

drop policy if exists organizations_admin_write on public.organizations;
create policy organizations_admin_write on public.organizations
for update to authenticated
using ((select public.is_platform_role(array['super_admin', 'support']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin', 'support']::public.platform_role[])));

drop policy if exists organizations_billing_write on public.organizations;
create policy organizations_billing_write on public.organizations
for update to authenticated
using ((select public.is_org_member(id, array['owner', 'accounting']::public.org_role[])))
with check ((select public.is_org_member(id, array['owner', 'accounting']::public.org_role[])));

drop policy if exists profiles_admin_update on public.profiles;
create policy profiles_admin_update on public.profiles
for update to authenticated
using ((select public.is_platform_role(array['super_admin']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin']::public.platform_role[])));

drop policy if exists system_status_admin_update on public.system_status;
create policy system_status_admin_update on public.system_status
for update to authenticated
using ((select public.is_platform_role(array['super_admin']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin']::public.platform_role[])));

grant insert on public.system_status to authenticated;

drop policy if exists system_status_admin_insert on public.system_status;
create policy system_status_admin_insert on public.system_status
for insert to authenticated
with check ((select public.is_platform_role(array['super_admin']::public.platform_role[])));

drop policy if exists e_invoices_finance_update on public.e_invoices;
create policy e_invoices_finance_update on public.e_invoices
for update to authenticated
using ((select public.is_platform_role(array['super_admin', 'finance']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin', 'finance']::public.platform_role[])));

drop policy if exists invoices_finance_update on public.invoices;
create policy invoices_finance_update on public.invoices
for update to authenticated
using ((select public.is_platform_role(array['super_admin', 'finance']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin', 'finance']::public.platform_role[])));

grant update on public.invoices to authenticated;

drop policy if exists dms_import_logs_admin_read on public.dms_import_logs;
create policy dms_import_logs_admin_read on public.dms_import_logs
for select to authenticated
using ((select public.is_platform_role(array['super_admin', 'finance', 'support']::public.platform_role[])));

drop policy if exists user_blocks_admin_read on public.user_blocks;
create policy user_blocks_admin_read on public.user_blocks
for select to authenticated
using ((select public.is_platform_role(array['super_admin', 'support']::public.platform_role[])));

drop policy if exists audit_logs_admin_read on public.audit_logs;
create policy audit_logs_admin_read on public.audit_logs
for select to authenticated
using ((select public.is_platform_role(array['super_admin', 'moderator', 'finance', 'support', 'content_seo']::public.platform_role[])));

drop policy if exists impersonation_admin_update on public.impersonation_sessions;
create policy impersonation_admin_update on public.impersonation_sessions
for update to authenticated
using (
  admin_user_id = (select auth.uid())
  and (select public.is_platform_role(array['super_admin', 'support']::public.platform_role[]))
)
with check (
  admin_user_id = (select auth.uid())
  and (select public.is_platform_role(array['super_admin', 'support']::public.platform_role[]))
);

drop policy if exists locations_admin_read on public.locations;
create policy locations_admin_read on public.locations
for select to authenticated
using ((select public.is_platform_role(array['super_admin', 'finance', 'support', 'moderator']::public.platform_role[])));

drop policy if exists locations_billing_read on public.locations;
create policy locations_billing_read on public.locations
for select to authenticated
using ((select public.is_org_member(organization_id, array['owner', 'accounting']::public.org_role[])));
