"use client";

import { DictationField } from "./dictation-field";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Bell, ClipboardCheck, ClipboardList, FileDown, Gauge, History, Printer, RotateCcw, ShieldCheck, Users } from "lucide-react";
import { ActionRegister, Consequences, GradeFields, InvestigationFields, LiveSummary, Note, RepeatFields, RuleOutcomes, SafetyReminder, TimeField, gradeLabel, type Options, type PriorEvents } from "./assessment-fields";
import { actionsFor, localTime } from "@/lib/grade/deadlines";
import { evaluate } from "@/lib/grade/evaluate";
import { exportData, markdown } from "@/lib/grade/exports";
import { createAssessment, type Scenario } from "@/lib/grade/fixtures";
import { recordRevision } from "@/lib/grade/revisions";
import { sessionSchema, warning } from "@/lib/grade/schemas";
import type { Assessment, Session } from "@/lib/grade/types";

const stages = [
  ["Is it safe?", "Record the event and its current safety status.", ShieldCheck],
  ["Consequences", "Assess actual effects and credible potential separately. Leave gaps as unknown.", ClipboardList],
  ["Thresholds", "Review each screening rule independently as the evidence develops.", Bell],
  ["Grade", "Review the calculated grade and record a rationale for any alternate selection.", Gauge],
  ["Seen before?", "Consider recurrence and whether previous actions worked.", History],
  ["Who must know?", "Track actions, owners and acknowledgements.", Users],
  ["Investigation", "Choose the scope, responsibilities and illustrative budget.", ClipboardCheck],
  ["Re-grade", "Record a review reason and preserve a snapshot of the decision.", History]
] as const;
const storageKey = "grade-assessment-v1";
function start(scenario?: Scenario): Session {
  return { assessment: createAssessment(scenario), revisions: [], step: 0, complete: false, reviewReason: "", newFacts: "" };
}
function download(filename: string, contents: string, type: string) {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function AssessmentWorkspace({ scenarios, priorEvents, options, source }: { scenarios: Scenario[]; priorEvents: PriorEvents; options: Options; source: string }) {
  const [session, setSession] = useState<Session>();
  const [message, setMessage] = useState("");
  const [storageMessage, setStorageMessage] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      let current: Session | undefined;
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored) current = sessionSchema.parse(JSON.parse(stored));
      } catch {
        setStorageMessage("The saved assessment could not be loaded. Reset to clear invalid data.");
      }
      try {
        const requested = sessionStorage.getItem("grade-requested-scenario");
        sessionStorage.removeItem("grade-requested-scenario");
        const scenario = scenarios.find(item => item.id === requested);
        if (scenario && (!current || window.confirm("Replace the current assessment with this scenario?"))) {
          current = start(scenario);
          localStorage.setItem(storageKey, JSON.stringify(current));
          setStorageMessage("");
        }
      } catch {
        setStorageMessage("Browser storage is unavailable. You can assess and export in this tab.");
      }
      setSession(current ?? start());
    }, 0);
    return () => window.clearTimeout(timer);
  }, [scenarios]);

  if (!session) return <p role="status">Loading browser assessment…</p>;
  const { assessment: a, step, revisions, reviewReason, newFacts } = session;
  const result = evaluate(a);
  const actions = actionsFor(a, result);
  const previous = revisions.at(-1);
  const investigationOption = options.find(item => item.id === a.investigation.type);
  const previousRules = previous?.resultSnapshot.rules.filter(rule => rule.status !== "not matched") ?? [];
  const currentRules = result.rules.filter(rule => rule.status !== "not matched");
  const describeRules = (list: typeof currentRules) => list.map(rule => `${rule.id} (${rule.status})`).join(", ") || "None";

  function save(next: Session) {
    setSession(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setStorageMessage("");
    } catch {
      setStorageMessage("Changes could not be saved in this browser. Export before leaving this tab.");
    }
  }
  function change(patch: Partial<Assessment>) {
    const assessment = { ...a, ...patch };
    const nextResult = evaluate(assessment);
    const changedRules = new Set(nextResult.rules.filter(rule => result.rules.find(old => old.id === rule.id)?.status !== rule.status).map(rule => rule.id));
    const seen = { ...actions, ...patch.stakeholderStatuses };
    assessment.stakeholderStatuses = actionsFor({ ...assessment, stakeholderStatuses: seen }, nextResult);
    for (const [id, action] of Object.entries(assessment.stakeholderStatuses)) {
      if (seen[id] && action.ruleIds.some(rule => changedRules.has(rule))) action.review = true;
    }
    save({ ...session!, assessment });
    setMessage("");
  }
  function go(next: number, complete = false) {
    save({ ...session!, step: next, complete });
    setMessage("");
    requestAnimationFrame(() => heading.current?.focus());
  }
  function choose(id: string) {
    if ((a.scenarioId || a.title || a.facts || revisions.length) && !window.confirm("Replace the current assessment? Export first if you need to keep it.")) return;
    save(start(scenarios.find(item => item.id === id)));
  }
  function reset() {
    if (!window.confirm("Delete this assessment, action register and revision history from this browser?")) return;
    try {
      localStorage.removeItem(storageKey);
      sessionStorage.removeItem("grade-requested-scenario");
      setStorageMessage("");
    } catch {
      setStorageMessage("Browser storage could not be cleared.");
    }
    setSession(start());
    setMessage("Assessment reset.");
    requestAnimationFrame(() => heading.current?.focus());
  }
  function finish() {
    if (a.selectedGrade !== null && !a.rationale.trim()) {
      setMessage("Add a rationale for the selected grade in Grade.");
      return;
    }
    if (Object.values(actions).some(action => action.status === "not applicable" && !action.notes.trim())) {
      setMessage("Add a rationale for each action marked not applicable in Who must know?");
      return;
    }
    if (a.investigation.lead && a.investigation.lead === a.investigation.recoveryLead) {
      setMessage("Choose independent lead roles in Investigation.");
      return;
    }
    try {
      const facts = [a.facts, newFacts.trim()].filter(Boolean).join("\n\n");
      if (facts.length > 800) throw new Error("Shorten the combined event facts to 800 characters.");
      const snapshot = recordRevision({ ...a, facts }, revisions, reviewReason || (revisions.length ? "" : "Initial assessment"));
      save({ ...session!, ...snapshot, complete: true, reviewReason: "", newFacts: "" });
      setMessage("");
      requestAnimationFrame(() => heading.current?.focus());
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Review could not be recorded.");
    }
  }
  const CurrentIcon = stages[step][2];

  return <>
    <div className="page-heading"><div><span className="eyebrow">DEMO-1 · ASSESSMENT</span><h1>{session.complete ? "Leadership brief" : "Event assessment"}</h1><p>{a.title || "Assess an event in eight stages."}</p></div><div className="assessment-tools"><span className="pill">{source}</span><button className="text-link muted" onClick={reset}><RotateCcw size={15} /> Reset assessment</button></div></div>
    {storageMessage && <p role="alert" className="safety-notice attention">{storageMessage}</p>}
    {message && step !== 7 && <p role="status" className="safety-notice">{message}</p>}
    <SafetyReminder status={a.safetyStatus} />
    {!session.complete ? <div className="wizard">
      <nav className="card stepper" aria-label="Assessment stages"><h2>Assessment stages</h2><progress value={step + 1} max={8} aria-label="Current stage" /><ol>{stages.map(([title, , Icon], index) => <li key={title}><button className={index === step ? "current" : ""} aria-current={index === step ? "step" : undefined} onClick={() => go(index)}><Icon size={16} /><span>{title}</span></button></li>)}</ol></nav>
      <section key={a.id} className="card step-content">
        <div className="step-header"><span className="icon-tile"><CurrentIcon size={21} /></span><div><small>STAGE {step + 1} OF 8</small><h2 ref={heading} tabIndex={-1}>{stages[step][0]}</h2></div></div>
        <p className="step-description">{stages[step][1]}</p>
        {step === 0 && <div className="stack">
          <label>Event scenario<select value={a.scenarioId ?? ""} onChange={event => choose(event.target.value)}><option value="">Blank assessment</option>{scenarios.map(item => <option key={item.id} value={item.id}>{item.id} · {item.title}</option>)}</select></label>
          <Link className="text-link" href="/scenarios">Explore the scenario library <ArrowRight size={15} /></Link>
          <label>Safety status<select value={a.safetyStatus} onChange={event => change({ safetyStatus: event.target.value as Assessment["safetyStatus"] })}><option value="unknown">Unknown</option><option value="confirmed">Confirmed by responsible role</option><option value="concern">Concern</option></select></label>
          <div className="form-grid"><DictationField label="Event title" value={a.title} maxLength={120} onChange={title => change({ title })} /><DictationField label="Station / unit" value={a.station} maxLength={120} onChange={station => change({ station })} /></div>
          <div className="form-grid"><TimeField label="Occurrence (local time)" value={a.occurredAt} onChange={occurredAt => change({ occurredAt })} /><TimeField label="Discovery (local time)" value={a.discoveredAt} onChange={discoveredAt => change({ discoveredAt })} /><TimeField label="Assessment (local time)" value={a.assessedAt} onChange={assessedAt => change({ assessedAt })} /></div>
          <Note label="Known facts" value={a.facts} onChange={facts => change({ facts })} />
          <small>Keep recovery separate from the assessment.</small>
        </div>}
        {step === 1 && <Consequences assessment={a} change={change} editable />}
        {step === 2 && <RuleOutcomes result={result} />}
        {step === 3 && <GradeFields assessment={a} result={result} change={change} />}
        {step === 4 && <RepeatFields assessment={a} result={result} change={change} priorEvents={priorEvents} />}
        {step === 5 && <ActionRegister assessment={a} result={result} change={change} />}
        {step === 6 && <InvestigationFields assessment={a} result={result} change={change} options={options} />}
        {step === 7 && <div className="stack">
          {previous && <div className="rule-row"><h3>Previous decision and current assessment</h3><p>Calculated · {gradeLabel(previous.resultSnapshot.calculated)} → {gradeLabel(result.calculated)}</p><p>Selected · {previous.inputSnapshot.selectedGrade === null ? "None" : gradeLabel(previous.inputSnapshot.selectedGrade)} → {a.selectedGrade === null ? "None" : gradeLabel(a.selectedGrade)}</p><p>Previous pathways · {describeRules(previousRules)}</p><p>Current pathways · {describeRules(currentRules)}</p></div>}
          <TimeField label="Next review (local time)" value={a.reviewAt} onChange={reviewAt => change({ reviewAt })} />
          <Note label="New facts" value={newFacts} onChange={newFacts => save({ ...session, newFacts })} />
          <Note label="Review reason" value={reviewReason} onChange={reviewReason => save({ ...session, reviewReason })} />
          <p>Update structured answers in the earlier stages when new facts change a consequence or threshold.</p>
        </div>}
        <div className="wizard-controls">
          <button className="button" disabled={step === 0} onClick={() => go(step - 1)}><ArrowLeft size={16} /> Back</button>
          <small>{storageMessage ? "Browser session" : "Saved in this browser"}</small>
          {step < 7 ? <button className="button primary" onClick={() => go(step + 1)}>Next <ArrowRight size={16} /></button> : <button className="button primary" onClick={finish}>Complete assessment <ArrowRight size={16} /></button>}
        </div>
        {message && step === 7 && <p role="alert" className="amber-text">{message}</p>}
      </section>
      <LiveSummary assessment={a} result={result} />
    </div> : <>
      <div className="button-row result-controls">
        <button className="button primary" onClick={() => go(0)}><History size={17} /> Revise assessment</button>
        <button className="button" onClick={() => window.print()}><Printer size={16} /> Print brief</button>
        <button className="button" onClick={() => download("GRADE-leadership-brief.md", markdown(session), "text/markdown")}><FileDown size={16} /> Markdown</button>
        <button className="button" onClick={() => download("GRADE-assessment.json", JSON.stringify(exportData(session), null, 2), "application/json")}><FileDown size={16} /> JSON</button>
        <button className="button" onClick={() => download("GRADE-review-handover.json", JSON.stringify(exportData(session).handover, null, 2), "application/json")}><FileDown size={16} /> Review handover</button>
      </div>
      <section className="card result-brief">
        <p className="print-only">{warning}</p><span className="pill teal">Assessment complete</span><h2 ref={heading} tabIndex={-1}>{gradeLabel(result.calculated)} {result.incomplete && <small>· Incomplete</small>}</h2>
        <p>Calculated grade · {a.packVersion}. Selected grade · {a.selectedGrade === null ? "None" : gradeLabel(a.selectedGrade)}.</p>
        {a.rationale && <p>{a.rationale}</p>}
        <p>Highest contributors · {result.contributors.join(", ") || "None recorded"}</p>
        <h3>Event facts</h3><p>{a.title || "Untitled event"} · {a.station}</p><p className="preserve-lines">{a.facts}</p>
        <p>Occurrence · {localTime(a.occurredAt)}. Discovery · {localTime(a.discoveredAt)}. Assessment · {localTime(a.assessedAt)}.</p>
        <p>Assessment clock · {localTime(a.simulationNow)}. Next review · {localTime(a.reviewAt)}.</p>
        <h3>Consequences</h3><Consequences assessment={a} />{a.learning && <p>Potential learning · {a.learning}</p>}
        <h3>Unresolved items</h3>{result.uncertainty.length ? <ul>{result.uncertainty.map(item => <li key={item}>{item}</li>)}</ul> : <p>None identified.</p>}
        <h3>Reporting pathways</h3><RuleOutcomes result={result} />
        <h3>Action register</h3><ActionRegister assessment={a} result={result} />
        <h3>Investigation decision</h3><p>{investigationOption?.label ?? "Undecided"}. Investigation lead · {a.investigation.lead || "Undecided"}. Recovery lead · {a.investigation.recoveryLead || "Undecided"}.</p><p>Illustrative budget · {a.investigation.budget === null ? "Undecided" : `£${a.investigation.budget.toLocaleString("en-GB")}`}. {a.investigation.rationale}</p>
        <h3>Repeat and CAP</h3><p>Repeat · {a.repeat}. Prior event · {priorEvents.find(item => item.id === a.priorEvent)?.summary ?? "None selected"}. Prior action status · {a.priorActionStatus}. {result.uplift ? "Repeat uplift applied. Review corrective action effectiveness." : result.repeatReview ? "Repeat history needs review." : ""}</p>
        {a.repeatRelevance && <p className="preserve-lines"><strong>Relevance and implications</strong> · {a.repeatRelevance}</p>}
        <h3>Revision history</h3><ol className="timeline">{revisions.map(revision => <li key={revision.id}><strong>{localTime(revision.at)} · {gradeLabel(revision.resultSnapshot.calculated)}</strong><p>{revision.reason}</p><details><summary>View preserved decision</summary><p>Selected · {revision.inputSnapshot.selectedGrade === null ? "None" : gradeLabel(revision.inputSnapshot.selectedGrade)}. {revision.inputSnapshot.rationale}</p><p>Pathways · {describeRules(revision.resultSnapshot.rules.filter(rule => rule.status !== "not matched"))}</p><p>{revision.inputSnapshot.facts}</p>{revision.inputSnapshot.repeatRelevance && <p>Repeat relevance and implications · {revision.inputSnapshot.repeatRelevance}</p>}</details></li>)}</ol>
        <h3>Review handover</h3><p>A structured record of consequences, open evidence questions, repeat findings, investigation scope and recovery context for the next reviewer.</p>
      </section>
    </>}
  </>;
}
