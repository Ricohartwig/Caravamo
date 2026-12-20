-- Stufe 2: RLS auf jeder Tabelle, Spaltenrechte, öffentliche Views
-- Anon braucht keine Auth-Session: Policies nutzen TO anon und auth.uid() nur für authenticated.

set search_path = public, extensions, pg_catalog;

-- Öffentliche Projektion ohne KYBC-/UBO-/Steuer-/Stripe-Felder
create or replace view public.organizations_public
with (security_invoker = true) as
select
  id,
  slug,
  name,
  org_type,
  trust_badge,
  avg_response_minutes,
  rating_avg,
  rating_count,
  imprint_text,
  terms_url,
  privacy_url,
  withdrawal_url,
  created_at,
  updated_at
from public.organizations
where is_frozen = false;

create or replace view public.vehicles_public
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
  geo_point,
  quality_score,
  sold_at,
  published_at,
  created_at,
  updated_at
from public.vehicles
where status in ('active', 'sold');

-- RLS überall aktivieren und erzwingen
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles', 'user_garages', 'organizations', 'locations', 'organization_members',
    'vehicles', 'motorhome_specs', 'caravan_specs', 'features', 'vehicle_features',
    'vehicle_media', 'vehicle_documents', 'price_history', 'makes_models',
    'saved_vehicles', 'saved_searches', 'reviews', 'conversations', 'messages',
    'leads', 'appointments', 'dms_feeds', 'dms_import_logs', 'tariff_plans',
    'subscriptions', 'stripe_webhook_events', 'invoices', 'e_invoices', 'disputes',
    'ad_campaigns', 'moderation_reports', 'dsa_tickets', 'gdpr_requests', 'audit_logs',
    'cms_pages', 'seo_landing_pages', 'redirects', 'feature_flags', 'email_logs',
    'system_status', 'rental_availability', 'rental_bookings', 'dac7_records'
  ]
  loop
    execute format('alter table public.%I enable row level security', tbl);
    execute format('alter table public.%I force row level security', tbl);
    execute format('revoke all on table public.%I from anon, authenticated, public', tbl);
  end loop;
end $$;

grant usage on schema public to anon, authenticated, service_role;

-- Öffentliche Lese-Grants (Spalten, keine KYBC-Felder)
grant select (
  id, slug, name, org_type, trust_badge, avg_response_minutes, rating_avg, rating_count,
  is_frozen, imprint_text, terms_url, privacy_url, withdrawal_url, created_at, updated_at
) on public.organizations to anon;

grant select on public.locations to anon, authenticated;
grant select on public.organizations_public to anon, authenticated;
grant select on public.vehicles_public to anon, authenticated;

grant select (
  id, organization_id, location_id, slug, category, offer_type, status, condition,
  make, series, model, title, description, price_cents, previous_price_cents,
  discount_percent, monthly_rate_cents, vat_mode, first_registration, model_year,
  owners_count, is_ex_rental, service_book, accident_status, hail_damage, moisture_damage,
  available_from, length_cm, width_cm, height_cm, interior_height_cm, gvw_kg,
  mass_in_running_order_kg, weighed_actual_kg, uprating_possible, downrating_3500_possible,
  sleeps, bed_types, min_bed_length_cm, requires_dinette_conversion, bath_type, wc_type,
  fridge_type, fridge_volume_l, g607_valid_until, hu_au_valid_until, damp_test_valid_until,
  warranty_months, registration_class, geo_point, quality_score, sold_at, published_at,
  search_tsv, created_at, updated_at
) on public.vehicles to anon;

grant select on public.motorhome_specs to anon, authenticated;
grant select on public.caravan_specs to anon, authenticated;
grant select on public.features to anon, authenticated;
grant select on public.vehicle_features to anon, authenticated;
grant select on public.vehicle_media to anon, authenticated;
grant select on public.price_history to anon, authenticated;
grant select on public.makes_models to anon, authenticated;
grant select on public.cms_pages to anon, authenticated;
grant select on public.seo_landing_pages to anon, authenticated;
grant select on public.redirects to anon, authenticated;
grant select on public.ad_campaigns to anon, authenticated;
grant select on public.tariff_plans to anon, authenticated;
grant select on public.reviews to anon, authenticated;

