-- Run with developer credentials on a local or disposable seeded project.
-- Every verification change is rolled back.
begin;

insert into public.rule_packs (id, name, version, fictional, published)
values ('verify-private', 'Verification fixture', 'verify-private', true, false);
insert into public.rules (id, pack_id, title, predicate, action_templates, rationale, source_label)
values ('verify-private', 'verify-private', 'Verification fixture', '{"type":"safety-review"}', '[]', 'Test', 'Test');
insert into public.scenarios (id, pack_id, title, summary, inputs, expected, published)
values ('verify-private', 'verify-private', 'Verification fixture', 'Test', '{}', '{}', true),
       ('verify-private-scenario', 'DEMO-1', 'Verification fixture', 'Test', '{}', '{}', false);
insert into public.prior_events (id, scenario_id, summary, action_status, effectiveness)
values ('verify-private', 'verify-private', 'Test', 'unknown', 'unknown'),
       ('verify-private-scenario', 'verify-private-scenario', 'Test', 'unknown', 'unknown');
insert into public.reference_sources (id, title, url, jurisdiction, reviewed_on, note, published)
values ('verify-private', 'Verification fixture', 'https://example.invalid', 'Test', '2026-12-05', 'Test', false);

set local role anon;

do $$
declare
  content_table regclass;
  visible integer;
begin
  foreach content_table in array array[
    'public.rule_packs', 'public.rules', 'public.scenarios', 'public.prior_events',
    'public.reference_sources', 'public.investigation_options'
  ]::regclass[] loop
    execute format('select count(*) from %s', content_table) into visible;
    if visible = 0 then
      raise exception 'anon cannot read seeded content in %', content_table;
    end if;
    execute format('select count(*) from %s where id like %L', content_table, 'verify-private%') into visible;
    if visible <> 0 then
      raise exception 'anon reads unpublished content in %', content_table;
    end if;
    if has_table_privilege(content_table, 'INSERT') or has_table_privilege(content_table, 'UPDATE')
      or has_table_privilege(content_table, 'DELETE') or has_table_privilege(content_table, 'TRUNCATE') then
      raise exception 'anon has a write grant on %', content_table;
    end if;
  end loop;

  begin
    insert into public.rule_packs values ('verify-write', 'Test', 'Test', true, true);
    raise exception 'anon INSERT unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.rule_packs set name = 'Test' where id = 'DEMO-1';
    raise exception 'anon UPDATE unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    delete from public.rule_packs where id = 'DEMO-1';
    raise exception 'anon DELETE unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
end $$;

rollback;
