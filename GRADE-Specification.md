# GRADE — Product and technical specification

Version 0.1 | 5 December 2026 | Prototype for discussion | Internal development document

## 1. Purpose and scope
GRADE is step 1 of SHERLOCK: a senior-leader coach for event significance, reporting, consequences and investigation commissioning. It is not an emergency response system, approved procedure, regulator submission tool or personnel accountability engine. The public demonstration is fictional, free, anonymous and requires no login. Never enter real plant, personal, security or incident information. No live plant connections or external notifications.

### Concept traceability
Basis: confidential meeting notes *GRADE: John's ideas*, 3 December 2026, pp. 1–6. Do not publish the notes, names, historical anecdotes or proprietary material in the app or public repository.
- pp. 1–2: first-hours coaching; three legs of response; consequences determine process, not culpability; independent nuclear safety significance.
- p. 3: threshold screening, INES and five-level grading; regulator and legal engagement prompts.
- p. 4: parallel recovery and investigation, resource calibration, repeat events and CAP effectiveness; standalone and integrated products.
- p. 5: eight-step workflow and unresolved design questions.
- p. 6: prototype review with the team; senior leadership competencies and boundary management.

## 2. Research and reporting architecture
Public-source research reviewed 5 December 2026. These references explain the architecture, not an implemented legal rule pack. Production applicability, effective versions, exclusions, recipients, time origins and approved procedures require specialist validation.

