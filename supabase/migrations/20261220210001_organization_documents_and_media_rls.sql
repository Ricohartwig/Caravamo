-- Stufe 3: Privater Dokumenten-Tresor für KYBC sowie Admin-Schreibrechte auf Fahrzeugmedien.
-- Dateien liegen ausschließlich in Cloudflare R2, niemals in Supabase Storage.

set search_path = public, extensions, pg_catalog;

create table if not exists public.organization_documents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  doc_type text not null,
  r2_private_key text not null,
  label text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint organization_documents_doc_type_check check (
    doc_type in ('kybc_hr', 'kybc_gewerbe', 'kybc_ubo')
  )
);

create index if not exists organization_documents_org_id_idx
  on public.organization_documents (organization_id);

drop trigger if exists set_updated_at on public.organization_documents;
create trigger set_updated_at
before update on public.organization_documents
for each row execute function public.set_updated_at();

alter table public.organization_documents enable row level security;
alter table public.organization_documents force row level security;

revoke all on table public.organization_documents from anon, authenticated, public;
grant select, insert, update, delete on public.organization_documents to authenticated;

drop policy if exists organization_documents_read on public.organization_documents;
create policy organization_documents_read on public.organization_documents
for select to authenticated
using (
  (select public.is_org_member(organization_id, array['owner']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin', 'moderator']::public.platform_role[]))
);

drop policy if exists organization_documents_write on public.organization_documents;
create policy organization_documents_write on public.organization_documents
for all to authenticated
using (
  (select public.is_org_member(organization_id, array['owner']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin']::public.platform_role[]))
)
with check (
  (select public.is_org_member(organization_id, array['owner']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin']::public.platform_role[]))
);

-- Admins dürfen Fahrzeugmedien pflegen, ohne Mitglied der Händlerorganisation zu sein.
drop policy if exists vehicle_media_write on public.vehicle_media;
create policy vehicle_media_write on public.vehicle_media
for all to authenticated
using (
  exists (
    select 1 from public.vehicles v
    where v.id = vehicle_media.vehicle_id
      and (
        (
          v.organization_id is not null
          and public.is_org_member(
            v.organization_id,
            array['owner', 'location_manager', 'inventory']::public.org_role[]
          )
        )
        or public.is_platform_role(array['super_admin']::public.platform_role[])
      )
  )
)
with check (
  exists (
    select 1 from public.vehicles v
    where v.id = vehicle_media.vehicle_id
      and (
        (
          v.organization_id is not null
          and public.is_org_member(
            v.organization_id,
            array['owner', 'location_manager', 'inventory']::public.org_role[]
          )
        )
        or public.is_platform_role(array['super_admin']::public.platform_role[])
      )
  )
);
