-- Marken mit Anzahl. Als Funktion, weil die API höchstens 1.000 Zeilen auf einmal liefert.
create function public.listing_makes() returns table (make text, count bigint)
language sql stable set search_path = '' as $$
  select min(l.make), count(*) from public.listings l
  where l.status = 'active' and (l.expires_at is null or l.expires_at > now())
  group by lower(l.make) order by lower(min(l.make))
$$;
revoke execute on function public.listing_makes() from public;
grant execute on function public.listing_makes() to anon, authenticated, service_role;
