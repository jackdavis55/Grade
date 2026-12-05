-- Generated from bundled DEMO-1 fixtures.
begin;

insert into public.rule_packs (id, name, version, fictional, published)
values
  ('DEMO-1', 'GRADE fictional rules', 'DEMO-1', true, true)
on conflict (id) do update set
  name = excluded.name,
  version = excluded.version,
  fictional = excluded.fictional,
  published = excluded.published;

insert into public.rules (id, pack_id, title, predicate, action_templates, rationale, source_label)
values
  ('D01', 'DEMO-1', 'Safety status', '{"type":"safety-review"}'::jsonb, '[{"role":"Duty management","action":"Safety status and specialist review"}]'::jsonb, 'Safety is unknown or a concern.', 'DEMO-1'),
  ('D02', 'DEMO-1', 'Workplace safety', '{"type":"personnel-actual"}'::jsonb, '[{"role":"Safety lead","action":"Workplace safety review","anchor":"discoveredAt","minutes":60},{"role":"Regulatory affairs","action":"Regulatory affairs screening review"}]'::jsonb, 'Actual personnel severity is 4 or higher.', 'DEMO-1'),
  ('D03', 'DEMO-1', 'Nuclear safety', '{"type":"nuclear-either"}'::jsonb, '[{"role":"Nuclear safety","action":"Nuclear safety review"},{"role":"Regulatory affairs","action":"Regulatory affairs screening review"}]'::jsonb, 'Actual or potential nuclear safety severity is 3 or higher.', 'DEMO-1'),
  ('D04', 'DEMO-1', 'Environmental', '{"type":"environment-either"}'::jsonb, '[{"role":"Environmental lead","action":"Environmental review"}]'::jsonb, 'Actual or potential environmental severity is 3 or higher.', 'DEMO-1'),
  ('D05', 'DEMO-1', 'Generation and KPI', '{"type":"generation-actual"}'::jsonb, '[{"role":"CNO / CEO","action":"Executive and KPI review"}]'::jsonb, 'Actual generation severity is 3 or higher.', 'DEMO-1'),
  ('D06', 'DEMO-1', 'Repeat event and CAP', '{"type":"repeat-ineffective"}'::jsonb, '[{"role":"CAP lead","action":"CAP effectiveness review and follow-up"}]'::jsonb, 'Repeat event confirmed and prior actions ineffective.', 'DEMO-1'),
  ('D07', 'DEMO-1', 'Leadership and commissioning', '{"type":"calculated-grade"}'::jsonb, '[{"role":"Site leadership","action":"Senior leadership briefing and commissioning review","anchor":"assessedAt","minutes":120}]'::jsonb, 'Calculated grade is 4 or higher.', 'DEMO-1'),
  ('D08', 'DEMO-1', 'Uncertainty', '{"type":"unknown-review"}'::jsonb, '[{"role":"Duty management","action":"Resolve uncertainty with responsible specialist"}]'::jsonb, 'Relevant structured information is unknown.', 'DEMO-1')
on conflict (id) do update set
  pack_id = excluded.pack_id,
  title = excluded.title,
  predicate = excluded.predicate,
  action_templates = excluded.action_templates,
  rationale = excluded.rationale,
  source_label = excluded.source_label;

