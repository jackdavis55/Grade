import { rules } from "./fixtures";
import { dimensions, investigationTypes } from "./schemas";
import type { Inputs, Result, RuleStatus, Severity } from "./types";

const status = (match: boolean, unknown = false): RuleStatus => match ? "matched" : unknown ? "unresolved" : "not matched";
function threshold(minimum: number, ...values: Severity[]): RuleStatus {
  return status(values.some(value => typeof value === "number" && value >= minimum), values.includes(null));
}

export function evaluate(input: Inputs): Result {
  const scores = dimensions.flatMap(name => (["actual", "potential"] as const).map(kind => ({
    label: `${name} (${kind})`, value: input.dimensions[name][kind]
  })));
  const base = Math.max(0, ...scores.flatMap(({ value }) => typeof value === "number" ? [value] : [])) || null;
  const uncertainty = scores.filter(({ value }) => value === null).map(({ label }) => label);
  const incomplete = uncertainty.length > 0;
  const effectivenessUnknown = input.priorActionStatus === "unknown" || input.priorActionStatus === "implemented";
  const repeatReview = input.repeat === "unknown" || (input.repeat === "yes" && effectivenessUnknown);
  const uplift = input.repeat === "yes" && input.priorActionStatus === "ineffective";
  const calculated = base === null ? null : Math.min(5, base + Number(uplift));
  if (input.safetyStatus === "unknown") uncertainty.push("Safety status");
  if (repeatReview) uncertainty.push("Repeat history or prior action effectiveness");
  const matches: Record<string, RuleStatus> = {
    D01: status(input.safetyStatus !== "confirmed"),
    D02: threshold(4, input.dimensions.Personnel.actual),
    D03: threshold(3, input.dimensions["Nuclear safety"].actual, input.dimensions["Nuclear safety"].potential),
    D04: threshold(3, input.dimensions.Environment.actual, input.dimensions.Environment.potential),
    D05: threshold(3, input.dimensions.Generation.actual),
    D06: status(uplift, repeatReview && input.priorActionStatus !== "verified effective"),
    D07: status(calculated !== null && calculated >= 4, incomplete || (repeatReview && base === 3)),
    D08: status(uncertainty.length > 0)
  };
  const recorded = (value: Severity) => value ?? "unknown";
  const evidence: Record<string, string> = {
    D01: `Safety status: ${input.safetyStatus}.`,
    D02: `Personnel actual: ${recorded(input.dimensions.Personnel.actual)}.`,
    D03: `Nuclear safety actual: ${recorded(input.dimensions["Nuclear safety"].actual)}; potential: ${recorded(input.dimensions["Nuclear safety"].potential)}.`,
    D04: `Environment actual: ${recorded(input.dimensions.Environment.actual)}; potential: ${recorded(input.dimensions.Environment.potential)}.`,
    D05: `Generation actual: ${recorded(input.dimensions.Generation.actual)}.`,
    D06: `Repeat: ${input.repeat}; prior actions: ${input.priorActionStatus}.`,
    D07: `Calculated grade: ${calculated ?? "unassessed"}${incomplete ? " (incomplete)" : ""}.`,
    D08: `Evidence gaps: ${uncertainty.length}.`
  };
  return {
    base, calculated, incomplete, repeatReview, uplift,
    contributors: base === null ? [] : scores.filter(({ value }) => value === base).map(({ label }) => label),
    uncertainty,
    rules: rules.map(rule => ({
      id: rule.id, status: matches[rule.id],
      reason: `${evidence[rule.id]} ${rule.rationale}`
    })),
    suggestion: calculated === null ? null : investigationTypes[Math.min(calculated, 4) - 1]
  };
}
