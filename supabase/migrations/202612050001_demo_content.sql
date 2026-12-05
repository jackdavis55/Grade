begin;

create table public.rule_packs (
  id text primary key,
  name text not null,
  version text not null,
  fictional boolean not null check (fictional),
  published boolean not null default false
);

create table public.rules (
  id text primary key,
  pack_id text not null references public.rule_packs(id),
  title text not null,
  predicate jsonb not null check (
    jsonb_typeof(predicate) = 'object' and predicate ? 'type' and
    predicate->>'type' in ('safety-review', 'personnel-actual', 'nuclear-either', 'environment-either',
      'generation-actual', 'repeat-ineffective', 'calculated-grade', 'unknown-review')
  ),
  action_templates jsonb not null check (jsonb_typeof(action_templates) = 'array'),
  rationale text not null,
  source_label text not null
);

create table public.scenarios (
  id text primary key,
  pack_id text not null references public.rule_packs(id),
  title text not null,
  summary text not null,
  inputs jsonb not null check (jsonb_typeof(inputs) = 'object'),
  expected jsonb not null check (jsonb_typeof(expected) = 'object'),
  published boolean not null default false
);

create table public.prior_events (
  id text primary key,
  scenario_id text not null references public.scenarios(id),
  summary text not null,
  action_status text not null check (action_status in ('pending', 'implemented', 'unknown')),
  effectiveness text not null check (effectiveness in ('implemented', 'verified effective', 'ineffective', 'unknown'))
);

create table public.reference_sources (
  id text primary key,
  title text not null,
  url text not null check (url like 'https://%'),
  jurisdiction text not null,
  reviewed_on date not null,
  note text not null,
  published boolean not null default false
);

create table public.investigation_options (
  id text primary key check (id in ('local', 'basic', 'apparent', 'full')),
  label text not null,
  illustrative_min_gbp integer check (illustrative_min_gbp >= 0),
  illustrative_max_gbp integer check (illustrative_max_gbp >= illustrative_min_gbp),
  description text not null,
  check ((illustrative_min_gbp is null) = (illustrative_max_gbp is null))
);

alter table public.rule_packs enable row level security;
alter table public.rules enable row level security;
alter table public.scenarios enable row level security;
alter table public.prior_events enable row level security;
alter table public.reference_sources enable row level security;
alter table public.investigation_options enable row level security;

revoke all on public.rule_packs, public.rules, public.scenarios, public.prior_events,
  public.reference_sources, public.investigation_options from public, anon, authenticated;
grant select on public.rule_packs, public.rules, public.scenarios, public.prior_events,
  public.reference_sources, public.investigation_options to anon;

create policy published_fictional_packs on public.rule_packs for select to anon using (fictional and published);
create policy published_pack_rules on public.rules for select to anon using (
  exists (select from public.rule_packs p where p.id = rules.pack_id and p.fictional and p.published)
);
create policy published_scenarios on public.scenarios for select to anon using (
  published and exists (select from public.rule_packs p where p.id = scenarios.pack_id and p.fictional and p.published)
);
create policy published_scenario_history on public.prior_events for select to anon using (
  exists (select from public.scenarios s where s.id = prior_events.scenario_id and s.published)
);
create policy published_public_references on public.reference_sources for select to anon using (published);
create policy curated_investigation_options on public.investigation_options for select to anon using (true);

commit;
