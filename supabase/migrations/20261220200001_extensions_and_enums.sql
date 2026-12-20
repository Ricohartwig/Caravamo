-- Stufe 2: Extensions und Enums
-- Idempotent: kann auf einer leeren oder bereits migrierten Datenbank laufen.
-- Supabase legt Extensions im Schema "extensions" ab; lokales Postgres oft in public.

create schema if not exists extensions;

do $$
declare
  ext text;
  target_schema text;
begin
  target_schema := case
    when exists (select 1 from pg_namespace where nspname = 'extensions') then 'extensions'
    else 'public'
  end;

  foreach ext in array array['postgis', 'pg_trgm', 'vector', 'pgcrypto', 'btree_gin']
  loop
    if not exists (select 1 from pg_extension where extname = ext) then
      execute format('create extension %I with schema %I', ext, target_schema);
    end if;
  end loop;
end $$;

set search_path = public, extensions, pg_catalog;

do $$ begin
  create type public.vehicle_category as enum ('motorhome', 'caravan', 'cabin', 'mobile_home');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.vehicle_status as enum ('draft', 'pending', 'active', 'reserved', 'sold', 'archived');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.vat_mode as enum ('mwst_ausweisbar', 'diff_25a', 'privat', 'export_netto');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.registration_class as enum ('M1_SA', 'M1_PKW', 'SE');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.org_role as enum ('owner', 'location_manager', 'sales', 'inventory', 'accounting', 'viewer');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.platform_role as enum ('super_admin', 'moderator', 'finance', 'support', 'content_seo');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.lead_stage as enum ('new', 'in_progress', 'viewing_video', 'offer', 'won', 'lost');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.einvoice_status as enum ('created', 'xml_validated', 'sent', 'gobd_archived', 'failed');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.offer_type as enum ('buy', 'financing', 'rent');
exception when duplicate_object then null;
end $$;
