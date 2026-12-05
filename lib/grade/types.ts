import type { z } from "zod";
import type { actionSchema, assessmentSchema, inputsSchema, resultSchema, revisionSchema, ruleStatus, sessionSchema, severity } from "./schemas";

export type Assessment = z.infer<typeof assessmentSchema>;
export type Inputs = z.infer<typeof inputsSchema>;
export type Action = z.infer<typeof actionSchema>;
export type Severity = z.infer<typeof severity>;
export type Result = z.infer<typeof resultSchema>;
export type Revision = z.infer<typeof revisionSchema>;
export type RuleStatus = z.infer<typeof ruleStatus>;
export type Session = z.infer<typeof sessionSchema>;
