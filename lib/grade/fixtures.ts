import { z } from "zod";
import { dimensions, inputsSchema, investigationTypes, packVersion, priorStatus } from "./schemas";
import type { Assessment, Inputs, Severity } from "./types";

export const roles = ["Duty management", "Site leadership", "CNO / CEO", "Regulatory affairs", "Safety lead", "Nuclear safety", "Environmental lead", "Legal", "Communications", "Operating experience", "CAP lead"] as const;
const templateSchema = z.object({ role: z.enum(roles), action: z.string(), anchor: z.enum(["discoveredAt", "assessedAt"]).optional(), minutes: z.number().int().positive().optional() });
const predicateTypes = ["safety-review", "personnel-actual", "nuclear-either", "environment-either", "generation-actual", "repeat-ineffective", "calculated-grade", "unknown-review"] as const;
export const ruleSchema = z.object({
  id: z.string(), pack_id: z.literal(packVersion), title: z.string(),
  predicate: z.object({ type: z.enum(predicateTypes) }), action_templates: z.array(templateSchema),
  rationale: z.string(), source_label: z.literal("DEMO-1")
});
type Template = z.infer<typeof templateSchema>;
const regulatory: Template = { role: "Regulatory affairs", action: "Regulatory affairs screening review" };
export const rules = [
  ["D01", "Safety status", "safety-review", "Safety is unknown or a concern.", [{ role: "Duty management", action: "Safety status and specialist review" }]],
  ["D02", "Workplace safety", "personnel-actual", "Actual personnel severity is 4 or higher.", [{ role: "Safety lead", action: "Workplace safety review", anchor: "discoveredAt", minutes: 60 }, regulatory]],
  ["D03", "Nuclear safety", "nuclear-either", "Actual or potential nuclear safety severity is 3 or higher.", [{ role: "Nuclear safety", action: "Nuclear safety review" }, regulatory]],
  ["D04", "Environmental", "environment-either", "Actual or potential environmental severity is 3 or higher.", [{ role: "Environmental lead", action: "Environmental review" }]],
  ["D05", "Generation and KPI", "generation-actual", "Actual generation severity is 3 or higher.", [{ role: "CNO / CEO", action: "Executive and KPI review" }]],
  ["D06", "Repeat event and CAP", "repeat-ineffective", "Repeat event confirmed and prior actions ineffective.", [{ role: "CAP lead", action: "CAP effectiveness review and follow-up" }]],
  ["D07", "Leadership and commissioning", "calculated-grade", "Calculated grade is 4 or higher.", [{ role: "Site leadership", action: "Senior leadership briefing and commissioning review", anchor: "assessedAt", minutes: 120 }]],
  ["D08", "Uncertainty", "unknown-review", "Relevant structured information is unknown.", [{ role: "Duty management", action: "Resolve uncertainty with responsible specialist" }]]
].map(([id, title, type, rationale, action_templates]) => ruleSchema.parse({ id, title, pack_id: packVersion, predicate: { type }, rationale, action_templates, source_label: "DEMO-1" }));

