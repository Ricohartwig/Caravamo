-- Stufe 5: serverseitige Fahrzeugsuche mit Facetten, Umkreis und Routenkorridor

set search_path = public, extensions, pg_catalog;

create or replace function public.search_filter_text(filters jsonb, key text)
returns text
language sql
immutable
as $$
  select nullif(filters ->> key, '');
$$;

create or replace function public.search_filter_numeric(filters jsonb, key text)
returns numeric
language sql
immutable
as $$
  select nullif(filters ->> key, '')::numeric;
$$;

create or replace function public.search_filter_bool(filters jsonb, key text)
returns boolean
language sql
immutable
as $$
  select coalesce((filters ->> key) in ('true', '1', 'on'), false);
$$;

create or replace function public.search_resolve_point(query text)
returns geography
language sql
stable
as $$
  select coalesce(
    (
      select l.geo_point
      from public.locations l
      where l.geo_point is not null
        and (
          l.postal_code = query
          or l.postal_code like query || '%'
          or lower(l.city) = lower(query)
        )
      order by case when l.postal_code = query then 0 else 1 end
      limit 1
    ),
    (
      select v.geo_point
      from public.vehicles v
      join public.locations l on l.id = v.location_id
      where v.geo_point is not null
        and v.status in ('active', 'sold')
        and (
          l.postal_code = query
          or lower(l.city) = lower(query)
        )
      limit 1
    )
  );
$$;

create or replace function public.search_vehicles(
  filters jsonb default '{}'::jsonb,
  sort_key text default 'relevance',
  page integer default 1,
  page_size integer default 24
)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, extensions, pg_catalog
as $$
declare
  v_page integer := greatest(coalesce(page, 1), 1);
  v_size integer := least(greatest(coalesce(page_size, 24), 1), 48);
  v_sort text := coalesce(nullif(sort_key, ''), 'relevance');
  v_category text := public.search_filter_text(filters, 'category');
  v_zip text := public.search_filter_text(filters, 'zip');
  v_radius numeric := public.search_filter_numeric(filters, 'radius');
  v_from text := public.search_filter_text(filters, 'routeFrom');
  v_to text := public.search_filter_text(filters, 'routeTo');
  v_corridor numeric := public.search_filter_numeric(filters, 'corridor');
  v_origin geography;
  v_dest geography;
  v_line geography;
  v_total integer;
  v_items jsonb;
  v_facets jsonb;
