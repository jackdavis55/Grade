import { actionsFor } from "./deadlines";
import { evaluate } from "./evaluate";
import { dimensions, warning } from "./schemas";
import type { Session } from "./types";

export function exportData(session: Session) {
  const { assessment, revisions } = session;
  const result = evaluate(assessment);
  return {
    warning, fictional: true, assessment, result, actions: Object.values(actionsFor(assessment, result)), revisions,
    handover: {
      schemaVersion: 1, warning, fictional: true, eventId: assessment.id, packVersion: assessment.packVersion,
      revisionId: revisions.at(-1)?.id ?? null, consequenceDimensions: assessment.dimensions,
      calculatedGrade: result.calculated, selectedGrade: assessment.selectedGrade,
      uncertainty: result.uncertainty, repeatFlag: assessment.repeat, priorActionStatus: assessment.priorActionStatus,
      repeatRelevance: assessment.repeatRelevance, investigationType: assessment.investigation.type,
      evidenceQuestions: result.uncertainty.map(item => `What evidence resolves ${item}?`),
      investigation: assessment.investigation,
      recovery: { safetyStatus: assessment.safetyStatus, lead: assessment.investigation.recoveryLead }
    }
  };
}
const value = (input: string | number | null) => input ?? "Unknown";
function cell(text: string | number | null) { return String(value(text)).replace(/[\\|<>`*_\[\]#]/g, "\\$&").replace(/[\r\n]+/g, " "); }
export function markdown(session: Session) {
  const { assessment: a, result: r, actions, revisions } = exportData(session);
  return [`# GRADE leadership brief\n\n**${warning}**`, `Rule pack: ${a.packVersion}`,
    `## Event facts\n${cell(a.title)} · ${cell(a.station)}\n\n${cell(a.facts)}\n\nOccurrence: ${value(a.occurredAt)}. Discovery: ${value(a.discoveredAt)}. Assessment: ${value(a.assessedAt)}. Assessment clock: ${value(a.simulationNow)}.`,
    `Safety status: ${a.safetyStatus}. Use approved arrangements without waiting for GRADE. This brief does not certify safety.`,
    `## Grade\nCalculated: ${value(r.calculated)}${r.incomplete ? " (incomplete)" : ""}. Selected: ${a.selectedGrade ?? "None"}. ${cell(a.rationale)}\n\nContributors: ${r.contributors.join(", ") || "None recorded"}. Repeat uplift: ${r.uplift ? "Yes" : "No"}.`,
    ["## Consequences", "| Dimension | Actual | Potential | Confidence | Evidence |", "| --- | --- | --- | --- | --- |", ...dimensions.map(name => {
      const row = a.dimensions[name];
      return `| ${name} | ${value(row.actual)} | ${value(row.potential)} | ${row.confidence} | ${cell(row.note)} |`;
    }), `\nLearning: ${cell(a.learning)}`].join("\n"),
    `## Unresolved questions\n${r.uncertainty.map(item => `- What evidence resolves ${item}?`).join("\n") || "None identified."}`,
    `## Reporting pathways\n${r.rules.map(rule => `- ${rule.id} — ${rule.status}. ${rule.reason}`).join("\n")}`,
    `## Action register\n${actions.map(action => `- ${cell(action.id.split(":")[1])} (${action.ruleIds.join(", ") || "Manual"}), ${cell(action.ownerRole)}, ${action.status}. Demo target: ${value(action.dueAt)}. Acknowledged: ${value(action.acknowledgedAt)}. ${action.review ? "Review retained action. " : ""}${cell(action.notes)}`).join("\n")}`,
    `## Investigation\n${a.investigation.type ?? "Undecided"}. Investigation lead: ${cell(a.investigation.lead)}. Independent recovery lead: ${cell(a.investigation.recoveryLead)}. Illustrative budget: ${a.investigation.budget === null ? "Undecided" : `£${a.investigation.budget}`}. ${cell(a.investigation.rationale)}`,
    `## Repeat, CAP and next review\nRepeat: ${a.repeat}. Prior event: ${a.priorEvent || "None selected"}. Prior actions: ${a.priorActionStatus}. Relevance and implications: ${cell(a.repeatRelevance) || "None recorded"}. Next review: ${value(a.reviewAt)}.`,
    `## Revision history\n${revisions.map(revision => `- ${value(revision.at)} — ${cell(revision.reason)}. Calculated grade ${value(revision.resultSnapshot.calculated)}. Selected grade ${revision.inputSnapshot.selectedGrade ?? "None"}.`).join("\n")}`
  ].join("\n\n") + "\n";
}