insert into public.scenarios (id, title, summary, pack_id, published, inputs, expected)
values
  ('S01', 'Minor workplace near miss', 'A workplace near miss with limited actual consequences and a credible minor potential consequence.', 'DEMO-1', true, '{"title":"Minor workplace near miss","station":"Alder Reach Energy Centre","facts":"A workplace near miss with limited actual consequences and a credible minor potential consequence.","occurredAt":"2026-12-05T08:00:00.000Z","discoveredAt":"2026-12-05T08:15:00.000Z","assessedAt":"2026-12-05T09:00:00.000Z","simulationNow":"2026-12-05T09:00:00.000Z","safetyStatus":"confirmed","dimensions":{"Nuclear safety":{"actual":1,"potential":1,"confidence":"high","note":""},"Radiological safety":{"actual":1,"potential":1,"confidence":"high","note":""},"Personnel":{"actual":1,"potential":2,"confidence":"high","note":"Scenario evidence."},"Environment":{"actual":1,"potential":1,"confidence":"high","note":""},"Regulatory":{"actual":1,"potential":1,"confidence":"high","note":""},"Generation":{"actual":1,"potential":1,"confidence":"high","note":""},"Financial":{"actual":1,"potential":1,"confidence":"high","note":""},"Reputation":{"actual":1,"potential":1,"confidence":"high","note":""}},"learning":"","repeat":"no","priorEvent":"","priorActionStatus":"unknown"}'::jsonb, '{"grade":2,"matched":[],"incomplete":false}'::jsonb),
  ('S02', 'Serious workplace injury', 'A workplace injury that warrants independent safety screening and leadership review.', 'DEMO-1', true, '{"title":"Serious workplace injury","station":"Alder Reach Energy Centre","facts":"A workplace injury that warrants independent safety screening and leadership review.","occurredAt":"2026-12-05T08:00:00.000Z","discoveredAt":"2026-12-05T08:15:00.000Z","assessedAt":"2026-12-05T09:00:00.000Z","simulationNow":"2026-12-05T09:00:00.000Z","safetyStatus":"confirmed","dimensions":{"Nuclear safety":{"actual":1,"potential":1,"confidence":"high","note":""},"Radiological safety":{"actual":1,"potential":1,"confidence":"high","note":""},"Personnel":{"actual":4,"potential":4,"confidence":"high","note":"Scenario evidence."},"Environment":{"actual":1,"potential":1,"confidence":"high","note":""},"Regulatory":{"actual":1,"potential":1,"confidence":"high","note":""},"Generation":{"actual":1,"potential":1,"confidence":"high","note":""},"Financial":{"actual":1,"potential":1,"confidence":"high","note":""},"Reputation":{"actual":1,"potential":1,"confidence":"high","note":""}},"learning":"","repeat":"no","priorEvent":"","priorActionStatus":"unknown"}'::jsonb, '{"grade":4,"matched":["D02","D07"],"incomplete":false}'::jsonb),
  ('S03', 'Unplanned generation interruption', 'A generation interruption with separate generation and potential nuclear safety consequences.', 'DEMO-1', true, '{"title":"Unplanned generation interruption","station":"Alder Reach Energy Centre","facts":"A generation interruption with separate generation and potential nuclear safety consequences.","occurredAt":"2026-12-05T08:00:00.000Z","discoveredAt":"2026-12-05T08:15:00.000Z","assessedAt":"2026-12-05T09:00:00.000Z","simulationNow":"2026-12-05T09:00:00.000Z","safetyStatus":"confirmed","dimensions":{"Nuclear safety":{"actual":1,"potential":3,"confidence":"high","note":"Scenario evidence."},"Radiological safety":{"actual":1,"potential":1,"confidence":"high","note":""},"Personnel":{"actual":1,"potential":1,"confidence":"high","note":""},"Environment":{"actual":1,"potential":1,"confidence":"high","note":""},"Regulatory":{"actual":1,"potential":1,"confidence":"high","note":""},"Generation":{"actual":3,"potential":1,"confidence":"high","note":"Scenario evidence."},"Financial":{"actual":1,"potential":1,"confidence":"high","note":""},"Reputation":{"actual":1,"potential":1,"confidence":"high","note":""}},"learning":"","repeat":"no","priorEvent":"","priorActionStatus":"unknown"}'::jsonb, '{"grade":3,"matched":["D03","D05"],"incomplete":false}'::jsonb),
  ('S04', 'Repeat quality deviation', 'A previous corrective action was ineffective. Review the effect of recurrence on the grade.', 'DEMO-1', true, '{"title":"Repeat quality deviation","station":"Alder Reach Energy Centre","facts":"A previous corrective action was ineffective. Review the effect of recurrence on the grade.","occurredAt":"2026-12-05T08:00:00.000Z","discoveredAt":"2026-12-05T08:15:00.000Z","assessedAt":"2026-12-05T09:00:00.000Z","simulationNow":"2026-12-05T09:00:00.000Z","safetyStatus":"confirmed","dimensions":{"Nuclear safety":{"actual":1,"potential":3,"confidence":"high","note":"Scenario evidence."},"Radiological safety":{"actual":1,"potential":1,"confidence":"high","note":""},"Personnel":{"actual":1,"potential":1,"confidence":"high","note":""},"Environment":{"actual":1,"potential":1,"confidence":"high","note":""},"Regulatory":{"actual":1,"potential":1,"confidence":"high","note":""},"Generation":{"actual":1,"potential":1,"confidence":"high","note":""},"Financial":{"actual":1,"potential":1,"confidence":"high","note":""},"Reputation":{"actual":1,"potential":1,"confidence":"high","note":""}},"learning":"","repeat":"yes","priorEvent":"P01","priorActionStatus":"ineffective"}'::jsonb, '{"grade":4,"matched":["D03","D06","D07"],"incomplete":false}'::jsonb),
  ('S05', 'Environmental concern', 'Actual environmental consequences and current safety status are still being verified.', 'DEMO-1', true, '{"title":"Environmental concern","station":"Alder Reach Energy Centre","facts":"Actual environmental consequences and current safety status are still being verified.","occurredAt":"2026-12-05T08:00:00.000Z","discoveredAt":"2026-12-05T08:15:00.000Z","assessedAt":"2026-12-05T09:00:00.000Z","simulationNow":"2026-12-05T09:00:00.000Z","safetyStatus":"unknown","dimensions":{"Nuclear safety":{"actual":1,"potential":1,"confidence":"high","note":""},"Radiological safety":{"actual":1,"potential":1,"confidence":"high","note":""},"Personnel":{"actual":1,"potential":1,"confidence":"high","note":""},"Environment":{"actual":null,"potential":3,"confidence":"unknown","note":"Scenario evidence."},"Regulatory":{"actual":1,"potential":1,"confidence":"high","note":""},"Generation":{"actual":1,"potential":1,"confidence":"high","note":""},"Financial":{"actual":1,"potential":1,"confidence":"high","note":""},"Reputation":{"actual":1,"potential":1,"confidence":"high","note":""}},"learning":"","repeat":"no","priorEvent":"","priorActionStatus":"unknown"}'::jsonb, '{"grade":3,"matched":["D01","D04","D08"],"incomplete":true}'::jsonb),
  ('S06', 'Safety-significant near miss without KPI impact', 'Consider credible nuclear safety potential in a scenario with no generation interruption.', 'DEMO-1', true, '{"title":"Safety-significant near miss without KPI impact","station":"Alder Reach Energy Centre","facts":"Consider credible nuclear safety potential in a scenario with no generation interruption.","occurredAt":"2026-12-05T08:00:00.000Z","discoveredAt":"2026-12-05T08:15:00.000Z","assessedAt":"2026-12-05T09:00:00.000Z","simulationNow":"2026-12-05T09:00:00.000Z","safetyStatus":"confirmed","dimensions":{"Nuclear safety":{"actual":1,"potential":4,"confidence":"high","note":"Scenario evidence."},"Radiological safety":{"actual":1,"potential":1,"confidence":"high","note":""},"Personnel":{"actual":1,"potential":1,"confidence":"high","note":""},"Environment":{"actual":1,"potential":1,"confidence":"high","note":""},"Regulatory":{"actual":1,"potential":1,"confidence":"high","note":""},"Generation":{"actual":1,"potential":1,"confidence":"high","note":""},"Financial":{"actual":1,"potential":1,"confidence":"high","note":""},"Reputation":{"actual":1,"potential":1,"confidence":"high","note":""}},"learning":"","repeat":"no","priorEvent":"","priorActionStatus":"unknown"}'::jsonb, '{"grade":4,"matched":["D03","D07"],"incomplete":false}'::jsonb)
