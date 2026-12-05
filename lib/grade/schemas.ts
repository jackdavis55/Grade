import { z } from "zod";

export const packVersion = "DEMO-1";
export const warning = "Demo workspace — sample data only. For live events and regulatory reporting, follow approved arrangements.";
export const dimensions = ["Nuclear safety", "Radiological safety", "Personnel", "Environment", "Regulatory", "Generation", "Financial", "Reputation"] as const;
export const grades = ["Unassessed", "Low", "Minor", "Significant", "Major", "Critical"];
export const severity = z.union([z.number().int().min(1).max(5), z.literal("N/A"), z.null()]);
export const safety = z.enum(["confirmed", "unknown", "concern"]);
export const repeat = z.enum(["yes", "no", "unknown"]);
export const priorStatus = z.enum(["implemented", "verified effective", "ineffective", "unknown"]);
export const investigationTypes = ["local", "basic", "apparent", "full"] as const;
export const timing = z.iso.datetime().nullable();
const note = z.string().max(800);
const dimension = z.object({ actual: severity, potential: severity, confidence: z.enum(["unknown", "low", "medium", "high"]), note });
export const inputsSchema = z.object({
  title: z.string().max(120), station: z.string().max(120),
  occurredAt: timing, discoveredAt: timing, assessedAt: timing, simulationNow: timing,
  safetyStatus: safety, facts: note, dimensions: z.record(z.enum(dimensions), dimension),
  learning: note, repeat, priorEvent: z.string(), priorActionStatus: priorStatus
});
export const actionStatuses = ["pending", "already informed", "acknowledged", "not applicable"] as const;
export const actionSchema = z.object({
  id: z.string(), ruleIds: z.array(z.string()), ownerRole: z.string(), status: z.enum(actionStatuses),
  anchor: z.enum(["discoveredAt", "assessedAt"]).nullable(), dueAt: timing,
  acknowledgedAt: timing, notes: note, review: z.boolean(), minutes: z.number().nullable()
});
export const assessmentSchema = inputsSchema.extend({
  schemaVersion: z.literal(1), id: z.string(), scenarioId: z.string().nullable(), packVersion: z.literal(packVersion),
  repeatRelevance: note.default(""),
  stakeholderStatuses: z.record(z.string(), actionSchema),
  investigation: z.object({
    type: z.enum(investigationTypes).nullable(), lead: z.string(), recoveryLead: z.string(),
    budget: z.number().nonnegative().nullable(), rationale: note
  }),
  selectedGrade: z.number().int().min(1).max(5).nullable(), rationale: note, reviewAt: timing
});
export const ruleStatus = z.enum(["matched", "unresolved", "not matched"]);
export const resultSchema = z.object({
  base: severity, calculated: z.number().int().min(1).max(5).nullable(), incomplete: z.boolean(), repeatReview: z.boolean(),
  uplift: z.boolean(), contributors: z.array(z.string()), uncertainty: z.array(z.string()),
  rules: z.array(z.object({ id: z.string(), status: ruleStatus, reason: z.string() })),
  suggestion: z.enum(investigationTypes).nullable()
});
export const revisionSchema = z.object({
  id: z.string(), at: timing, reason: note, inputSnapshot: assessmentSchema, resultSnapshot: resultSchema
});
export const sessionSchema = z.object({
  assessment: assessmentSchema, revisions: z.array(revisionSchema).max(30), step: z.number().int().min(0).max(7),
  complete: z.boolean(), reviewReason: note.default(""), newFacts: note.default("")
});