export const scenarioSchema = z.object({
  id: z.string(), pack_id: z.literal(packVersion), title: z.string(), summary: z.string(),
  inputs: inputsSchema, expected: z.object({ grade: z.number().int().min(1).max(5), matched: z.array(z.string()), incomplete: z.boolean() }),
  published: z.literal(true)
});
export type Scenario = z.infer<typeof scenarioSchema>;
export function blankDimensions(value: Severity): Inputs["dimensions"] {
  return Object.fromEntries(dimensions.map(name => [name, { actual: value, potential: value, confidence: value === null ? "unknown" : "high", note: "" }])) as Inputs["dimensions"];
}
const demoTime = "2026-12-05T09:00:00.000Z";
const baseInputs: Inputs = {
  title: "", station: "Alder Reach Energy Centre", facts: "", occurredAt: null, discoveredAt: null,
  assessedAt: demoTime, simulationNow: demoTime, safetyStatus: "unknown", dimensions: blankDimensions(null),
  learning: "", repeat: "unknown", priorEvent: "", priorActionStatus: "unknown"
};
function fixture(id: string, title: string, summary: string, grade: number, matched: string[], changes: Partial<Inputs>, scores: Partial<Record<typeof dimensions[number], [Severity, Severity]>>): Scenario {
  const matrix = blankDimensions(1);
  for (const name of dimensions) {
    const score = scores[name];
    if (score) matrix[name] = { actual: score[0], potential: score[1], confidence: score[0] === null ? "unknown" : "high", note: "Scenario evidence." };
  }
  return {
    id, title, summary, pack_id: packVersion, published: true,
    inputs: { ...baseInputs, title, facts: summary, occurredAt: "2026-12-05T08:00:00.000Z", discoveredAt: "2026-12-05T08:15:00.000Z", dimensions: matrix, safetyStatus: "confirmed", repeat: "no", ...changes },
    expected: { grade, matched, incomplete: id === "S05" }
  };
}
export const scenarios = [
  fixture("S01", "Minor workplace near miss", "A workplace near miss with limited actual consequences and a credible minor potential consequence.", 2, [], {}, { Personnel: [1, 2] }),
  fixture("S02", "Serious workplace injury", "A workplace injury that warrants independent safety screening and leadership review.", 4, ["D02", "D07"], {}, { Personnel: [4, 4] }),
  fixture("S03", "Unplanned generation interruption", "A generation interruption with separate generation and potential nuclear safety consequences.", 3, ["D03", "D05"], {}, { Generation: [3, 1], "Nuclear safety": [1, 3] }),
  fixture("S04", "Repeat quality deviation", "A previous corrective action was ineffective. Review the effect of recurrence on the grade.", 4, ["D03", "D06", "D07"], { repeat: "yes", priorEvent: "P01", priorActionStatus: "ineffective" }, { "Nuclear safety": [1, 3] }),
  fixture("S05", "Environmental concern", "Actual environmental consequences and current safety status are still being verified.", 3, ["D01", "D04", "D08"], { safetyStatus: "unknown" }, { Environment: [null, 3] }),
  fixture("S06", "Safety-significant near miss without KPI impact", "Consider credible nuclear safety potential in a scenario with no generation interruption.", 4, ["D03", "D07"], {}, { "Nuclear safety": [1, 4] })
];
export const priorSchema = z.object({ id: z.string(), scenario_id: z.string(), summary: z.string(), action_status: z.enum(["pending", "implemented", "unknown"]), effectiveness: priorStatus });
export const priorEvents: z.infer<typeof priorSchema>[] = [
  { id: "P01", scenario_id: "S04", summary: "Earlier quality deviation", action_status: "implemented", effectiveness: "ineffective" },
  { id: "P02", scenario_id: "S01", summary: "Unrelated workplace observation", action_status: "implemented", effectiveness: "verified effective" },
  { id: "P03", scenario_id: "S03", summary: "Unrelated generation review", action_status: "pending", effectiveness: "unknown" }
];
export const optionSchema = z.object({ id: z.enum(investigationTypes), label: z.string(), illustrative_min_gbp: z.number().int().nonnegative().nullable(), illustrative_max_gbp: z.number().int().nonnegative().nullable(), description: z.string() });
export const options: z.infer<typeof optionSchema>[] = [
  { id: "local", label: "Local review", illustrative_min_gbp: null, illustrative_max_gbp: null, description: "Capture facts, local learning and proportionate follow-up." },
  { id: "basic", label: "Basic cause evaluation", illustrative_min_gbp: 1000, illustrative_max_gbp: 1000, description: "Review immediate context and contributing factors." },
  { id: "apparent", label: "Apparent cause analysis", illustrative_min_gbp: 10000, illustrative_max_gbp: 10000, description: "Test explanations against evidence and assess corrective actions." },
  { id: "full", label: "Full causal analysis", illustrative_min_gbp: 70000, illustrative_max_gbp: 100000, description: "Commission a structured, independent causal review." }
];
export const referenceSchema = z.object({ id: z.string(), title: z.string(), url: z.url().refine(url => url.startsWith("https://")), jurisdiction: z.string(), reviewed_on: z.iso.date(), note: z.string(), published: z.literal(true) });
export const references = [
  ["ONR", "Notify ONR", "https://www.onr.org.uk/about-us/contact-us/notify-onr", "UK", "Context for a separate regulatory notification workflow."],
  ["CFR", "US CFR Part 50", "https://www.govinfo.gov/content/pkg/CFR-2026-title10-vol1/xhtml/CFR-2026-title10-vol1-part50.html", "US", "Context for distinct notification and reporting workflows."],
  ["NRC", "NUREG-1022", "https://www.nrc.gov/regulations-legislation/nureg-series-publications/publications-prepared-by-nrc-staff/event-reporting-guidelines-10-cfr-5072-and-5073-nureg-1022", "US", "Example of interpretation guidance stored separately from binding requirements."],
  ["INES", "IAEA INES scale", "https://www-news.iaea.org/InesScale.aspx", "International", "Educational context for communicating nuclear and radiological significance."],
  ["INES-M", "IAEA INES manual", "https://www-pub.iaea.org/MTCD/Publications/PDF/INES2013web.pdf", "International", "Background on the three assessment areas."],
  ["IRS", "IAEA Incident Reporting System", "https://nucleus.iaea.org/Pages/irs1.aspx", "International", "Context for independent operating experience exchange."],
  ["IRS-G", "IAEA IRS guidelines", "https://www-pub.iaea.org/MTCD/Publications/PDF/SVS-19%20%28Rev.1%29web.pdf", "International", "Background on operating experience exchange."],
  ["HSE", "HSE RIDDOR", "https://www.hse.gov.uk/riddor/types-of-reportable-incidents.htm", "UK", "Context for a separate occupational screening pathway."]
].map(([id, title, url, jurisdiction, note]) => referenceSchema.parse({ id, title, url, jurisdiction, note, reviewed_on: "2026-12-05", published: true }));
export function createAssessment(scenario?: Scenario): Assessment {
  return {
    ...structuredClone(scenario?.inputs ?? baseInputs),
    schemaVersion: 1, id: crypto.randomUUID(), scenarioId: scenario?.id ?? null, packVersion,
    repeatRelevance: "", stakeholderStatuses: {}, investigation: { type: null, lead: "", recoveryLead: "", budget: null, rationale: "" },
    selectedGrade: null, rationale: "", reviewAt: null
  };
}