on conflict (id) do update set
  title = excluded.title,
  summary = excluded.summary,
  pack_id = excluded.pack_id,
  published = excluded.published,
  inputs = excluded.inputs,
  expected = excluded.expected;

insert into public.prior_events (id, scenario_id, summary, action_status, effectiveness)
values
  ('P01', 'S04', 'Earlier quality deviation', 'implemented', 'ineffective'),
  ('P02', 'S01', 'Unrelated workplace observation', 'implemented', 'verified effective'),
  ('P03', 'S03', 'Unrelated generation review', 'pending', 'unknown')
on conflict (id) do update set
  scenario_id = excluded.scenario_id,
  summary = excluded.summary,
  action_status = excluded.action_status,
  effectiveness = excluded.effectiveness;

insert into public.reference_sources (id, title, url, jurisdiction, reviewed_on, note, published)
values
  ('ONR', 'Notify ONR', 'https://www.onr.org.uk/about-us/contact-us/notify-onr', 'UK', '2026-12-05', 'Context for a separate regulatory notification workflow.', true),
  ('CFR', 'US CFR Part 50', 'https://www.govinfo.gov/content/pkg/CFR-2026-title10-vol1/xhtml/CFR-2026-title10-vol1-part50.html', 'US', '2026-12-05', 'Context for distinct notification and reporting workflows.', true),
  ('NRC', 'NUREG-1022', 'https://www.nrc.gov/regulations-legislation/nureg-series-publications/publications-prepared-by-nrc-staff/event-reporting-guidelines-10-cfr-5072-and-5073-nureg-1022', 'US', '2026-12-05', 'Example of interpretation guidance stored separately from binding requirements.', true),
  ('INES', 'IAEA INES scale', 'https://www-news.iaea.org/InesScale.aspx', 'International', '2026-12-05', 'Educational context for communicating nuclear and radiological significance.', true),
  ('INES-M', 'IAEA INES manual', 'https://www-pub.iaea.org/MTCD/Publications/PDF/INES2013web.pdf', 'International', '2026-12-05', 'Background on the three assessment areas.', true),
  ('IRS', 'IAEA Incident Reporting System', 'https://nucleus.iaea.org/Pages/irs1.aspx', 'International', '2026-12-05', 'Context for independent operating experience exchange.', true),
  ('IRS-G', 'IAEA IRS guidelines', 'https://www-pub.iaea.org/MTCD/Publications/PDF/SVS-19%20%28Rev.1%29web.pdf', 'International', '2026-12-05', 'Background on operating experience exchange.', true),
  ('HSE', 'HSE RIDDOR', 'https://www.hse.gov.uk/riddor/types-of-reportable-incidents.htm', 'UK', '2026-12-05', 'Context for a separate occupational screening pathway.', true)
on conflict (id) do update set
  title = excluded.title,
  url = excluded.url,
  jurisdiction = excluded.jurisdiction,
  reviewed_on = excluded.reviewed_on,
  note = excluded.note,
  published = excluded.published;

insert into public.investigation_options (id, label, illustrative_min_gbp, illustrative_max_gbp, description)
values
  ('local', 'Local review', null, null, 'Capture facts, local learning and proportionate follow-up.'),
  ('basic', 'Basic cause evaluation', 1000, 1000, 'Review immediate context and contributing factors.'),
  ('apparent', 'Apparent cause analysis', 10000, 10000, 'Test explanations against evidence and assess corrective actions.'),
  ('full', 'Full causal analysis', 70000, 100000, 'Commission a structured, independent causal review.')
on conflict (id) do update set
  label = excluded.label,
  illustrative_min_gbp = excluded.illustrative_min_gbp,
  illustrative_max_gbp = excluded.illustrative_max_gbp,
  description = excluded.description;

commit;
