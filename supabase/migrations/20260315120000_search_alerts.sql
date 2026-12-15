-- Preis- und Neuangebots-Alarme für gespeicherte Suchen sowie Preisalarme auf der Merkliste.

alter table public.saved_searches
  add column if not exists alert_enabled boolean not null default false,
  add column if not exists alert_new_offers boolean not null default true,
  add column if not exists alert_price_drops boolean not null default true,
  add column if not exists last_notified_at timestamptz,
  add column if not exists match_snapshot jsonb not null default '[]'::jsonb;

alter table public.saved_searches
  drop constraint if exists saved_searches_match_snapshot_is_array;

alter table public.saved_searches
  add constraint saved_searches_match_snapshot_is_array
  check (jsonb_typeof(match_snapshot) = 'array');

create index if not exists saved_searches_alert_enabled_idx
  on public.saved_searches (alert_enabled, last_notified_at)
  where alert_enabled;

alter table public.favorites
  add column if not exists last_alerted_price numeric;

create or replace function public.guard_favorite_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.user_id is distinct from old.user_id
     or new.vehicle_id is distinct from old.vehicle_id
     or new.price_at_save is distinct from old.price_at_save
     or new.created_at is distinct from old.created_at then
    raise exception 'Nur Notiz und Alarmpreis eines Merklisteneintrags können geändert werden';
  end if;

  return new;
end;
$$;
