import { DictationField } from "./dictation-field";
import { Bell, ClipboardList, ShieldAlert } from "lucide-react";
import { actionsFor, deadlineStatus, localTime } from "@/lib/grade/deadlines";
import { roles, rules, type optionSchema, type priorSchema } from "@/lib/grade/fixtures";
import { actionStatuses, dimensions, grades, investigationTypes, type priorStatus } from "@/lib/grade/schemas";
import type { Action, Assessment, Result, Severity } from "@/lib/grade/types";
import type { z } from "zod";

export type Options = z.infer<typeof optionSchema>[];
export type PriorEvents = z.infer<typeof priorSchema>[];
export type Change = (patch: Partial<Assessment>) => void;
export const gradeLabel = (grade: number | null) => grade === null ? "Unassessed" : `G${grade} · ${grades[grade]}`;
export const actionLabel = (action: Action) => action.id.slice(action.id.indexOf(":") + 1);
const roleChoices = [...roles, "Independent investigator", "Recovery lead"];
export function TimeField({ label, value, onChange }: { label: string; value: string | null; onChange: (time: string | null) => void }) {
  const local = value ? new Date(Date.parse(value) - new Date(value).getTimezoneOffset() * 60_000).toISOString().slice(0, 16) : "";
  return <label>{label}<input type="datetime-local" value={local} onChange={event => onChange(event.target.value ? new Date(event.target.value).toISOString() : null)} /></label>;
}
export function Note({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <DictationField label={label} maxLength={800} rows={3} value={value} onChange={onChange} />;
}
export function SafetyReminder({ status }: { status: Assessment["safetyStatus"] }) {
  return <div className={`safety-notice ${status !== "confirmed" ? "attention" : ""}`}><ShieldAlert size={19} /><div><strong>Safety status · {status === "confirmed" ? "Reported as confirmed" : status === "concern" ? "Concern" : "Unknown"}</strong><p>{status === "confirmed" ? "Refer safety confirmation to the responsible role and approved arrangements." : "Follow approved arrangements without waiting for GRADE. Seek review by the responsible specialist."}</p></div></div>;
}
export function Consequences({ assessment, change, editable }: { assessment: Assessment; change?: Change; editable?: boolean }) {
  return <><div className="table-wrap" role="region" aria-label="Consequence matrix" tabIndex={0}><table><thead><tr><th scope="col">Dimension</th><th scope="col">Actual</th><th scope="col">Potential</th><th scope="col">Confidence</th><th scope="col">Evidence and rationale</th></tr></thead><tbody>
    {dimensions.map(name => {
      const row = assessment.dimensions[name];
      const update = (patch: Partial<typeof row>) => change?.({ dimensions: { ...assessment.dimensions, [name]: { ...row, ...patch } } });
      return <tr key={name}><th scope="row">{name}</th>{(["actual", "potential"] as const).map(kind => <td key={kind}>{editable ?
        <select aria-label={`${name} ${kind}`} value={row[kind] ?? ""} onChange={event => {
          const value = event.target.value;
          update({ [kind]: (value === "" ? null : value === "N/A" ? value : Number(value)) as Severity });
        }}><option value="">Unknown</option><option>N/A</option>{grades.slice(1).map((label, index) => <option key={label} value={index + 1}>{index + 1} · {label}</option>)}</select> : row[kind] ?? "Unknown"}</td>)}
        <td>{editable ? <select aria-label={`${name} confidence`} value={row.confidence} onChange={event => update({ confidence: event.target.value as typeof row.confidence })}>{["unknown", "low", "medium", "high"].map(value => <option key={value}>{value}</option>)}</select> : row.confidence}</td>
        <td>{editable ? <DictationField label={`${name} evidence and rationale`} labelText="Evidence note" value={row.note} maxLength={800} onChange={note => update({ note })} /> : row.note || "—"}</td>
      </tr>;
    })}
  </tbody></table></div>{editable && <Note label="Potential learning significance" value={assessment.learning} onChange={learning => change?.({ learning })} />}</>;
}
export function RuleOutcomes({ result }: { result: Result }) {
  return <div className="stack">{result.rules.map(outcome => {
    const rule = rules.find(item => item.id === outcome.id)!;
    return <article className="rule-row" key={rule.id}><div className="section-heading"><strong>{rule.id} · {rule.title}</strong><span className={`pill ${outcome.status === "unresolved" ? "amber" : outcome.status === "matched" ? "teal" : ""}`}>{outcome.status}</span></div><p>{outcome.reason}</p><small>{rule.source_label} · {rule.action_templates.map(template => template.action).join("; ")}</small></article>;
  })}</div>;
}
export function Ines() {
  const labels = ["Below scale / deviation", "Anomaly", "Incident", "Serious incident", "Accident with local consequences", "Accident with wider consequences", "Serious accident", "Major accident"];
  return <details className="rule-row"><summary><strong>INES educational reference · No rating assigned</strong></summary><p>Specialist review considers people and the environment, radiological barriers and control, and defence in depth.</p><ol start={0}>{labels.map(label => <li key={label}>{label}</li>)}</ol></details>;
}
export function GradeFields({ assessment, result, change }: { assessment: Assessment; result: Result; change: Change }) {
  return <div className="stack">
    <div className="grade-block"><small>Calculated grade</small><h2>{gradeLabel(result.calculated)}{result.incomplete && <small> · Incomplete</small>}</h2><p>Base {gradeLabel(typeof result.base === "number" ? result.base : null)}. {result.uplift ? "Repeat policy applies a one-level uplift, capped at G5." : "No confirmed repeat uplift."}</p><p>Highest contributing scores · {result.contributors.join(", ") || "No scores recorded"}</p></div>
    <label>Selected grade<select value={assessment.selectedGrade ?? ""} onChange={event => change({ selectedGrade: event.target.value ? Number(event.target.value) : null })}><option value="">No alternate selected</option>{grades.slice(1).map((label, index) => <option key={label} value={index + 1}>G{index + 1} · {label}</option>)}</select></label>
    <Note label="Selected grade rationale" value={assessment.rationale} onChange={rationale => change({ rationale })} />
    <Ines />
  </div>;
}
export function RepeatFields({ assessment, result, change, priorEvents }: { assessment: Assessment; result: Result; change: Change; priorEvents: PriorEvents }) {
  return <div className="stack">
    <label>Has this happened before?<select value={assessment.repeat} onChange={event => change({ repeat: event.target.value as Assessment["repeat"] })}>{["unknown", "yes", "no"].map(value => <option key={value}>{value}</option>)}</select></label>
    <label>Prior event<select value={assessment.priorEvent} onChange={event => change({ priorEvent: event.target.value, priorActionStatus: priorEvents.find(item => item.id === event.target.value)?.effectiveness ?? "unknown" })}><option value="">None selected</option>{priorEvents.map(item => <option key={item.id} value={item.id}>{item.summary} · {item.action_status}</option>)}</select></label>
    <label>Prior action implementation and effectiveness<select value={assessment.priorActionStatus} onChange={event => change({ priorActionStatus: event.target.value as z.infer<typeof priorStatus> })}>{["unknown", "implemented", "verified effective", "ineffective"].map(value => <option key={value}>{value}</option>)}</select></label>
    <Note label="Explain relevance and implications" value={assessment.repeatRelevance} onChange={repeatRelevance => change({ repeatRelevance })} />
    {(result.repeatReview || result.uplift || assessment.repeat === "yes") && <p className="rule-row">Review prior action quality and evidence of effectiveness. Record learning for corrective action follow-up.</p>}
  </div>;
}
export function ActionRegister({ assessment, result, change }: { assessment: Assessment; result: Result; change?: Change }) {
  const actions = Object.values(actionsFor(assessment, result));
  function store(action: Action) {
    change?.({ stakeholderStatuses: { ...assessment.stakeholderStatuses, [action.id]: action } });
  }
  return <div className="stack">
    {change && <><TimeField label="Assessment clock (local time)" value={assessment.simulationNow} onChange={simulationNow => change({ simulationNow })} />
      <label>Add stakeholder role<select value="" onChange={event => {
        const ownerRole = event.target.value;
        if (ownerRole) store({ id: `manual:${ownerRole}`, ruleIds: [], ownerRole, status: "pending", anchor: null, minutes: null, dueAt: null, acknowledgedAt: null, notes: "", review: false });
      }}><option value="">Choose a role</option>{roles.filter(role => !actions.some(action => action.id === `manual:${role}`)).map(role => <option key={role}>{role}</option>)}</select></label>
      <p>Seek specialist advice about legal or police involvement where relevant. Use this register to record who has been informed.</p>
    </>}
    {!actions.length && <p>No candidate actions based on the recorded inputs.</p>}
    {actions.map(action => <article className="rule-row" key={action.id}>
      <div className="section-heading"><strong>{actionLabel(action)}</strong><span className="pill">{action.ruleIds.join(" · ") || "Manual"}</span></div>
      {action.review && <p className="amber-text">Review retained action · rule or timing changed.</p>}
      {action.anchor && <p>Demo target · {localTime(action.dueAt)} · {deadlineStatus(action.dueAt, assessment.simulationNow)}</p>}
      {change ? <><div className="form-grid"><label>Owner role<select value={action.ownerRole} onChange={event => store({ ...action, ownerRole: event.target.value })}>{roles.map(role => <option key={role}>{role}</option>)}</select></label>
        <label>Action status<select aria-label={`${actionLabel(action)} status`} value={action.status} onChange={event => {
          const status = event.target.value as Action["status"];
          store({ ...action, status, acknowledgedAt: status === "acknowledged" ? assessment.simulationNow : null });
        }}>{actionStatuses.map(value => <option key={value}>{value}</option>)}</select></label></div>
        <Note label={action.status === "not applicable" ? "Not applicable rationale" : "Action note"} value={action.notes} onChange={notes => store({ ...action, notes })} />
      </> : <p>{action.ownerRole} · {action.status}{action.notes && ` · ${action.notes}`}</p>}
      {action.status === "acknowledged" && <small>Acknowledged at · {localTime(action.acknowledgedAt)}</small>}
    </article>)}
  </div>;
}
export function InvestigationFields({ assessment, result, change, options }: { assessment: Assessment; result: Result; change: Change; options: Options }) {
  const current = assessment.investigation;
  const update = (patch: Partial<typeof current>) => change({ investigation: { ...current, ...patch } });
  return <div className="stack">
    <p className="rule-row"><strong>Suggested scope · {options.find(item => item.id === result.suggestion)?.label ?? "Review required"}</strong>{(result.incomplete || result.repeatReview || result.uplift) && <><br />Review scope as evidence and prior action effectiveness become clearer.</>}</p>
    <fieldset><legend>Chosen investigation type</legend><div className="stack">{investigationTypes.map(type => {
      const item = options.find(option => option.id === type)!;
      return <label className="radio-card" key={type}><input type="radio" name="investigation" checked={current.type === type} onChange={() => update({ type })} /><span><strong>{item.label}</strong><small>{item.description} {item.illustrative_min_gbp !== null && `Illustrative ${item.illustrative_min_gbp.toLocaleString("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 })}${item.illustrative_max_gbp !== item.illustrative_min_gbp ? `–£${item.illustrative_max_gbp?.toLocaleString("en-GB")}` : ""}.`}</small></span></label>;
    })}</div></fieldset>
    <div className="form-grid">
      <label>Investigation lead<select aria-label="Investigation lead" value={current.lead} onChange={event => update({ lead: event.target.value })}><option value="">Choose role</option>{roleChoices.map(role => <option key={role}>{role}</option>)}</select></label>
      <label>Independent recovery lead<select aria-label="Independent recovery lead" value={current.recoveryLead} onChange={event => update({ recoveryLead: event.target.value })}><option value="">Choose role</option>{roleChoices.map(role => <option key={role}>{role}</option>)}</select></label>
      <label>Illustrative budget (£)<input type="number" min={0} value={current.budget ?? ""} onChange={event => update({ budget: event.target.value && event.target.valueAsNumber >= 0 ? event.target.valueAsNumber : null })} /></label>
    </div>
    <Note label="Investigation rationale" value={current.rationale} onChange={rationale => update({ rationale })} />
    <p>Keep recovery and investigation independent. Preserve evidence through approved arrangements and treat people fairly. Consider budget alongside the scope decision.</p>
  </div>;
}
export function LiveSummary({ assessment, result }: { assessment: Assessment; result: Result }) {
  const candidates = result.rules.filter(outcome => outcome.status !== "not matched");
  return <aside className="card live-summary" aria-label="Live assessment summary">
    <div className="summary-title"><ClipboardList size={18} /><h2>Live summary</h2></div>
    <div className="grade-block" aria-live="polite"><small>Calculated grade</small><h3>{gradeLabel(result.calculated)}</h3>{result.incomplete && <span className="pill amber">Incomplete</span>}<p>Selected · {assessment.selectedGrade === null ? "None" : gradeLabel(assessment.selectedGrade)}</p></div>
    <div className="summary-section"><h3><Bell size={15} /> Candidate pathways</h3>{candidates.length ? <ul className="candidate-list">{candidates.map(outcome => <li key={outcome.id}><strong>{outcome.id}</strong><span>{rules.find(rule => rule.id === outcome.id)?.title}<small>{outcome.status}</small></span></li>)}</ul> : <p>No current candidates.</p>}</div>
    <div className="summary-section"><h3>Unresolved items <span className="pill">{result.uncertainty.length}</span></h3>{result.uncertainty.length > 0 && <details><summary>Show evidence gaps</summary><ul>{result.uncertainty.map(item => <li key={item}>{item}</li>)}</ul></details>}</div>
  </aside>;
}
