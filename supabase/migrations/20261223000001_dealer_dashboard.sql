-- Stufe 8: Händler-Onboarding, Bestandskennzeichen, Import-Logs, API-Schlüssel

set search_path = public, extensions, pg_catalog;

alter table public.vehicles
  add column if not exists is_top boolean not null default false,
  add column if not exists export_paused boolean not null default false;

alter table public.organizations
  add column if not exists crm_settings jsonb not null default '{}'::jsonb;

alter table public.dms_feeds
  add column if not exists sync_mode text not null default 'manual',
  add column if not exists sftp_host text,
  add column if not exists sftp_username text,
  add column if not exists sftp_path text,
  add column if not exists webhook_url text;

alter table public.dms_feeds
  drop constraint if exists dms_feeds_sync_mode_check;
alter table public.dms_feeds
  add constraint dms_feeds_sync_mode_check
  check (sync_mode in ('manual', 'pull', 'sftp'));

alter table public.dms_import_logs
  alter column feed_id drop not null;

create table if not exists public.listing_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  vehicle_id uuid references public.vehicles (id) on delete cascade,
  event_type text not null,
  created_at timestamptz not null default now(),
  constraint listing_events_type_check check (event_type in ('impression', 'vdp_view', 'lead'))
);

create index if not exists listing_events_org_created_idx
  on public.listing_events (organization_id, created_at desc);

create table if not exists public.dealer_api_keys (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null,
  key_hash text not null unique,
  last_used_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.organization_invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  email text not null,
  role public.org_role not null,
  location_ids uuid[] not null default '{}',
  token text not null unique,
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.create_dealer_organization(p_name text, p_slug text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_id uuid;
  clean_slug text;
begin
  if auth.uid() is null then
    raise exception 'Anmeldung erforderlich';
  end if;
  if exists (select 1 from public.organization_members where user_id = auth.uid()) then
    raise exception 'Konto ist bereits einer Organisation zugeordnet';
  end if;
  clean_slug := lower(regexp_replace(coalesce(nullif(p_slug, ''), p_name), '[^a-zA-Z0-9]+', '-', 'g'));
  clean_slug := trim(both '-' from clean_slug);
  if clean_slug = '' then
    raise exception 'Slug fehlt';
  end if;
  insert into public.organizations (slug, name, org_type, kybc_status)
  values (clean_slug, p_name, 'dealer', 'pending')
  returning id into new_id;
  insert into public.organization_members (organization_id, user_id, role)
  values (new_id, auth.uid(), 'owner');
  return new_id;
end;
$$;

revoke all on function public.create_dealer_organization(text, text) from public, anon;
grant execute on function public.create_dealer_organization(text, text) to authenticated;

alter table public.listing_events enable row level security;
alter table public.listing_events force row level security;
alter table public.dealer_api_keys enable row level security;
alter table public.dealer_api_keys force row level security;
alter table public.organization_invitations enable row level security;
alter table public.organization_invitations force row level security;

revoke all on table public.listing_events from anon, authenticated, public;
revoke all on table public.dealer_api_keys from anon, authenticated, public;
revoke all on table public.organization_invitations from anon, authenticated, public;

grant select on public.listing_events to authenticated;
grant select, insert, delete on public.dealer_api_keys to authenticated;
grant select, insert, update, delete on public.organization_invitations to authenticated;
grant insert, update on public.dms_import_logs to authenticated;

drop policy if exists listing_events_org_read on public.listing_events;
create policy listing_events_org_read on public.listing_events
for select to authenticated
using ((select public.is_org_member(organization_id, array[]::public.org_role[])));

drop policy if exists dealer_api_keys_owner on public.dealer_api_keys;
create policy dealer_api_keys_owner on public.dealer_api_keys
for all to authenticated
using ((select public.is_org_member(organization_id, array['owner']::public.org_role[])))
with check ((select public.is_org_member(organization_id, array['owner']::public.org_role[])));

drop policy if exists organization_invitations_owner on public.organization_invitations;
create policy organization_invitations_owner on public.organization_invitations
for all to authenticated
using ((select public.is_org_member(organization_id, array['owner']::public.org_role[])))
with check ((select public.is_org_member(organization_id, array['owner']::public.org_role[])));

drop policy if exists dms_import_logs_org on public.dms_import_logs;
create policy dms_import_logs_org on public.dms_import_logs
for select to authenticated
using ((select public.is_org_member(organization_id, array['owner', 'inventory', 'location_manager']::public.org_role[])));

drop policy if exists dms_import_logs_org_write on public.dms_import_logs;
create policy dms_import_logs_org_write on public.dms_import_logs
for insert to authenticated
with check ((select public.is_org_member(organization_id, array['owner', 'inventory', 'location_manager']::public.org_role[])));

drop policy if exists dms_import_logs_org_update on public.dms_import_logs;
create policy dms_import_logs_org_update on public.dms_import_logs
for update to authenticated
using ((select public.is_org_member(organization_id, array['owner', 'inventory', 'location_manager']::public.org_role[])))
with check ((select public.is_org_member(organization_id, array['owner', 'inventory', 'location_manager']::public.org_role[])));

alter table public.organization_documents
  drop constraint if exists organization_documents_doc_type_check;
alter table public.organization_documents
  add constraint organization_documents_doc_type_check
  check (doc_type in ('kybc_hr', 'kybc_gewerbe', 'kybc_ubo', 'kybc_ust'));

create or replace function public.record_listing_event(p_vehicle_id uuid, p_event_type text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  org_id uuid;
  vehicle_status public.vehicle_status;
begin
  if p_event_type not in ('impression', 'vdp_view', 'lead') then
    raise exception 'Unbekannter Ereignistyp';
  end if;
  select organization_id, status into org_id, vehicle_status
  from public.vehicles
  where id = p_vehicle_id;
  if org_id is null or vehicle_status not in ('active', 'reserved', 'sold') then
    return;
  end if;
  insert into public.listing_events (organization_id, vehicle_id, event_type)
  values (org_id, p_vehicle_id, p_event_type);
end;
$$;

revoke all on function public.record_listing_event(uuid, text) from public;
grant execute on function public.record_listing_event(uuid, text) to anon, authenticated, service_role;

drop policy if exists profiles_org_read on public.profiles;
create policy profiles_org_read on public.profiles
for select to authenticated
using (
  exists (
    select 1
    from public.organization_members me
    join public.organization_members them on them.organization_id = me.organization_id
    where me.user_id = (select auth.uid())
      and them.user_id = profiles.id
  )
);
