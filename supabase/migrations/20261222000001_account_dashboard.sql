-- Stufe 7: Konto, Suchalert-DOI, Garage-Nebenwerte, Chat-Status

set search_path = public, extensions, pg_catalog;

alter table public.profiles
  add column if not exists phone text,
  add column if not exists street text,
  add column if not exists postal_code text,
  add column if not exists city text,
  add column if not exists notification_prefs jsonb not null default '{}'::jsonb,
  add column if not exists deleted_at timestamptz;

alter table public.saved_searches
  add column if not exists confirm_token text,
  add column if not exists confirmed_at timestamptz;

create unique index if not exists saved_searches_confirm_token_key
  on public.saved_searches (confirm_token)
  where confirm_token is not null;

alter table public.appointments
  add column if not exists kind text not null default 'viewing';

alter table public.appointments
  drop constraint if exists appointments_kind_check;

alter table public.appointments
  add constraint appointments_kind_check
  check (kind in ('viewing', 'test_drive', 'video'));

create table if not exists public.recently_viewed_vehicles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  viewed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint recently_viewed_user_vehicle_unique unique (user_id, vehicle_id)
);

create index if not exists recently_viewed_user_viewed_idx
  on public.recently_viewed_vehicles (user_id, viewed_at desc);

create table if not exists public.financing_scenarios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  vehicle_id uuid references public.vehicles (id) on delete set null,
  price_cents integer,
  down_payment_cents integer,
  term_months integer,
  annual_rate_bps integer,
  monthly_rate_cents integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint financing_scenarios_price_nonneg check (price_cents is null or price_cents >= 0),
  constraint financing_scenarios_down_nonneg check (down_payment_cents is null or down_payment_cents >= 0),
  constraint financing_scenarios_term_positive check (term_months is null or term_months > 0)
);

create index if not exists financing_scenarios_user_idx
  on public.financing_scenarios (user_id, created_at desc);

create table if not exists public.user_blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint user_blocks_unique unique (blocker_id, blocked_user_id),
  constraint user_blocks_not_self check (blocker_id <> blocked_user_id)
);

create index if not exists user_blocks_blocked_idx
  on public.user_blocks (blocked_user_id);

drop trigger if exists set_updated_at on public.recently_viewed_vehicles;
create trigger set_updated_at
before update on public.recently_viewed_vehicles
for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.financing_scenarios;
create trigger set_updated_at
before update on public.financing_scenarios
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, split_part(coalesce(new.email, 'konto'), '@', 1))
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.messages_protect_content()
returns trigger
language plpgsql
as $$
begin
  if new.conversation_id is distinct from old.conversation_id
     or new.sender_user_id is distinct from old.sender_user_id
     or new.body is distinct from old.body
     or new.r2_attachment_key is distinct from old.r2_attachment_key
     or new.created_at is distinct from old.created_at then
    raise exception 'Nachrichteninhalt darf nicht nachträglich geändert werden';
  end if;
  return new;
end;
$$;

drop trigger if exists messages_protect_content on public.messages;
create trigger messages_protect_content
before update on public.messages
for each row execute function public.messages_protect_content();

alter table public.recently_viewed_vehicles enable row level security;
alter table public.recently_viewed_vehicles force row level security;
alter table public.financing_scenarios enable row level security;
alter table public.financing_scenarios force row level security;
alter table public.user_blocks enable row level security;
alter table public.user_blocks force row level security;

revoke all on table public.recently_viewed_vehicles from anon, authenticated, public;
revoke all on table public.financing_scenarios from anon, authenticated, public;
revoke all on table public.user_blocks from anon, authenticated, public;

grant select, insert, update, delete on public.recently_viewed_vehicles to authenticated;
grant select, insert, update, delete on public.financing_scenarios to authenticated;
grant select, insert, delete on public.user_blocks to authenticated;

drop policy if exists recently_viewed_own on public.recently_viewed_vehicles;
create policy recently_viewed_own on public.recently_viewed_vehicles
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists financing_scenarios_own on public.financing_scenarios;
create policy financing_scenarios_own on public.financing_scenarios
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists user_blocks_own on public.user_blocks;
create policy user_blocks_own on public.user_blocks
for all to authenticated
using ((select auth.uid()) = blocker_id)
with check ((select auth.uid()) = blocker_id);

drop policy if exists messages_update_read on public.messages;
create policy messages_update_read on public.messages
for update to authenticated
using (
  exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and (
        c.buyer_user_id = (select auth.uid())
        or public.is_org_member(c.organization_id, array['owner', 'location_manager', 'sales']::public.org_role[])
      )
  )
)
with check (
  exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and (
        c.buyer_user_id = (select auth.uid())
        or public.is_org_member(c.organization_id, array['owner', 'location_manager', 'sales']::public.org_role[])
      )
  )
);

create or replace function public.chat_sender_blocked(p_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.messages m
    join public.user_blocks b
      on (
        (b.blocker_id = (select auth.uid()) and b.blocked_user_id = m.sender_user_id)
        or (b.blocked_user_id = (select auth.uid()) and b.blocker_id = m.sender_user_id)
      )
    where m.conversation_id = p_conversation_id
      and m.sender_user_id is not null
      and m.sender_user_id <> (select auth.uid())
  );
$$;

revoke all on function public.chat_sender_blocked(uuid) from public, anon;
grant execute on function public.chat_sender_blocked(uuid) to authenticated;

drop policy if exists messages_insert on public.messages;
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
      and not public.chat_sender_blocked(c.id)
  )
);

drop policy if exists reviews_insert_verified on public.reviews;
create policy reviews_insert_verified on public.reviews
for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.leads l
    where l.id = reviews.lead_id
      and l.user_id = (select auth.uid())
      and l.organization_id = reviews.organization_id
  )
);

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.messages;
    exception
      when duplicate_object then null;
    end;
  end if;
end $$;
