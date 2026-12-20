-- Stufe 3: privater Dokumenten-Tresor, Medien-Checks, Admin-Schreibrechte

set search_path = public, extensions, pg_catalog;

create table if not exists public.organization_documents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  doc_type text not null,
  r2_private_key text not null,
  label text,
  valid_until date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint organization_documents_type_check check (
    doc_type in ('kybc_hr', 'kybc_gewerbe', 'kybc_ubo')
  )
);

create index if not exists organization_documents_organization_id_idx
  on public.organization_documents (organization_id);

drop trigger if exists set_updated_at on public.organization_documents;
create trigger set_updated_at
before update on public.organization_documents
for each row execute function public.set_updated_at();

alter table public.organization_documents enable row level security;
alter table public.organization_documents force row level security;

revoke all on table public.organization_documents from anon, authenticated, public;
grant select, insert, update, delete on public.organization_documents to authenticated;
grant all on table public.organization_documents to service_role;

drop policy if exists organization_documents_rw on public.organization_documents;
create policy organization_documents_rw on public.organization_documents
for all to authenticated
using (
  (select public.is_org_member(organization_id, array['owner']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin', 'moderator']::public.platform_role[]))
)
with check (
  (select public.is_org_member(organization_id, array['owner']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin']::public.platform_role[]))
);

alter table public.vehicle_media
  drop constraint if exists vehicle_media_category_tag_check;
alter table public.vehicle_media
  add constraint vehicle_media_category_tag_check check (
    category_tag is null
    or category_tag in (
      'exterior',
      'interior',
      'cab',
      'bath_kitchen',
      'rear_garage',
      'floorplan',
      'defects_details'
    )
  );

alter table public.vehicle_documents
  drop constraint if exists vehicle_documents_type_check;
alter table public.vehicle_documents
  add constraint vehicle_documents_type_check check (
    doc_type in ('g607', 'damp_test', 'coc', 'weight_ticket')
  );

create index if not exists vehicle_media_phash_idx
  on public.vehicle_media (phash)
  where phash is not null;

create or replace function public.phash_used_elsewhere(
  p_hash text,
  p_media_id uuid default null
)
returns boolean
language sql
stable
security definer
set search_path = public, pg_catalog
as $$
  select exists (
    select 1
    from public.vehicle_media
    where phash = p_hash
      and (p_media_id is null or id <> p_media_id)
  );
$$;

revoke all on function public.phash_used_elsewhere(text, uuid) from public, anon;
grant execute on function public.phash_used_elsewhere(text, uuid) to authenticated, service_role;

drop policy if exists vehicle_media_write on public.vehicle_media;
create policy vehicle_media_write on public.vehicle_media
for all to authenticated
using (
  exists (
    select 1 from public.vehicles v
    where v.id = vehicle_media.vehicle_id
      and v.organization_id is not null
      and public.is_org_member(v.organization_id, array['owner', 'location_manager', 'inventory']::public.org_role[])
  )
  or (select public.is_platform_role(array['super_admin', 'moderator']::public.platform_role[]))
)
with check (
  exists (
    select 1 from public.vehicles v
    where v.id = vehicle_media.vehicle_id
      and v.organization_id is not null
      and public.is_org_member(v.organization_id, array['owner', 'location_manager', 'inventory']::public.org_role[])
  )
  or (select public.is_platform_role(array['super_admin', 'moderator']::public.platform_role[]))
);