| Source | Finding | Design implication |
|---|---|---|
| [ONR Notify ONR](https://www.onr.org.uk/about-us/contact-us/notify-onr) | UK incident notification guidance references ONR-OL-PROC-002 and the Dutyholder Portal. | Separate regulatory notification workflow; verify enforcing authority and operator arrangements. |
| [US CFR Part 50, 2026 edition](https://www.govinfo.gov/content/pkg/CFR-2026-title10-vol1/xhtml/CFR-2026-title10-vol1-part50.html) | Sections 50.72 and 50.73 distinguish immediate notifications and formal event reports. | Multiple obligations, follow-ups, exceptions and distinct deadline anchors. |
| [NRC NUREG-1022](https://www.nrc.gov/regulations-legislation/nureg-series-publications/publications-prepared-by-nrc-staff/event-reporting-guidelines-10-cfr-5072-and-5073-nureg-1022) | Reporting interpretation guidance, including revision 3 supplements. | Store guidance separately from binding requirements. |
| [IAEA INES manual](https://www-pub.iaea.org/MTCD/Publications/PDF/INES2013web.pdf) and [IAEA scale guidance](https://www-news.iaea.org/InesScale.aspx) | INES communicates nuclear/radiological significance; not emergency classification. | Separate INES educational reference and specialist review; no automatic rating. |
| [IAEA IRS](https://nucleus.iaea.org/Pages/irs1.aspx) and [IRS Guidelines 2022](https://www-pub.iaea.org/MTCD/Publications/PDF/SVS-19%20%28Rev.1%29web.pdf) | International operating experience exchange. | Independent learning pathway; no automatic submission. |
| [HSE RIDDOR](https://www.hse.gov.uk/riddor/types-of-reportable-incidents.htm) | Occupational injury, disease and dangerous occurrence categories. | Separate occupational screening and authority validation. |

WANO centre-specific reporting, environmental permit requirements, internal CAP/KPI rules and emergency arrangements are configuration domains, not verified rule sets. CAP 001/CAP 232 identity and WANO Atlanta five-level document remain unresolved. No official thresholds or real deadlines are encoded in the demo. Future production rule packs require controlled sources, licensed access where appropriate, legal and nuclear safety review, testing and change control.

## 3. User experience and functional requirements
Primary persona: duty senior leader, site VP, plant manager or CNO. Secondary: regulatory affairs, safety, investigation and CAP leads. Public users simulate these roles, not authenticate as them.

| ID | Requirement | Priority |
|---|---|---|
| F01 | Landing page with Start assessment, Explore scenarios, How GRADE works and prominent demo warning | Must |
| F02 | Eight-stage wizard with back/next, progress, autosave locally and editable answers | Must |
| F03 | Safety status prompt visible first and throughout; if unsafe or unknown, persistent reminder to follow approved arrangements without waiting for GRADE | Must |
| F04 | Capture actual and potential consequence separately, including unknown/not applicable and rationale | Must |
| F05 | Screen independent fictional reporting thresholds; show matched, unresolved and not matched with reasons | Must |
| F06 | Provisional grade with transparent contributing factors; separate INES reference panel | Must |
| F07 | Repeat-event screening, previous action quality and effectiveness review | Must |
| F08 | Stakeholder and action register, owners, simulated deadlines and acknowledgement | Must |
| F09 | Investigation options, independent recovery/investigation leads, budget and rationale | Must |
| F10 | Reassessment with revision history, change reasons and preserved original decisions | Must |
| F11 | Printable leadership brief, Markdown and JSON export, SHERLOCK handover | Must |
| F12 | Read-only fictional rule library and public research reference library | Must |
| F13 | Scenario comparison and simulated KPI impacts, without real performance claims | Should |
| F14 | Operator-specific configuration editor, SSO, real integrations | Future only |

### Workflow
1. **Is it safe?** Select fictional scenario; event title, fictional station/unit, occurrence and discovery times, assessment time, safety status (confirmed by fictional responsible role / unknown / concern), known facts. Safety reminder does not certify safety. Recovery runs independently. No operational instructions.
2. **Consequences:** rate actual and credible potential separately for nuclear safety, radiological safety, personnel, environment, regulatory, generation, financial and reputation. Include confidence, unknowns and evidence note. Capture potential learning significance separately. Never infer blame.
3. **Thresholds:** evaluate all fictional rules independently. Show trigger, evidence, uncertainty, source label and action. Surface candidate notifications from the start; never gate them behind completion.
4. **Grade:** proposed internal level 1 Low, 2 Minor, 3 Significant, 4 Major, 5 Critical. Display provisional grade, rationale, uncertainty and highest contributing dimensions. INES panel shows 0–7 educational labels, three assessment areas (people/environment, radiological barriers/control, defence in depth), not rated / specialist review / fictional scenario-supplied example. No mapping or barrier-count shortcut.
5. **Seen before?** Yes/no/unknown; select fictional prior event; prior actions implemented, verified effective, ineffective or unknown. Show CAP review and REACH/CHECK handover.
6. **Who must know?** Role-based checklist for duty management, site leadership, CNO/CEO, regulatory affairs, safety, environmental, legal, communications and operating experience as applicable to fictional rules. Record simulated already informed, pending, acknowledged, not applicable with rationale. No actual contact details or sending. Prompt specialist advice on legal/police involvement, not legal determinations.
7. **Investigation:** options local review, basic cause evaluation, apparent cause analysis, full causal analysis. Record chosen type, fictional lead role, independent recovery lead, illustrative budget and review rationale. Cost cannot override safety or reporting concerns. Prompt evidence preservation through approved arrangements and fair treatment of people.
8. **Re-grade:** schedule simulated review, capture new facts and rationale, compare old/new grade and obligations. Preserve completed actions and history. Generate brief and handover. Status is simulation complete, never compliance certified.

## 4. Demo decision engine
All rules are explicitly fictional, version DEMO-1, with no official equivalence. Use pure TypeScript functions, deterministic results, no LLM or free-text classification. Structured inputs only drive rules. For each applicable dimension use 1–5 severity, unknown=null, N/A explicit. Proposed base grade=max known actual/potential values; if none, unassessed. Repeat confirmed AND previous actions ineffective raises base by one capped at 5 (illustrative policy only); unknown repeat/action status creates review flag. Recompute from base, never compound escalation. Unknown relevant dimensions mark grade incomplete; do not default to low. No automatic downgrade or cancellation of outstanding obligations. User can propose alternate grade with rationale; show calculated and selected separately; lower choice cannot hide flags or reporting candidates.

| Demo rule | Structured condition | Simulated action |
|---|---|---|
| D01 | safety concern or unknown | Show approved-arrangements reminder and specialist review prompt; no timer |
| D02 | personnel actual >=4 | Safety lead and regulatory affairs review |
| D03 | nuclear actual or potential >=3 | Nuclear safety and regulatory affairs review |
| D04 | environment actual or potential >=3 | Environmental lead review |
| D05 | generation actual >=3 | Executive/KPI review |
| D06 | repeat confirmed and ineffective prior actions | CAP effectiveness review and REACH/CHECK handover |
| D07 | final calculated grade >=4 | Senior leadership briefing and investigation commissioning review |
| D08 | any relevant unknown | Resolve uncertainty with responsible specialist |

For threshold comparisons use three-valued logic: true if known match, false only if sufficient known inputs exclude match, otherwise unresolved. D01/D08 explicitly handle unknown. D07 unresolved if grade incomplete and known grade below threshold. Actions keyed by rule/version/action type; deduplicate identical tasks while retaining all triggering rule IDs. Preserve separate reporting pathways. Example simulated deadline: D02 review within 60 demo minutes of discovery; D07 within 120 demo minutes of assessment. Clearly label invented training timings, never statutory deadlines. Missing anchor => deadline unknown. Use UTC ISO timestamps and display local timezone; simulation clock adjustable; no background alerts. Mark due/overdue from simulation clock, not browser wall clock. No real regulatory reportability determination.

Investigation suggestion by calculated grade: 1 local, 2 basic, 3 apparent, 4–5 full; incomplete assessment or repeat flag requires review. Illustrative budgets £1k/£10k/£70–100k for basic/apparent/full respectively, not industry tariffs; configurable fictional assumptions. No cost-driven downgrade.

## 5. Fictional scenario fixtures
Use fictional Alder Reach Energy Centre, no real locations, equipment layouts or plant details. Seed explicit structured answers, expected rule IDs and grade. All unlisted applicable dimensions default to 1 only in fully specified fixtures; new assessments default unknown.

| ID | Scenario | Inputs | Expected |
|---|---|---|---|
| S01 | Minor workplace near miss | personnel actual 1 potential 2; safe; no repeat | G2; basic review |
| S02 | Serious workplace injury | personnel actual 4 potential 4; safe status confirmed in scenario | G4; D02 D07; full review |
| S03 | Unplanned generation interruption | generation actual 3; nuclear potential 3; safe | G3; D03 D05; apparent review |
| S04 | Repeat quality deviation | nuclear potential 3; repeat yes, ineffective actions | G4; D03 D06 D07; full review |
| S05 | Environmental concern | environment potential 3; actual unknown; safety unknown | G3 incomplete; D01 D04 D08; D07 unresolved |
| S06 | Safety-significant near miss without KPI impact | nuclear potential 4; generation 1; safe | G4; D03 D07; no D05 |

Seed prior event records for S04 and unrelated decoys; synthetic KPI labels (generation interruption, injury-free period, repeat-event count) with possible/confirmed/no impact states. No real station performance data.

## 6. UI and information architecture
Next.js App Router routes: `/`, `/assessment`, `/scenarios`, `/rules`, `/references`, `/about`. Assessment results and revisions live within `/assessment` to avoid leaking session data in URLs. Desktop left navigation (LayoutDashboard, ClipboardCheck, Layers, BookOpen, History, Info); top bar GRADE / SHERLOCK module 01 / Fictional demo. Main wizard with compact stepper, central question cards, right live summary (grade, unresolved items, candidate actions); mobile stacked layout and sticky next/back. Results: grade headline, consequence matrix, action register, investigation card, revision timeline, handover and export. Empty/error/loading states, keyboard focus and accessible labels. No decorative charts without data; no alarm-like theatrics.

Design tokens: navy #102A43, blue #1D4ED8, teal #0F766E, teal accent #14B8A6, background #F4F7FA, white #FFFFFF, text #172B4D, muted #52677D, border #DCE5ED. Amber #B45309 and red #B91C1C only for meaningful warnings. Use Geist or Inter via next/font, tabular numerals for times, 8px spacing rhythm, 12px card radii, subtle shadows. Lucide React icons (ShieldCheck, ShieldAlert, ClipboardList, Gauge, Bell, Users, Search, History, FileDown, ArrowRight, CircleHelp). Text accompanies severity colours. WCAG 2.2 AA target; test contrast, keyboard and mobile at 375px. Plain UK English, calm coaching tone.

## 7. Technical architecture and Supabase
Next.js stable compatible release, TypeScript strict, React, Tailwind CSS, shadcn/ui primitives as needed, lucide-react, Zod, Vitest, Playwright. Pin dependencies and commit lockfile. Vercel deployment. Supabase PostgreSQL stores only curated fictional reference content; no authentication, no anonymous database writes, no real user data. Browser localStorage stores only current fictional assessment, actions and revisions; reset deletes them. No cross-device persistence in MVP. Avoid arbitrary free text where possible; optional short fictional notes remain local and never sent to server. No telemetry capturing inputs. No external AI API.

Schema (SQL migrations, constraints, RLS enabled on all tables):
- `rule_packs(id text PK, name, version, fictional boolean, published boolean)`
- `rules(id text PK, pack_id FK, title, predicate jsonb, action_templates jsonb, rationale, source_label)`
- `scenarios(id text PK, pack_id FK, title, summary, inputs jsonb, expected jsonb, published boolean)`
- `prior_events(id text PK, scenario_id FK, summary, action_status, effectiveness)`
- `reference_sources(id text PK, title, url, jurisdiction, reviewed_on date, note, published boolean)`
- `investigation_options(id text PK, label, illustrative_min_gbp, illustrative_max_gbp, description)`
Use check constraints for fictional pack, valid statuses, nonnegative budgets, foreign keys; validate JSON payloads with Zod and allowlisted predicate types, never eval. Public anon SELECT only on published fictional pack and related rows; explicit policies for every table, no INSERT/UPDATE/DELETE grants or policies. Reference sources and investigation options contain only curated public content. No service-role key needed. Seed via SQL editor or Supabase CLI with developer credentials outside app. Test anon write denial and unpublished read denial. Server reads use publishable/anon key, cache curated fixtures; local bundled identical seed fallback with visible offline indicator. Never silently substitute different rules. Environment variables `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY`). `.env.example` placeholders, `.env.local` ignored. No privileged key in browser, repo or prompt.

Local state types: Assessment {schemaVersion,id,scenarioId,packVersion,occurredAt,discoveredAt,assessedAt,simulationNow,safetyStatus,dimensions,repeat,stakeholderStatuses,investigation,selectedGrade,rationale,reviewAt}; Revision {id,at,reason,inputSnapshot,resultSnapshot}; Action {id,ruleIds,ownerRole,status,anchor,dueAt,acknowledgedAt,notes}. Validate storage on load, recover corrupt data with reset option, bounded history (e.g. 30 revisions with explicit export before pruning or block further revisions). No cross-session sharing. Escape rendered text; no unsafe HTML. Security headers, no unnecessary third-party scripts. Public demo banner on every page and export; no real data collection.

## 8. Outputs and integration contract
Leadership brief: fictional event facts, safety-status disclaimer, actual/potential matrix, calculated/selected grade and rationale, unresolved questions, independent candidate reporting pathways, simulated action status and times, investigation decision, repeat/CAP flags, next review, rule pack version and revision history. Print stylesheet and Markdown/JSON downloads generated locally. No official forms, submission or signatures. Handover JSON schema version 1: eventId, fictional=true, packVersion, revisionId, consequenceDimensions, calculatedGrade, selectedGrade, uncertainty, repeatFlag, priorActionStatus, investigationType, evidenceQuestions. GATHER/CHAIN receive investigation scope; TRACE receives consequence/process context only, never culpability; REACH/CHECK receive repeat and action effectiveness; CATCH receives recovery-status context only. LENS future aggregate analysis. No integration calls in MVP.

## 9. Acceptance and verification
- All six fixtures yield expected grades and rule matches; unknown inputs never produce definitive negative conclusions.
- Multiple reporting pathways coexist; repeated evaluation is idempotent; repeat escalation capped; changing cost cannot change grade.
- New facts create immutable snapshots; completed actions preserved; changed rules marked for review rather than silently deleted.
- INES never drives grade, reporting or emergency response; no official WANO/CAP classifications displayed.
- Simulated deadline anchors and missing anchors tested; clock changes deterministic; timezone rendering tested.
- Anonymous visitor completes, revises, exports and resets without sign-in; separate browsers do not share assessments.
- Supabase anon cannot write or read unpublished rows; no privileged keys; network inspection confirms no assessment data sent.
- Build, lint, typecheck, unit and end-to-end tests pass; keyboard/mobile/print checks; offline fallback labelled.
- Public deployment contains no confidential source material, real plant details or real reporting endpoints. Demo warning visible on every screen and export.

## 10. Delivery and decisions
Phase 1 scaffold/design/fixtures; phase 2 wizard and deterministic engine; phase 3 Supabase migrations and read-only library; phase 4 revisions/exports/tests; phase 5 Vercel deployment and team review. No deployment or database setup has been performed by this specification.

Decisions for Jack, Laura and John: confirm CAP reference and permission; identify WANO scheme; approve grade direction, names, dimensions and repeat uplift; decide whether/how specialist INES review appears; approve investigation options and cost assumptions; decide first-hours legal/regulator prompts; review triggers and approval roles; validate senior-leader competency alignment. The proposed demo choices are not agreed requirements. Future production requires operator-specific validated rules, secure authenticated tenancy, audit retention, formal assurance, human factors testing and operational governance. Do not convert the anonymous demo directly into a live incident tool.
