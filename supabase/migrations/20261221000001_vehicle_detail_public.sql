-- Stufe 6: öffentliche Detailfelder für VIN und Standort-Telefon.
-- KYBC-Felder bleiben für anon gesperrt.

set search_path = public, extensions, pg_catalog;

alter table public.locations
  add column if not exists phone text;

grant select (vin) on public.vehicles to anon;

drop view if exists public.vehicles_public;

create view public.vehicles_public
with (security_invoker = true) as
select
  id,
  organization_id,
  location_id,
  slug,
  category,
  offer_type,
  status,
  condition,
  make,
  series,
  model,
  title,
  description,
  price_cents,
  previous_price_cents,
  discount_percent,
  monthly_rate_cents,
  vat_mode,
  first_registration,
  model_year,
  owners_count,
  is_ex_rental,
  service_book,
  accident_status,
  hail_damage,
  moisture_damage,
  available_from,
  length_cm,
  width_cm,
  height_cm,
  interior_height_cm,
  gvw_kg,
  mass_in_running_order_kg,
  weighed_actual_kg,
  uprating_possible,
  downrating_3500_possible,
  sleeps,
  bed_types,
  min_bed_length_cm,
  requires_dinette_conversion,
  bath_type,
  wc_type,
  fridge_type,
  fridge_volume_l,
  g607_valid_until,
  hu_au_valid_until,
  damp_test_valid_until,
  warranty_months,
  registration_class,
  vin,
  geo_point,
  quality_score,
  sold_at,
  published_at,
  created_at,
  updated_at
from public.vehicles
where status in ('active', 'sold');

grant select on public.vehicles_public to anon, authenticated;
