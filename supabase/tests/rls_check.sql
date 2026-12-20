-- RLS-Checks für Caravamo Stufe 2
-- Ausführung als DB-Owner/Superuser. Setzt Rollen anon/authenticated und JWT-Claims.

\set ON_ERROR_STOP on

do $$
declare
  draft_count integer;
  kybc_failed boolean := false;
  dealer_a_leads integer;
  dealer_a_foreign_vehicles integer;
  dealer_b_leads integer;
  audit_update_failed boolean := false;
  audit_delete_failed boolean := false;
  org_a uuid := '00000000-0000-4000-8000-000000000101';
  org_b uuid := '00000000-0000-4000-8000-000000000102';
  user_a uuid := '00000000-0000-4000-8000-000000000001';
  user_b uuid := '00000000-0000-4000-8000-000000000002';
  buyer_a uuid := '00000000-0000-4000-8000-000000000006';
  buyer_b uuid := '00000000-0000-4000-8000-000000000010';
  seen integer;
  changed integer;
begin
  -- (a) anon sieht keine draft-Fahrzeuge
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('request.jwt.claim.role', 'anon', true);
  set local role anon;

  select count(*) into draft_count
  from public.vehicles
  where status = 'draft';

  if draft_count <> 0 then
    raise exception 'RLS (a) fehlgeschlagen: anon sieht % draft-Fahrzeuge', draft_count;
  end if;

  begin
    perform kybc_status from public.organizations limit 1;
    kybc_failed := false;
  exception
    when insufficient_privilege then
      kybc_failed := true;
    when undefined_column then
      kybc_failed := true;
  end;

  if not kybc_failed then
    raise exception 'RLS (a) fehlgeschlagen: anon konnte KYBC-Felder lesen';
  end if;

  reset role;

  -- (b) Händler A sieht keine Leads/Fahrzeuge von Händler B
  perform set_config('request.jwt.claim.sub', user_a::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('request.jwt.claims', json_build_object('sub', user_a, 'role', 'authenticated')::text, true);
  set local role authenticated;

  select count(*) into dealer_a_leads
  from public.leads
  where organization_id = org_b;

  select count(*) into dealer_a_foreign_vehicles
  from public.vehicles
  where organization_id = org_b
    and status not in ('active', 'sold');

  if dealer_a_leads <> 0 then
    raise exception 'RLS (b) fehlgeschlagen: Händler A sieht % Leads von Händler B', dealer_a_leads;
  end if;

  -- Drafts von B dürfen für A unsichtbar sein; aktive Angebote von B sind öffentlich lesbar.
  -- Zusätzlich: A darf interne Entwürfe von B nicht sehen.
  if dealer_a_foreign_vehicles <> 0 then
    raise exception 'RLS (b) fehlgeschlagen: Händler A sieht interne Fahrzeuge von Händler B';
  end if;

  -- A muss eigene Leads sehen
  if (select count(*) from public.leads where organization_id = org_a) < 1 then
    raise exception 'RLS (b) fehlgeschlagen: Händler A sieht eigene Leads nicht';
  end if;

  reset role;

  perform set_config('request.jwt.claim.sub', user_b::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', user_b, 'role', 'authenticated')::text, true);
  set local role authenticated;

  select count(*) into dealer_b_leads
  from public.leads
  where organization_id = org_a;

  if dealer_b_leads <> 0 then
    raise exception 'RLS (b) fehlgeschlagen: Händler B sieht % Leads von Händler A', dealer_b_leads;
  end if;

  reset role;

  -- (c) audit_logs verbietet UPDATE/DELETE, auch für Owner/Superuser-Session nach Rollenwechsel
  begin
    update public.audit_logs set action = 'tamper' where id = '00000000-0000-4000-8000-000000000920';
    audit_update_failed := false;
  exception
    when others then
      audit_update_failed := true;
  end;

  begin
    delete from public.audit_logs where id = '00000000-0000-4000-8000-000000000920';
    audit_delete_failed := false;
  exception
    when others then
      audit_delete_failed := true;
  end;

  if not audit_update_failed then
    raise exception 'RLS (c) fehlgeschlagen: audit_logs UPDATE war möglich';
  end if;
  if not audit_delete_failed then
    raise exception 'RLS (c) fehlgeschlagen: audit_logs DELETE war möglich';
  end if;

  -- (d) Käufer A sieht und ändert weder Merkliste, Garage noch Chat von Käufer B
  perform set_config('request.jwt.claim.sub', buyer_a::text, true);
    perform set_config('request.jwt.claim.role', 'authenticated', true);
    perform set_config('request.jwt.claims', json_build_object('sub', buyer_a, 'role', 'authenticated')::text, true);
    set local role authenticated;

    select count(*) into seen from public.saved_vehicles where user_id = buyer_b;
    if seen <> 0 then
      raise exception 'RLS (d) fehlgeschlagen: Käufer A sieht % Merklisten-Zeilen von Käufer B', seen;
    end if;

    update public.saved_vehicles set note = 'fremd' where user_id = buyer_b;
    get diagnostics changed = row_count;
    if changed <> 0 then
      raise exception 'RLS (d) fehlgeschlagen: Käufer A hat die Merkliste von Käufer B geändert';
    end if;

    select count(*) into seen from public.user_garages where user_id = buyer_b;
    if seen <> 0 then
      raise exception 'RLS (d) fehlgeschlagen: Käufer A sieht die Garage von Käufer B';
    end if;

    update public.user_garages set name = 'fremd' where user_id = buyer_b;
    get diagnostics changed = row_count;
    if changed <> 0 then
      raise exception 'RLS (d) fehlgeschlagen: Käufer A hat die Garage von Käufer B geändert';
    end if;

    select count(*) into seen from public.conversations where buyer_user_id = buyer_b;
    if seen <> 0 then
      raise exception 'RLS (d) fehlgeschlagen: Käufer A sieht Chat-Threads von Käufer B';
    end if;

    select count(*) into seen
    from public.messages
    where conversation_id = '00000000-0000-4000-8000-000000000712';
    if seen <> 0 then
      raise exception 'RLS (d) fehlgeschlagen: Käufer A liest Nachrichten von Käufer B';
    end if;

    begin
      insert into public.messages (conversation_id, sender_user_id, body)
      values ('00000000-0000-4000-8000-000000000712', buyer_a, 'unerlaubt');
      raise exception 'RLS (d) fehlgeschlagen: Käufer A konnte in den Chat von Käufer B schreiben';
    exception
      when insufficient_privilege then null;
      when check_violation then null;
    end;

  reset role;

  insert into public.listing_events (organization_id, vehicle_id, event_type)
  select org_b, id, 'impression' from public.vehicles where organization_id = org_b limit 1;

  perform set_config('request.jwt.claim.sub', user_a::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  set local role authenticated;

  select count(*) into seen
  from public.listing_events
  where organization_id = org_b;
  if seen <> 0 then
    raise exception 'RLS (e) fehlgeschlagen: Händler A sieht Listing-Events von Händler B';
  end if;

  reset role;

  raise notice 'RLS-Checks a/b/c/d/e bestanden';
end $$;
