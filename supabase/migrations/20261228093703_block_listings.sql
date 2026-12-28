-- Sperren gemeldeter Inserate: blocked_at setzen genügt. Verkäufer können gesperrte Inserate nicht wieder online stellen.
alter table public.listings add column blocked_at timestamptz;

create function public.listings_block() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.blocked_at is not null and new.status = 'active' then new.status := 'paused'; end if;
  return new;
end $$;
create trigger listings_block before update on public.listings
  for each row execute function public.listings_block();

create or replace function public.listing_problem(p_listing uuid, p_user uuid) returns text
language plpgsql stable security definer set search_path = '' as $$
declare l public.listings; d public.dealers;
begin
  select * into l from public.listings where id = p_listing and owner_id = p_user;
  if not found then return 'not_found'; end if;
  if l.blocked_at is not null then return 'blocked'; end if;
  if l.category is null or l.make = '' or l.model = '' or l.title = '' or l.price is null or l.gvw_kg is null
     or l.sleeps is null or l.length_cm is null or (l.condition = 'gebraucht' and l.first_registration is null) then
    return 'incomplete';
  end if;
  if l.lat is null then return 'unknown_postal_code'; end if;
  if not exists (select 1 from public.listing_media where listing_id = p_listing and kind = 'image') then return 'image_required'; end if;
  if l.dealer_id is not null then
    select * into d from public.dealers where id = l.dealer_id;
    if d.legal_name = '' or d.street = '' or d.postal_code = '' or d.city = '' or d.email = '' or d.phone = '' then
      return 'imprint_required';
    end if;
  end if;
  return null;
end $$;

revoke execute on function public.listings_block() from public, anon, authenticated;