-- Authenticated: Tabellenzugriff, Feinsteuerung über RLS
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.user_garages to authenticated;
grant select, insert, update, delete on public.organizations to authenticated;
grant execute on function public.is_org_member(uuid, public.org_role[]) to anon, authenticated, service_role;
grant execute on function public.is_platform_role(public.platform_role[]) to anon, authenticated, service_role;
grant select, insert, update, delete on public.locations to authenticated;
grant select, insert, update, delete on public.organization_members to authenticated;
grant select, insert, update, delete on public.vehicles to authenticated;
grant select, insert, update, delete on public.motorhome_specs to authenticated;
grant select, insert, update, delete on public.caravan_specs to authenticated;
grant select, insert, update, delete on public.vehicle_features to authenticated;
grant select, insert, update, delete on public.vehicle_media to authenticated;
grant select, insert, update, delete on public.vehicle_documents to authenticated;
grant select on public.price_history to authenticated;
grant select, insert, update, delete on public.saved_vehicles to authenticated;
grant select, insert, update, delete on public.saved_searches to authenticated;
grant select, insert, update, delete on public.reviews to authenticated;
grant select, insert, update, delete on public.conversations to authenticated;
grant select, insert, update, delete on public.messages to authenticated;
grant select, insert, update, delete on public.leads to authenticated;
grant select, insert, update, delete on public.appointments to authenticated;
grant select, insert, update, delete on public.dms_feeds to authenticated;
grant select on public.dms_import_logs to authenticated;
grant select on public.subscriptions to authenticated;
grant select on public.invoices to authenticated;
grant select on public.e_invoices to authenticated;
grant select on public.disputes to authenticated;
grant select, insert, update, delete on public.ad_campaigns to authenticated;
grant select, insert on public.moderation_reports to authenticated;
grant select on public.dsa_tickets to authenticated;
grant select, insert, update on public.gdpr_requests to authenticated;
grant select on public.audit_logs to authenticated;
grant select on public.stripe_webhook_events to authenticated;
grant select, insert, update, delete on public.cms_pages to authenticated;
grant select, insert, update, delete on public.seo_landing_pages to authenticated;
grant select, insert, update, delete on public.redirects to authenticated;
grant select on public.feature_flags to authenticated;
grant select on public.email_logs to authenticated;
grant select on public.system_status to authenticated;
grant select on public.rental_availability to authenticated;
grant select on public.rental_bookings to authenticated;
grant select on public.dac7_records to authenticated;
grant select on public.makes_models to authenticated;
grant select on public.features to authenticated;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- Policies: idempotent neu anlegen
do $$
declare
  pol record;
begin
  for pol in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
  loop
    execute format('drop policy if exists %I on public.%I', pol.policyname, pol.tablename);
  end loop;
end $$;

-- profiles
create policy profiles_select_own on public.profiles
for select to authenticated
using ((select auth.uid()) = id or (select public.is_platform_role(array['super_admin', 'support', 'moderator']::public.platform_role[])));

create policy profiles_insert_own on public.profiles
for insert to authenticated
with check ((select auth.uid()) = id);

create policy profiles_update_own on public.profiles
for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

-- user_garages
create policy user_garages_own on public.user_garages
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- organizations
create policy organizations_anon_read on public.organizations
for select to anon
using (is_frozen = false);

create policy organizations_auth_read on public.organizations
for select to authenticated
using (
  is_frozen = false
  or (select public.is_org_member(id, array[]::public.org_role[]))
  or (select public.is_platform_role(array['super_admin', 'moderator', 'support', 'finance']::public.platform_role[]))
);