begin
  if v_category = 'caravan' then
    v_sort := case when v_sort = 'km_asc' then 'relevance' else v_sort end;
  end if;

  if v_radius is not null then
    v_radius := least(500, greatest(10, v_radius));
  end if;
  if v_corridor is not null then
    v_corridor := least(500, greatest(10, v_corridor));
  end if;

  if v_zip is not null then
    v_origin := public.search_resolve_point(v_zip);
  end if;
  if v_from is not null and v_to is not null then
    v_origin := coalesce(public.search_resolve_point(v_from), v_origin);
    v_dest := public.search_resolve_point(v_to);
    if v_origin is not null and v_dest is not null then
      v_line := extensions.st_makeline(v_origin::geometry, v_dest::geometry)::geography;
    end if;
  end if;

  drop table if exists search_hits;
  create temp table search_hits on commit drop as
  with base as (
    select
      v.id,
      v.organization_id,
      v.slug,
      v.category,
      v.offer_type,
      v.status,
      v.condition,
      v.make,
      v.series,
      v.model,
      v.title,
      v.price_cents,
      v.previous_price_cents,
      v.discount_percent,
      v.monthly_rate_cents,
      v.vat_mode,
      v.first_registration,
      v.model_year,
      v.owners_count,
      v.is_ex_rental,
      v.service_book,
      v.accident_status,
      v.hail_damage,
      v.moisture_damage,
      v.available_from,
      v.length_cm,
      v.width_cm,
      v.height_cm,
      v.interior_height_cm,
      v.gvw_kg,
      v.mass_in_running_order_kg,
      v.weighed_actual_kg,
      v.uprating_possible,
      v.downrating_3500_possible,
      v.sleeps,
      v.bed_types,
      v.min_bed_length_cm,
      v.requires_dinette_conversion,
      v.bath_type,
      v.wc_type,
      v.fridge_type,
      v.fridge_volume_l,
      v.g607_valid_until,
      v.damp_test_valid_until,
      v.warranty_months,
      v.published_at,
      v.quality_score,
      v.geo_point,
      l.city,
      l.postal_code,
      l.state,
      l.country,
      o.name as dealer_name,
      o.slug as dealer_slug,
      o.trust_badge,
      o.org_type,
      o.rating_avg,
      o.rating_count,
      l.services as location_services,
      ms.body_type,
      ms.chassis_brand,
      ms.engine_power_kw,
      ms.engine_displacement_ccm,
      ms.fuel_type,
      ms.drivetrain,
      ms.transmission,
      ms.timing_drive,
      ms.mileage_km,
      ms.emission_class,
      ms.env_badge,
      ms.belt_seats,
      ms.isofix_count,
      ms.tow_capacity_braked_kg,
      ms.gsr2_flags,
      ms.garage_door_height_cm,
      ms.garage_load_kg,
      cs.caravan_type,
      cs.axles,
      cs.body_length_cm,
      cs.total_length_cm,
      cs.awning_length_cm,
      cs.nose_weight_kg,
      cs.tempo_100,
      cs.anti_sway,
      cs.atc_control,
      cs.mover_type,
      cs.grp_roof,
      cs.grp_walls,
      cs.included_awning,
      cs.has_round_seating,
      case
        when v.geo_point is not null and v_origin is not null
          then extensions.st_distance(v.geo_point, v_origin) / 1000.0
        else null
      end as distance_km,
      (
        select coalesce(jsonb_agg(jsonb_build_object(
          'thumb', m.r2_key_thumb,
          'card', m.r2_key_card,
          'full', m.r2_key_full,
          'alt', m.alt_text,
          'floorplan', coalesce(m.alt_text, '') ilike '%grundriss%'
        ) order by m.is_primary desc, m.sort_order), '[]'::jsonb)
        from public.vehicle_media m
        where m.vehicle_id = v.id
      ) as media,
      (
        select coalesce(array_agg(f.code), '{}')
        from public.vehicle_features vf
        join public.features f on f.id = vf.feature_id
        where vf.vehicle_id = v.id
      ) as feature_codes
    from public.vehicles v
    left join public.locations l on l.id = v.location_id
    left join public.organizations o on o.id = v.organization_id
    left join public.motorhome_specs ms on ms.vehicle_id = v.id
    left join public.caravan_specs cs on cs.vehicle_id = v.id
    where v.status in ('active', 'sold')
  ),
  filtered as (
    select *
    from base b
    where (public.search_filter_text(filters, 'offer') is null or b.offer_type::text = public.search_filter_text(filters, 'offer'))
      and (v_category is null or b.category::text = v_category)
      and (public.search_filter_text(filters, 'body') is null or b.body_type = public.search_filter_text(filters, 'body'))
      and (public.search_filter_text(filters, 'caravanType') is null or b.caravan_type = public.search_filter_text(filters, 'caravanType'))
      and (public.search_filter_text(filters, 'make') is null or lower(b.make) = lower(public.search_filter_text(filters, 'make')))
      and (public.search_filter_text(filters, 'series') is null or lower(b.series) = lower(public.search_filter_text(filters, 'series')))
      and (public.search_filter_text(filters, 'city') is null or lower(b.city) = lower(public.search_filter_text(filters, 'city')))
      and (public.search_filter_text(filters, 'state') is null or lower(b.state) = lower(public.search_filter_text(filters, 'state')))
      and (public.search_filter_text(filters, 'country') is null or lower(b.country) = lower(public.search_filter_text(filters, 'country')))
      and (public.search_filter_text(filters, 'slug') is null or b.slug = public.search_filter_text(filters, 'slug'))
      and (public.search_filter_numeric(filters, 'minPrice') is null or b.price_cents >= public.search_filter_numeric(filters, 'minPrice') * 100)
      and (public.search_filter_numeric(filters, 'maxPrice') is null or b.price_cents <= public.search_filter_numeric(filters, 'maxPrice') * 100)
      and (public.search_filter_numeric(filters, 'maxRate') is null or b.monthly_rate_cents <= public.search_filter_numeric(filters, 'maxRate') * 100)
      and (not public.search_filter_bool(filters, 'reduced') or (b.previous_price_cents is not null and b.price_cents is not null and b.previous_price_cents > b.price_cents))
      and (public.search_filter_numeric(filters, 'minDiscount') is null or coalesce(b.discount_percent, 0) >= public.search_filter_numeric(filters, 'minDiscount'))
      and (public.search_filter_text(filters, 'vat') is null or b.vat_mode::text = public.search_filter_text(filters, 'vat'))
      and (public.search_filter_text(filters, 'condition') is null or b.condition = public.search_filter_text(filters, 'condition'))
      and (public.search_filter_numeric(filters, 'modelYear') is null or b.model_year = public.search_filter_numeric(filters, 'modelYear'))
      and (public.search_filter_numeric(filters, 'yearFrom') is null or coalesce(b.model_year, extract(year from b.first_registration)::int) >= public.search_filter_numeric(filters, 'yearFrom'))
      and (public.search_filter_numeric(filters, 'yearTo') is null or coalesce(b.model_year, extract(year from b.first_registration)::int) <= public.search_filter_numeric(filters, 'yearTo'))
      and (
        public.search_filter_numeric(filters, 'maxAge') is null
        or coalesce(b.model_year, extract(year from b.first_registration)::int) >= extract(year from now())::int - public.search_filter_numeric(filters, 'maxAge')
      )
      and (
        not public.search_filter_bool(filters, 'max15')
        or coalesce(b.model_year, extract(year from b.first_registration)::int) >= extract(year from now())::int - 15
      )
      and (
        b.category = 'caravan'
        or (
          (public.search_filter_numeric(filters, 'maxKm') is null or b.mileage_km <= public.search_filter_numeric(filters, 'maxKm'))
          and (public.search_filter_numeric(filters, 'minKm') is null or b.mileage_km >= public.search_filter_numeric(filters, 'minKm'))
        )
      )
      and (
        b.category <> 'caravan'
        or (
          public.search_filter_numeric(filters, 'maxKm') is null
          and public.search_filter_numeric(filters, 'minKm') is null
          and public.search_filter_numeric(filters, 'minKw') is null
          and public.search_filter_numeric(filters, 'maxKw') is null
          and public.search_filter_numeric(filters, 'minPs') is null
          and public.search_filter_numeric(filters, 'maxPs') is null
          and public.search_filter_text(filters, 'fuel') is null
          and public.search_filter_text(filters, 'transmission') is null
          and public.search_filter_text(filters, 'drivetrain') is null
          and public.search_filter_text(filters, 'chassis') is null
        )
      )
      and (public.search_filter_numeric(filters, 'maxOwners') is null or b.owners_count <= public.search_filter_numeric(filters, 'maxOwners'))
      and (not public.search_filter_bool(filters, 'serviceBook') or b.service_book is true)
      and (not public.search_filter_bool(filters, 'accidentFree') or coalesce(b.accident_status, 'none') in ('none', 'accident_free', 'unfallfrei'))
      and (not public.search_filter_bool(filters, 'noHail') or b.hail_damage is not true)
      and (not public.search_filter_bool(filters, 'noMoisture') or b.moisture_damage is not true)
      and (not public.search_filter_bool(filters, 'available') or b.available_from is null or b.available_from <= current_date)
      and (public.search_filter_numeric(filters, 'maxLength') is null or b.length_cm <= public.search_filter_numeric(filters, 'maxLength'))
      and (public.search_filter_numeric(filters, 'maxWidth') is null or b.width_cm <= public.search_filter_numeric(filters, 'maxWidth'))
      and (public.search_filter_numeric(filters, 'maxHeight') is null or b.height_cm <= public.search_filter_numeric(filters, 'maxHeight'))
      and (public.search_filter_numeric(filters, 'minInterior') is null or b.interior_height_cm >= public.search_filter_numeric(filters, 'minInterior'))
      and (public.search_filter_numeric(filters, 'maxGvw') is null or b.gvw_kg <= public.search_filter_numeric(filters, 'maxGvw'))
      and (
        public.search_filter_numeric(filters, 'minPayload') is null
        or (b.gvw_kg - coalesce(b.weighed_actual_kg, b.mass_in_running_order_kg, b.gvw_kg)) >= public.search_filter_numeric(filters, 'minPayload')
      )
      and (not public.search_filter_bool(filters, 'weighed') or b.weighed_actual_kg is not null)
      and (not public.search_filter_bool(filters, 'uprating') or b.uprating_possible is true)
      and (not public.search_filter_bool(filters, 'downrating') or b.downrating_3500_possible is true)
      and (public.search_filter_numeric(filters, 'sleeps') is null or b.sleeps >= public.search_filter_numeric(filters, 'sleeps'))
      and (public.search_filter_numeric(filters, 'maxSleeps') is null or b.sleeps <= public.search_filter_numeric(filters, 'maxSleeps'))
      and (public.search_filter_numeric(filters, 'minBelts') is null or coalesce(b.belt_seats, b.sleeps) >= public.search_filter_numeric(filters, 'minBelts'))
      and (not public.search_filter_bool(filters, 'isofix') or coalesce(b.isofix_count, 0) > 0 or 'isofix' = any(b.feature_codes))
      and (not public.search_filter_bool(filters, 'noConversion') or b.requires_dinette_conversion is not true)
      and (public.search_filter_text(filters, 'beds') is null or public.search_filter_text(filters, 'beds') = any(b.bed_types))
      and (public.search_filter_numeric(filters, 'minBedLength') is null or b.min_bed_length_cm >= public.search_filter_numeric(filters, 'minBedLength'))
      and (public.search_filter_text(filters, 'bath') is null or b.bath_type = public.search_filter_text(filters, 'bath'))
      and (public.search_filter_text(filters, 'wc') is null or b.wc_type = public.search_filter_text(filters, 'wc'))
      and (public.search_filter_text(filters, 'fridge') is null or b.fridge_type = public.search_filter_text(filters, 'fridge'))
      and (public.search_filter_numeric(filters, 'minFridge') is null or b.fridge_volume_l >= public.search_filter_numeric(filters, 'minFridge'))
      and (v_category = 'caravan' or public.search_filter_text(filters, 'chassis') is null or b.chassis_brand = public.search_filter_text(filters, 'chassis'))
      and (v_category = 'caravan' or public.search_filter_text(filters, 'drivetrain') is null or b.drivetrain = public.search_filter_text(filters, 'drivetrain'))
      and (v_category = 'caravan' or public.search_filter_text(filters, 'fuel') is null or b.fuel_type = public.search_filter_text(filters, 'fuel'))
      and (v_category = 'caravan' or public.search_filter_text(filters, 'emission') is null or b.emission_class = public.search_filter_text(filters, 'emission'))
      and (v_category = 'caravan' or public.search_filter_text(filters, 'badge') is null or b.env_badge = public.search_filter_text(filters, 'badge'))
      and (v_category = 'caravan' or public.search_filter_text(filters, 'transmission') is null or b.transmission = public.search_filter_text(filters, 'transmission'))
      and (v_category = 'caravan' or public.search_filter_text(filters, 'timing') is null or b.timing_drive = public.search_filter_text(filters, 'timing'))
      and (v_category = 'caravan' or public.search_filter_numeric(filters, 'minKw') is null or b.engine_power_kw >= public.search_filter_numeric(filters, 'minKw'))
      and (v_category = 'caravan' or public.search_filter_numeric(filters, 'maxKw') is null or b.engine_power_kw <= public.search_filter_numeric(filters, 'maxKw'))
      and (v_category = 'caravan' or public.search_filter_numeric(filters, 'minCcm') is null or b.engine_displacement_ccm >= public.search_filter_numeric(filters, 'minCcm'))
      and (v_category = 'caravan' or public.search_filter_numeric(filters, 'maxCcm') is null or b.engine_displacement_ccm <= public.search_filter_numeric(filters, 'maxCcm'))
      and (v_category = 'caravan' or public.search_filter_numeric(filters, 'minPs') is null or (b.engine_power_kw * 1.35962) >= public.search_filter_numeric(filters, 'minPs'))
      and (v_category = 'caravan' or public.search_filter_numeric(filters, 'maxPs') is null or (b.engine_power_kw * 1.35962) <= public.search_filter_numeric(filters, 'maxPs'))
      and (public.search_filter_numeric(filters, 'minBodyLength') is null or coalesce(b.body_length_cm, b.length_cm) >= public.search_filter_numeric(filters, 'minBodyLength'))
      and (public.search_filter_numeric(filters, 'maxTotalLength') is null or coalesce(b.total_length_cm, b.length_cm) <= public.search_filter_numeric(filters, 'maxTotalLength'))
      and (
        public.search_filter_text(filters, 'license') is null
        or (
          b.category = 'caravan'
          and (
            public.search_filter_text(filters, 'license') in ('B96', 'BE')
            or (public.search_filter_text(filters, 'license') = 'B' and coalesce(b.gvw_kg, 0) <= 3500)
          )
        )
        or (
          b.category <> 'caravan'
          and (
            (public.search_filter_text(filters, 'license') = 'B' and b.gvw_kg <= 3500)
            or (public.search_filter_text(filters, 'license') = 'B9602' and b.gvw_kg <= 4250)
            or (public.search_filter_text(filters, 'license') = 'C1' and b.gvw_kg <= 7500)
            or (public.search_filter_text(filters, 'license') = 'C')
            or (public.search_filter_text(filters, 'license') = '3' and b.gvw_kg <= 7500)
          )
        )
      )
      and (public.search_filter_numeric(filters, 'solarMin') is null or 'solar' = any(b.feature_codes))
      and (public.search_filter_numeric(filters, 'batteryMin') is null or 'lithium' = any(b.feature_codes))
      and (
        public.search_filter_text(filters, 'heating') is null
        or (public.search_filter_text(filters, 'heating') = 'gas' and 'gasheizung' = any(b.feature_codes))
        or (public.search_filter_text(filters, 'heating') = 'diesel' and 'dieselheizung' = any(b.feature_codes))
        or (public.search_filter_text(filters, 'heating') = 'alde' and 'warmwasser_alde' = any(b.feature_codes))
        or (public.search_filter_text(filters, 'heating') = 'klima' and 'klima' = any(b.feature_codes))
      )
      and (not public.search_filter_bool(filters, 'winter') or b.feature_codes && array['doppelboden', 'dieselheizung', 'warmwasser_alde'])
      and (not public.search_filter_bool(filters, 'inverter') or 'wechselrichter' = any(b.feature_codes))
      and (not public.search_filter_bool(filters, 'dealerContract') or b.org_type in ('dealer', 'hybrid'))
      and (public.search_filter_text(filters, 'service') is null or public.search_filter_text(filters, 'service') = any(coalesce(b.location_services, '{}')))
      and (public.search_filter_numeric(filters, 'axles') is null or b.axles = public.search_filter_numeric(filters, 'axles'))
      and (not public.search_filter_bool(filters, 'tempo100') or b.tempo_100 is true)
      and (not public.search_filter_bool(filters, 'aks') or b.anti_sway is true)
      and (not public.search_filter_bool(filters, 'atc') or b.atc_control is true)
      and (not public.search_filter_bool(filters, 'mover') or b.mover_type is not null)
      and (not public.search_filter_bool(filters, 'grpRoof') or b.grp_roof is true)
      and (not public.search_filter_bool(filters, 'grpWalls') or b.grp_walls is true)
      and (not public.search_filter_bool(filters, 'awning') or b.included_awning is true)
      and (public.search_filter_numeric(filters, 'minAwning') is null or b.awning_length_cm >= public.search_filter_numeric(filters, 'minAwning'))
      and (public.search_filter_numeric(filters, 'maxNose') is null or b.nose_weight_kg <= public.search_filter_numeric(filters, 'maxNose'))
      and (public.search_filter_numeric(filters, 'minTow') is null or b.tow_capacity_braked_kg >= public.search_filter_numeric(filters, 'minTow'))
      and (not public.search_filter_bool(filters, 'g607') or b.g607_valid_until >= current_date)
      and (not public.search_filter_bool(filters, 'dampTest') or b.damp_test_valid_until >= current_date)
      and (not public.search_filter_bool(filters, 'dealerTrust') or b.trust_badge = 'trusted')
      and (public.search_filter_numeric(filters, 'minRating') is null or coalesce(b.rating_avg, 0) >= public.search_filter_numeric(filters, 'minRating'))
      and (not public.search_filter_bool(filters, 'warranty') or coalesce(b.warranty_months, 0) > 0)
      and (
        public.search_filter_text(filters, 'profil') is null
        or (public.search_filter_text(filters, 'profil') = 'paar' and b.sleeps between 1 and 2)
        or (public.search_filter_text(filters, 'profil') = 'familie' and b.sleeps >= 4)
        or (public.search_filter_text(filters, 'profil') = 'hund' and b.sleeps >= 4)
        or (public.search_filter_text(filters, 'profil') = 'autark' and b.feature_codes && array['solar', 'lithium', 'wechselrichter'])
        or (public.search_filter_text(filters, 'profil') = 'winter' and b.feature_codes && array['dieselheizung', 'doppelboden', 'warmwasser_alde', 'gasheizung'])
        or (public.search_filter_text(filters, 'profil') = 'bike' and (b.feature_codes && array['fahrradtraeger', 'heckgarage', 'mover'] or b.mover_type is not null))
      )
      and (
        filters -> 'features' is null
        or filters -> 'features' = '[]'::jsonb
        or b.feature_codes @> array(select jsonb_array_elements_text(filters -> 'features'))
      )
      and (
        filters -> 'equipment' is null
        or filters -> 'equipment' = '[]'::jsonb
        or b.feature_codes @> array(select jsonb_array_elements_text(filters -> 'equipment'))
      )
      and (
        filters -> 'exclude' is null
        or not (
          ('ohne_hubbett' = any(array(select jsonb_array_elements_text(coalesce(filters -> 'exclude', '[]'::jsonb)))) and ('hubbett' = any(b.bed_types) or 'hubbett' = any(b.feature_codes)))
          or ('kein_mietruecklaeufer' = any(array(select jsonb_array_elements_text(coalesce(filters -> 'exclude', '[]'::jsonb)))) and b.is_ex_rental)
          or ('keine_querbetten' = any(array(select jsonb_array_elements_text(coalesce(filters -> 'exclude', '[]'::jsonb)))) and ('querbett' = any(b.bed_types) or 'doppelbett_quer' = any(b.bed_types)))
        )
      )
      and (
        v_zip is null
        or (
          v_origin is not null
          and b.geo_point is not null
          and extensions.st_dwithin(b.geo_point, v_origin, coalesce(v_radius, 50) * 1000)
        )
        or (
          v_origin is null
          and b.postal_code like v_zip || '%'
        )
      )
      and (
        v_line is null
        or (
          b.geo_point is not null
          and extensions.st_dwithin(b.geo_point, v_line, coalesce(v_corridor, 25) * 1000)
        )
      )
  )
  select * from filtered;

  select count(*) into v_total from search_hits;

  select coalesce(jsonb_agg(item), '[]'::jsonb)
  into v_items
  from (
    select (
      to_jsonb(f) - 'geo_point' - 'feature_codes'
      || jsonb_build_object(
        'payload_kg', f.gvw_kg - coalesce(f.weighed_actual_kg, f.mass_in_running_order_kg),
        'lat', case when f.geo_point is null then null else extensions.st_y(f.geo_point::geometry) end,
        'lng', case when f.geo_point is null then null else extensions.st_x(f.geo_point::geometry) end,
        'feature_codes', to_jsonb(f.feature_codes),
        'quality_score', f.quality_score,
        'market_peer_count', (
          select count(*)
          from public.vehicles peer
          where peer.status in ('active', 'sold')
            and peer.category = f.category
            and peer.make = f.make
            and peer.price_cents is not null
        ),
        'market_avg_cents', (
          select round(avg(peer.price_cents))
          from public.vehicles peer
          where peer.status in ('active', 'sold')
            and peer.category = f.category
            and peer.make = f.make
            and peer.price_cents is not null
        ),
        'license_hint', case
          when f.category = 'caravan' then 'B / B96 / BE'
          when f.gvw_kg is null then null
          when f.gvw_kg <= 3500 then 'B'
          when f.gvw_kg <= 4250 then 'C1 · 96.02 in DE noch nicht gültig'
          when f.gvw_kg <= 7500 then 'C1'
          else 'C'
        end
      )
      || case
        when f.category = 'caravan' then jsonb_build_object(
          'mileage_km', null,
          'engine_power_kw', null,
          'engine_displacement_ccm', null,
          'fuel_type', null,
          'drivetrain', null,
          'transmission', null,
          'timing_drive', null,
          'emission_class', null,
          'env_badge', null,
          'chassis_brand', null,
          'body_type', null,
          'belt_seats', null
        )
        else '{}'::jsonb
      end
    ) as item
    from search_hits f
    order by
      case when v_sort = 'price_asc' then f.price_cents end asc nulls last,
      case when v_sort = 'price_desc' then f.price_cents end desc nulls last,
      case when v_sort = 'newest' then f.published_at end desc nulls last,
      case when v_sort = 'km_asc' and f.category <> 'caravan' then f.mileage_km end asc nulls last,
      case when v_sort = 'year_desc' then f.model_year end desc nulls last,
      case when v_sort = 'distance_asc' then f.distance_km end asc nulls last,
      case when v_sort = 'length_asc' then f.length_cm end asc nulls last,
      case when v_sort = 'payload_desc' then f.gvw_kg - coalesce(f.weighed_actual_kg, f.mass_in_running_order_kg) end desc nulls last,
      case when v_sort = 'sleeps_desc' then f.sleeps end desc nulls last,
      case when v_sort = 'gvw_asc' then f.gvw_kg end asc nulls last,
      case when v_sort = 'discount_desc' then f.discount_percent end desc nulls last,
      f.quality_score desc,
      f.published_at desc nulls last
    offset (v_page - 1) * v_size
    limit v_size
  ) page_rows;

  select jsonb_build_object(
    'category', coalesce((select jsonb_object_agg(category, cnt) from (select category::text, count(*) cnt from search_hits group by 1) s), '{}'::jsonb),
    'offer', coalesce((select jsonb_object_agg(offer_type, cnt) from (select offer_type::text, count(*) cnt from search_hits group by 1) s), '{}'::jsonb),
    'make', coalesce((select jsonb_object_agg(make, cnt) from (select make, count(*) cnt from search_hits where make is not null group by 1) s), '{}'::jsonb),
    'body', coalesce((select jsonb_object_agg(body_type, cnt) from (select body_type, count(*) cnt from search_hits where body_type is not null group by 1) s), '{}'::jsonb),
    'caravanType', coalesce((select jsonb_object_agg(caravan_type, cnt) from (select caravan_type, count(*) cnt from search_hits where caravan_type is not null group by 1) s), '{}'::jsonb),
    'city', coalesce((select jsonb_object_agg(city, cnt) from (select city, count(*) cnt from search_hits where city is not null group by 1) s), '{}'::jsonb),
    'series', coalesce((select jsonb_object_agg(series, cnt) from (select series, count(*) cnt from search_hits where series is not null group by 1) s), '{}'::jsonb),
    'condition', coalesce((select jsonb_object_agg(condition, cnt) from (select condition, count(*) cnt from search_hits where condition is not null group by 1) s), '{}'::jsonb),
    'vat', coalesce((select jsonb_object_agg(vat_mode, cnt) from (select vat_mode::text, count(*) cnt from search_hits where vat_mode is not null group by 1) s), '{}'::jsonb),
    'fuel', coalesce((select jsonb_object_agg(fuel_type, cnt) from (select fuel_type, count(*) cnt from search_hits where fuel_type is not null and category <> 'caravan' group by 1) s), '{}'::jsonb)
  )
  into v_facets;

  return jsonb_build_object(
    'total', v_total,
    'page', v_page,
    'pageSize', v_size,
    'items', coalesce(v_items, '[]'::jsonb),
    'facets', coalesce(v_facets, '{}'::jsonb),
    'route', case
      when v_line is null then null
      else jsonb_build_object(
        'from', jsonb_build_object('lat', extensions.st_y(v_origin::geometry), 'lng', extensions.st_x(v_origin::geometry)),
        'to', jsonb_build_object('lat', extensions.st_y(v_dest::geometry), 'lng', extensions.st_x(v_dest::geometry)),
        'corridorKm', coalesce(v_corridor, 25)
      )
    end
  );
end;
$$;

revoke all on function public.search_vehicles(jsonb, text, integer, integer) from public;
grant execute on function public.search_vehicles(jsonb, text, integer, integer) to anon, authenticated;
grant execute on function public.search_resolve_point(text) to anon, authenticated;
grant execute on function public.search_filter_text(jsonb, text) to anon, authenticated;
grant execute on function public.search_filter_numeric(jsonb, text) to anon, authenticated;
grant execute on function public.search_filter_bool(jsonb, text) to anon, authenticated;
