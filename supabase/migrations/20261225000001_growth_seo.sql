-- Stufe 10: GVA-Diagnose, Feedback, Embedding-Suche, Ratgeber und SEO-Landingpages

create table if not exists public.gva_validation_reports (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations (id) on delete cascade,
  vehicle_id uuid references public.vehicles (id) on delete cascade,
  vehicle_slug text,
  issues jsonb not null default '[]'::jsonb,
  checked_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists gva_validation_reports_org_idx
  on public.gva_validation_reports (organization_id, checked_at desc);
create index if not exists gva_validation_reports_checked_idx
  on public.gva_validation_reports (checked_at desc);

alter table public.gva_validation_reports enable row level security;
alter table public.gva_validation_reports force row level security;

drop policy if exists gva_validation_reports_dealer_read on public.gva_validation_reports;
create policy gva_validation_reports_dealer_read
  on public.gva_validation_reports
  for select
  to authenticated
  using (
    organization_id is not null
    and public.is_org_member(organization_id, array[]::public.org_role[])
  );

drop policy if exists gva_validation_reports_admin_read on public.gva_validation_reports;
create policy gva_validation_reports_admin_read
  on public.gva_validation_reports
  for select
  to authenticated
  using (
    public.is_platform_role(array['super_admin', 'content_seo', 'support', 'moderator']::public.platform_role[])
  );

grant select on public.gva_validation_reports to authenticated;

create table if not exists public.feedback_messages (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  message text not null,
  email text,
  created_at timestamptz not null default now(),
  constraint feedback_messages_message_len check (char_length(message) between 8 and 2000),
  constraint feedback_messages_path_len check (char_length(path) between 1 and 300)
);

alter table public.feedback_messages enable row level security;
alter table public.feedback_messages force row level security;

drop policy if exists feedback_messages_admin_read on public.feedback_messages;
create policy feedback_messages_admin_read
  on public.feedback_messages
  for select
  to authenticated
  using (
    public.is_platform_role(array['super_admin', 'support', 'content_seo']::public.platform_role[])
  );

grant select on public.feedback_messages to authenticated;

grant select (embedding) on public.vehicles to anon, authenticated;

create index if not exists vehicles_embedding_hnsw_idx
  on public.vehicles
  using hnsw (embedding extensions.vector_cosine_ops)
  where embedding is not null;

create or replace function public.match_vehicles(
  query_embedding extensions.vector(1536),
  match_count integer default 5
)
returns table (
  id uuid,
  slug text,
  title text,
  price_cents integer,
  category public.vehicle_category,
  similarity double precision
)
language sql
stable
security invoker
set search_path = public, extensions, pg_catalog
as $$
  select
    v.id,
    v.slug,
    v.title,
    v.price_cents,
    v.category,
    (1 - (v.embedding <=> query_embedding))::double precision as similarity
  from public.vehicles v
  where v.status = 'active'
    and v.embedding is not null
  order by v.embedding <=> query_embedding
  limit greatest(1, least(coalesce(match_count, 5), 12));
$$;

revoke all on function public.match_vehicles(extensions.vector, integer) from public;
grant execute on function public.match_vehicles(extensions.vector, integer) to anon, authenticated, service_role;

insert into public.cms_pages (slug, title, body, status, published_at, author_name, reviewed_at)
values
  (
    '425-tonnen',
    '4,25-t-EU-Richtlinie',
    'Die Richtlinie (EU) 2025/2205 zu 4,25 t und Code 96.02 ist in Deutschland noch nicht umgesetzt. Die Umsetzungsfrist endet am 26.11.2028, die Anwendung ist bis 26.11.2029 vorgesehen. Aktuell gilt Klasse B in Deutschland bis 3.500 kg zulässiger Gesamtmasse.',
    'published',
    now(),
    'Redaktion Caravamo',
    date '2026-12-01'
  ),
  (
    'g-607',
    'G 607',
    'Die G-607-Gasprüfung ist ein Pflicht-Transparenzmerkmal bei Freizeitfahrzeugen. Fehlende oder abgelaufene Nachweise können ein Bußgeldrisiko von 15 bis 60 Euro bedeuten. Auf Caravamo steht das Gültigkeitsdatum, soweit der Anbieter es hinterlegt hat.',
    'published',
    now(),
    'Redaktion Caravamo',
    date '2026-12-01'
  ),
  (
    'kauf-vs-miete',
    'Kauf vs. Miete',
    'Ob Kauf oder Miete günstiger ist, hängt von Nutzungstagen, Wertverlust, Versicherung, Steuer und Stellplatz ab. Der Vergleichsrechner unter /tools/kaufen-vs-mieten stellt beide Seiten gegenüber. Das ist keine Steuerberatung.',
    'published',
    now(),
    'Redaktion Caravamo',
    date '2026-12-01'
  )
on conflict (slug) do update
set
  title = excluded.title,
  body = excluded.body,
  status = excluded.status,
  published_at = coalesce(public.cms_pages.published_at, excluded.published_at),
  author_name = excluded.author_name,
  reviewed_at = excluded.reviewed_at;

insert into public.seo_landing_pages (slug, title, body, filters, status, published_at)
values
  (
    'kastenwagen-allrad-bis-3500kg',
    'Kastenwagen mit Allrad bis 3.500 kg',
    'Kastenwagen mit Allradantrieb und zulässiger Gesamtmasse bis 3.500 kg. Klasse B reicht in Deutschland derzeit bis zu dieser Masse.',
    '{"categoryPath":"wohnmobil","category":"motorhome","body":"kastenwagen","features":["allrad"],"maxGvw":3500,"faq":[{"q":"Reicht Klasse B?","a":"Ja, sofern die zulässige Gesamtmasse 3.500 kg nicht überschreitet. Die EU-Regel zu 4,25 t ist in Deutschland noch nicht umgesetzt."},{"q":"Was bedeutet Allrad hier?","a":"Gefiltert wird das Merkmal Allrad im Live-Bestand."}]}'::jsonb,
    'published',
    now()
  ),
  (
    'stockbett',
    'Wohnwagen mit Stockbett',
    'Wohnwagen mit Stockbett für Familien. Motor-, Kilometer- und Leistungsfilter gelten für diese Kategorie nicht.',
    '{"categoryPath":"wohnwagen","category":"caravan","features":["stockbett"],"faq":[{"q":"Warum fehlen Kilometer und PS?","a":"Wohnwagen haben keinen eigenen Antrieb. Caravamo zeigt deshalb keine Motor-, km- oder PS-Angaben."}]}'::jsonb,
    'published',
    now()
  ),
  (
    'hamburg',
    'Wohnmobile in Hamburg',
    'Aktuelle Wohnmobile von Händlern in Hamburg.',
    '{"categoryPath":"wohnmobil","category":"motorhome","city":"Hamburg","faq":[{"q":"Sind verkaufte Fahrzeuge sichtbar?","a":"Verkaufte Inserate bleiben als Verkauft erreichbar und fallen aus dem aktiven Suchbestand."}]}'::jsonb,
    'published',
    now()
  )
on conflict (slug) do update
set
  title = excluded.title,
  body = excluded.body,
  filters = excluded.filters,
  status = excluded.status,
  published_at = coalesce(public.seo_landing_pages.published_at, excluded.published_at);

update public.seo_landing_pages
set filters = coalesce(filters, '{}'::jsonb) || '{"categoryPath":"wohnmobil","category":"motorhome","city":"Dresden"}'::jsonb
where slug = 'wohnmobile-dresden'
  and (filters = '{}'::jsonb or filters ->> 'categoryPath' is null);