create policy organizations_owner_write on public.organizations
for update to authenticated
using (
  (select public.is_org_member(id, array['owner']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin']::public.platform_role[]))
)
with check (
  (select public.is_org_member(id, array['owner']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin']::public.platform_role[]))
);

-- locations
create policy locations_anon_read on public.locations
for select to anon
using (
  exists (
    select 1 from public.organizations o
    where o.id = locations.organization_id and o.is_frozen = false
  )
);

create policy locations_auth_read on public.locations
for select to authenticated
using (
  exists (
    select 1 from public.organizations o
    where o.id = locations.organization_id and o.is_frozen = false
  )
  or (select public.is_org_member(organization_id, array[]::public.org_role[]))
  or (select public.is_platform_role(array['super_admin', 'moderator', 'support']::public.platform_role[]))
);

create policy locations_write on public.locations
for all to authenticated
using (
  (select public.is_org_member(organization_id, array['owner', 'location_manager']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin']::public.platform_role[]))
)
with check (
  (select public.is_org_member(organization_id, array['owner', 'location_manager']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin']::public.platform_role[]))
);

-- organization_members
create policy organization_members_read on public.organization_members
for select to authenticated
using (
  (select auth.uid()) = user_id
  or (select public.is_org_member(organization_id, array['owner', 'location_manager']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin', 'support']::public.platform_role[]))
);

create policy organization_members_owner_write on public.organization_members
for all to authenticated
using (
  (select public.is_org_member(organization_id, array['owner']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin']::public.platform_role[]))
)
with check (
  (select public.is_org_member(organization_id, array['owner']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin']::public.platform_role[]))
);

-- vehicles
create policy vehicles_anon_read on public.vehicles
for select to anon
using (status in ('active', 'sold'));

create policy vehicles_auth_read on public.vehicles
for select to authenticated
using (
  status in ('active', 'sold')
  or (organization_id is not null and (select public.is_org_member(organization_id, array[]::public.org_role[])))
  or (seller_user_id is not null and seller_user_id = (select auth.uid()))
  or (select public.is_platform_role(array['super_admin', 'moderator', 'support']::public.platform_role[]))
);

create policy vehicles_org_write on public.vehicles
for all to authenticated
using (
  (
    organization_id is not null
    and (select public.is_org_member(organization_id, array['owner', 'location_manager', 'inventory', 'sales']::public.org_role[]))
  )
  or (select public.is_platform_role(array['super_admin', 'moderator']::public.platform_role[]))
)
with check (
  (
    organization_id is not null
    and (select public.is_org_member(organization_id, array['owner', 'location_manager', 'inventory', 'sales']::public.org_role[]))
  )
  or (select public.is_platform_role(array['super_admin', 'moderator']::public.platform_role[]))
);

-- specs / media / features folgen dem Fahrzeug
create policy motorhome_specs_read on public.motorhome_specs
for select to anon, authenticated
using (
  exists (
    select 1 from public.vehicles v
    where v.id = motorhome_specs.vehicle_id
      and (
        v.status in ('active', 'sold')
        or (
          (select auth.uid()) is not null
          and v.organization_id is not null
          and public.is_org_member(v.organization_id, array[]::public.org_role[])
        )
      )
  )
);

create policy motorhome_specs_write on public.motorhome_specs
for all to authenticated
using (
  exists (
    select 1 from public.vehicles v
    where v.id = motorhome_specs.vehicle_id
      and v.organization_id is not null
      and public.is_org_member(v.organization_id, array['owner', 'location_manager', 'inventory']::public.org_role[])
  )
)
with check (
  exists (
    select 1 from public.vehicles v
    where v.id = motorhome_specs.vehicle_id
      and v.organization_id is not null
      and public.is_org_member(v.organization_id, array['owner', 'location_manager', 'inventory']::public.org_role[])
  )
);

create policy caravan_specs_read on public.caravan_specs
for select to anon, authenticated
using (
  exists (
    select 1 from public.vehicles v
    where v.id = caravan_specs.vehicle_id
      and (
        v.status in ('active', 'sold')
        or (
          (select auth.uid()) is not null
          and v.organization_id is not null
          and public.is_org_member(v.organization_id, array[]::public.org_role[])
        )
      )
  )
);

create policy caravan_specs_write on public.caravan_specs
for all to authenticated
using (
  exists (
    select 1 from public.vehicles v
    where v.id = caravan_specs.vehicle_id
      and v.organization_id is not null
      and public.is_org_member(v.organization_id, array['owner', 'location_manager', 'inventory']::public.org_role[])
  )
)
with check (
  exists (
    select 1 from public.vehicles v
    where v.id = caravan_specs.vehicle_id
      and v.organization_id is not null
      and public.is_org_member(v.organization_id, array['owner', 'location_manager', 'inventory']::public.org_role[])
  )
);

create policy features_public_read on public.features
for select to anon, authenticated
using (true);

create policy features_admin_write on public.features
for all to authenticated
using ((select public.is_platform_role(array['super_admin', 'content_seo']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin', 'content_seo']::public.platform_role[])));

create policy vehicle_features_read on public.vehicle_features
for select to anon, authenticated
using (
  exists (
    select 1 from public.vehicles v
    where v.id = vehicle_features.vehicle_id
      and (
        v.status in ('active', 'sold')
        or (
          (select auth.uid()) is not null
          and v.organization_id is not null
          and public.is_org_member(v.organization_id, array[]::public.org_role[])
        )
      )
  )
);

create policy vehicle_features_write on public.vehicle_features
for all to authenticated
using (
  exists (
    select 1 from public.vehicles v
    where v.id = vehicle_features.vehicle_id
      and v.organization_id is not null
      and public.is_org_member(v.organization_id, array['owner', 'location_manager', 'inventory']::public.org_role[])
  )
)
with check (
  exists (
    select 1 from public.vehicles v
    where v.id = vehicle_features.vehicle_id
      and v.organization_id is not null
      and public.is_org_member(v.organization_id, array['owner', 'location_manager', 'inventory']::public.org_role[])
  )
);

create policy vehicle_media_read on public.vehicle_media
for select to anon, authenticated
using (
  exists (
    select 1 from public.vehicles v
    where v.id = vehicle_media.vehicle_id
      and (
        v.status in ('active', 'sold')
        or (
          (select auth.uid()) is not null
          and v.organization_id is not null
          and public.is_org_member(v.organization_id, array[]::public.org_role[])
        )
      )
  )
);

create policy vehicle_media_write on public.vehicle_media
for all to authenticated
using (
  exists (
    select 1 from public.vehicles v
    where v.id = vehicle_media.vehicle_id
      and v.organization_id is not null
      and public.is_org_member(v.organization_id, array['owner', 'location_manager', 'inventory']::public.org_role[])
  )
)
with check (
  exists (
    select 1 from public.vehicles v
    where v.id = vehicle_media.vehicle_id
      and v.organization_id is not null
      and public.is_org_member(v.organization_id, array['owner', 'location_manager', 'inventory']::public.org_role[])
  )
);

create policy vehicle_documents_org on public.vehicle_documents
for all to authenticated
using (
  exists (
    select 1 from public.vehicles v
    where v.id = vehicle_documents.vehicle_id
      and v.organization_id is not null
      and public.is_org_member(v.organization_id, array['owner', 'location_manager', 'inventory', 'accounting']::public.org_role[])
  )
  or (select public.is_platform_role(array['super_admin', 'moderator']::public.platform_role[]))
)
with check (
  exists (
    select 1 from public.vehicles v
    where v.id = vehicle_documents.vehicle_id
      and v.organization_id is not null
      and public.is_org_member(v.organization_id, array['owner', 'location_manager', 'inventory']::public.org_role[])
  )
  or (select public.is_platform_role(array['super_admin']::public.platform_role[]))
);

create policy price_history_read on public.price_history
for select to anon, authenticated
using (
  exists (
    select 1 from public.vehicles v
    where v.id = price_history.vehicle_id
      and (
        v.status in ('active', 'sold')
        or (
          (select auth.uid()) is not null
          and v.organization_id is not null
          and public.is_org_member(v.organization_id, array[]::public.org_role[])
        )
      )
  )
);

create policy makes_models_read on public.makes_models
for select to anon, authenticated
using (true);

create policy makes_models_admin_write on public.makes_models
for all to authenticated
using ((select public.is_platform_role(array['super_admin', 'content_seo']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin', 'content_seo']::public.platform_role[])));

-- User-Daten
create policy saved_vehicles_own on public.saved_vehicles
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy saved_searches_own on public.saved_searches
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy gdpr_requests_own on public.gdpr_requests
for all to authenticated
using (
  (select auth.uid()) = user_id
  or (select public.is_platform_role(array['super_admin', 'support']::public.platform_role[]))
)
with check (
  (select auth.uid()) = user_id
  or (select public.is_platform_role(array['super_admin', 'support']::public.platform_role[]))
);

-- Leads / Conversations / Messages / Appointments
create policy leads_read on public.leads
for select to authenticated
using (
  user_id = (select auth.uid())
  or (select public.is_org_member(organization_id, array['owner', 'location_manager', 'sales', 'viewer']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin', 'support', 'moderator']::public.platform_role[]))
);

create policy leads_insert_buyer on public.leads
for insert to authenticated
with check (user_id = (select auth.uid()));

create policy leads_org_update on public.leads
for update to authenticated
using (
  (select public.is_org_member(organization_id, array['owner', 'location_manager', 'sales']::public.org_role[]))
  or user_id = (select auth.uid())
)
with check (
  (select public.is_org_member(organization_id, array['owner', 'location_manager', 'sales']::public.org_role[]))
  or user_id = (select auth.uid())
);

create policy conversations_participants on public.conversations
for select to authenticated
using (
  buyer_user_id = (select auth.uid())
  or (select public.is_org_member(organization_id, array['owner', 'location_manager', 'sales']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin', 'support']::public.platform_role[]))
);

create policy conversations_insert on public.conversations
for insert to authenticated
with check (
  buyer_user_id = (select auth.uid())
  or (select public.is_org_member(organization_id, array['owner', 'location_manager', 'sales']::public.org_role[]))
);

create policy messages_participants on public.messages
for select to authenticated
using (
  exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and (
        c.buyer_user_id = (select auth.uid())
        or public.is_org_member(c.organization_id, array['owner', 'location_manager', 'sales']::public.org_role[])
      )
  )
);

create policy messages_insert on public.messages
for insert to authenticated
with check (
  sender_user_id = (select auth.uid())
  and exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and (
        c.buyer_user_id = (select auth.uid())
        or public.is_org_member(c.organization_id, array['owner', 'location_manager', 'sales']::public.org_role[])
      )
  )
);

create policy appointments_participants on public.appointments
for select to authenticated
using (
  user_id = (select auth.uid())
  or (select public.is_org_member(organization_id, array['owner', 'location_manager', 'sales']::public.org_role[]))
);

create policy appointments_write on public.appointments
for all to authenticated
using (
  user_id = (select auth.uid())
  or (select public.is_org_member(organization_id, array['owner', 'location_manager', 'sales']::public.org_role[]))
)
with check (
  user_id = (select auth.uid())
  or (select public.is_org_member(organization_id, array['owner', 'location_manager', 'sales']::public.org_role[]))
);

create policy reviews_public_read on public.reviews
for select to anon, authenticated
using (status = 'published');

create policy reviews_own_or_org on public.reviews
for select to authenticated
using (
  user_id = (select auth.uid())
  or (select public.is_org_member(organization_id, array[]::public.org_role[]))
  or (select public.is_platform_role(array['super_admin', 'moderator']::public.platform_role[]))
);

create policy reviews_insert_verified on public.reviews
for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.leads l
    where l.id = reviews.lead_id
      and l.user_id = (select auth.uid())
      and l.organization_id = reviews.organization_id
      and l.stage = 'won'
  )
);

create policy reviews_dealer_reply on public.reviews
for update to authenticated
using (
  (select public.is_org_member(organization_id, array['owner', 'location_manager', 'sales']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin', 'moderator']::public.platform_role[]))
)
with check (
  (select public.is_org_member(organization_id, array['owner', 'location_manager', 'sales']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin', 'moderator']::public.platform_role[]))
);

-- DMS
create policy dms_feeds_org on public.dms_feeds
for all to authenticated
using ((select public.is_org_member(organization_id, array['owner', 'inventory']::public.org_role[])))
with check ((select public.is_org_member(organization_id, array['owner', 'inventory']::public.org_role[])));

create policy dms_import_logs_org on public.dms_import_logs
for select to authenticated
using ((select public.is_org_member(organization_id, array['owner', 'inventory']::public.org_role[])));

-- Abrechnung: accounting sieht Rechnungen, finance/super_admin plattformweit
create policy tariff_plans_read on public.tariff_plans
for select to anon, authenticated
using (is_active = true);

create policy tariff_plans_admin on public.tariff_plans
for all to authenticated
using ((select public.is_platform_role(array['super_admin', 'finance']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin', 'finance']::public.platform_role[])));

create policy subscriptions_org_read on public.subscriptions
for select to authenticated
using (
  (select public.is_org_member(organization_id, array['owner', 'accounting']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin', 'finance']::public.platform_role[]))
);

create policy invoices_org_read on public.invoices
for select to authenticated
using (
  (select public.is_org_member(organization_id, array['owner', 'accounting']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin', 'finance']::public.platform_role[]))
);

create policy e_invoices_org_read on public.e_invoices
for select to authenticated
using (
  (select public.is_org_member(organization_id, array['owner', 'accounting']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin', 'finance']::public.platform_role[]))
);

create policy stripe_webhook_events_admin on public.stripe_webhook_events
for select to authenticated
using ((select public.is_platform_role(array['super_admin', 'finance']::public.platform_role[])));

create policy disputes_read on public.disputes
for select to authenticated
using (
  (organization_id is not null and (select public.is_org_member(organization_id, array['owner', 'accounting']::public.org_role[])))
  or (select public.is_platform_role(array['super_admin', 'finance']::public.platform_role[]))
);

-- Ads / CMS
create policy ad_campaigns_anon_read on public.ad_campaigns
for select to anon
using (status = 'active');

create policy ad_campaigns_auth_read on public.ad_campaigns
for select to authenticated
using (
  status = 'active'
  or (organization_id is not null and (select public.is_org_member(organization_id, array['owner', 'location_manager']::public.org_role[])))
  or (select public.is_platform_role(array['super_admin', 'content_seo']::public.platform_role[]))
);

create policy ad_campaigns_write on public.ad_campaigns
for all to authenticated
using (
  (organization_id is not null and (select public.is_org_member(organization_id, array['owner']::public.org_role[])))
  or (select public.is_platform_role(array['super_admin', 'content_seo']::public.platform_role[]))
)
with check (
  (organization_id is not null and (select public.is_org_member(organization_id, array['owner']::public.org_role[])))
  or (select public.is_platform_role(array['super_admin', 'content_seo']::public.platform_role[]))
);

create policy cms_pages_public on public.cms_pages
for select to anon, authenticated
using (status = 'published');

create policy cms_pages_admin on public.cms_pages
for all to authenticated
using ((select public.is_platform_role(array['super_admin', 'content_seo']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin', 'content_seo']::public.platform_role[])));

create policy seo_landing_pages_public on public.seo_landing_pages
for select to anon, authenticated
using (status = 'published');

create policy seo_landing_pages_admin on public.seo_landing_pages
for all to authenticated
using ((select public.is_platform_role(array['super_admin', 'content_seo']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin', 'content_seo']::public.platform_role[])));

create policy redirects_public on public.redirects
for select to anon, authenticated
using (is_active = true);

create policy redirects_admin on public.redirects
for all to authenticated
using ((select public.is_platform_role(array['super_admin', 'content_seo']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin', 'content_seo']::public.platform_role[])));

create policy feature_flags_read on public.feature_flags
for select to authenticated
using (true);

create policy feature_flags_admin on public.feature_flags
for all to authenticated
using ((select public.is_platform_role(array['super_admin']::public.platform_role[])))
with check ((select public.is_platform_role(array['super_admin']::public.platform_role[])));

create policy system_status_read on public.system_status
for select to authenticated
using ((select public.is_platform_role(array['super_admin', 'support']::public.platform_role[])));

create policy email_logs_read on public.email_logs
for select to authenticated
using (
  user_id = (select auth.uid())
  or (organization_id is not null and (select public.is_org_member(organization_id, array['owner']::public.org_role[])))
  or (select public.is_platform_role(array['super_admin', 'support']::public.platform_role[]))
);

-- Compliance: kein Endnutzer-Schreibzugriff auf Audit/DSA-Admin/Webhooks/E-Rechnungen
create policy moderation_reports_insert on public.moderation_reports
for insert to authenticated
with check (reporter_user_id = (select auth.uid()));

create policy moderation_reports_read on public.moderation_reports
for select to authenticated
using (
  reporter_user_id = (select auth.uid())
  or (select public.is_platform_role(array['super_admin', 'moderator']::public.platform_role[]))
);

create policy dsa_tickets_admin_read on public.dsa_tickets
for select to authenticated
using (
  reporter_user_id = (select auth.uid())
  or (select public.is_platform_role(array['super_admin', 'moderator']::public.platform_role[]))
);

create policy audit_logs_admin_read on public.audit_logs
for select to authenticated
using ((select public.is_platform_role(array['super_admin', 'moderator', 'finance']::public.platform_role[])));

-- Phase 3 bleibt unsichtbar, solange Miete/C2C aus sind
create policy rental_availability_org on public.rental_availability
for select to authenticated
using (
  (select public.is_org_member(organization_id, array['owner']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin']::public.platform_role[]))
);

create policy rental_bookings_org on public.rental_bookings
for select to authenticated
using (
  user_id = (select auth.uid())
  or (select public.is_org_member(organization_id, array['owner']::public.org_role[]))
  or (select public.is_platform_role(array['super_admin']::public.platform_role[]))
);

create policy dac7_records_admin on public.dac7_records
for select to authenticated
using ((select public.is_platform_role(array['super_admin', 'finance']::public.platform_role[])));
