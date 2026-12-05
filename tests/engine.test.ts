import { describe, expect, it } from "vitest";
import { actionsFor, deadline, deadlineStatus, localTime } from "../lib/grade/deadlines";
import { evaluate } from "../lib/grade/evaluate";
import { exportData, markdown } from "../lib/grade/exports";
import { createAssessment, scenarios } from "../lib/grade/fixtures";
import { recordRevision } from "../lib/grade/revisions";
import { sessionSchema, warning } from "../lib/grade/schemas";

describe("DEMO-1 fictional decision engine", () => {
  it.each(scenarios)("matches published expectations for $id", scenario => {
    const input = createAssessment(scenario);
    const result = evaluate(input);
    expect(result.calculated).toBe(scenario.expected.grade);
    expect(result.incomplete).toBe(scenario.expected.incomplete);
    expect(result.rules.filter(rule => rule.status === "matched").map(rule => rule.id)).toEqual(scenario.expected.matched);
    expect(evaluate(input)).toEqual(result);
  });
  it("keeps unknown inputs unresolved and supports explicit N/A", () => {
    const assessment = createAssessment();
    expect(evaluate(assessment).calculated).toBeNull();
    expect(evaluate(assessment).rules.find(rule => rule.id === "D02")?.status).toBe("unresolved");
    assessment.dimensions.Personnel.actual = "N/A";
    expect(evaluate(assessment).rules.find(rule => rule.id === "D02")?.status).toBe("not matched");
    const result = evaluate(createAssessment(scenarios[4]));
    expect(result.rules.find(rule => rule.id === "D07")?.status).toBe("unresolved");
    expect(result.rules.find(rule => rule.id === "D04")?.status).toBe("matched");
  });
  it("caps repeat escalation and keeps budget and selection independent", () => {
    const assessment = createAssessment(scenarios[3]);
    assessment.dimensions["Nuclear safety"].potential = 5;
    const result = evaluate(assessment);
    expect(result).toMatchObject({ base: 5, calculated: 5, uplift: true });
    const alternate = { ...assessment, selectedGrade: 1, investigation: { ...assessment.investigation, budget: 0 } };
    expect(evaluate(alternate)).toEqual(result);
  });
  it("deduplicates shared actions while keeping both rules and separate pathways", () => {
    const assessment = createAssessment(scenarios[1]);
    assessment.dimensions["Nuclear safety"].potential = 4;
    const result = evaluate(assessment);
    const actions = actionsFor(assessment, result);
    expect(actions["DEMO-1:Regulatory affairs screening review"].ruleIds).toEqual(["D02", "D03"]);
    expect(actions["DEMO-1:Workplace safety review"]).toBeDefined();
    expect(actions["DEMO-1:Nuclear safety review"]).toBeDefined();
    expect(actionsFor({ ...assessment, stakeholderStatuses: actions }, result)).toEqual(actions);
  });
  it("uses the distinct UTC anchors and only the simulation clock", () => {
    const assessment = createAssessment(scenarios[1]);
    const entries = actionsFor(assessment, evaluate(assessment));
    const workplace = entries["DEMO-1:Workplace safety review"];
    const commissioning = entries["DEMO-1:Senior leadership briefing and commissioning review"];
    expect(workplace.dueAt).toBe("2026-12-05T09:15:00.000Z");
    expect(commissioning.dueAt).toBe("2026-12-05T11:00:00.000Z");
    expect(deadline(null, 60)).toBeNull();
    expect(deadlineStatus(workplace.dueAt, assessment.simulationNow)).toBe("Upcoming");
    expect(deadlineStatus(workplace.dueAt, workplace.dueAt)).toBe("Due now");
    expect(deadlineStatus(workplace.dueAt, commissioning.dueAt)).toBe("Overdue");
    expect(deadlineStatus(null, assessment.simulationNow)).toBe("Time unknown");
    expect(localTime(workplace.dueAt, "America/New_York")).toContain("04:15");
  });
  it("preserves original decisions and completed actions after a re-grade", () => {
    const assessment = createAssessment(scenarios[1]);
    const actions = actionsFor(assessment, evaluate(assessment));
    const id = "DEMO-1:Workplace safety review";
    actions[id].status = "acknowledged";
    actions[id].acknowledgedAt = assessment.simulationNow;
    const first = recordRevision({ ...assessment, stakeholderStatuses: actions }, [], "Initial");
    first.assessment.dimensions.Personnel.actual = 1;
    first.assessment.dimensions.Personnel.potential = 1;
    const second = recordRevision(first.assessment, first.revisions, "Revised evidence");
    expect(second.revisions.map(item => item.resultSnapshot.calculated)).toEqual([4, 1]);
    expect(second.revisions[0].inputSnapshot.dimensions.Personnel.actual).toBe(4);
    expect(second.assessment.stakeholderStatuses[id]).toMatchObject({ status: "acknowledged", review: true });
    expect(() => recordRevision(second.assessment, Array(30).fill(second.revisions[0]), "Extra")).toThrow(/limit/);
  });
  it("validates storage and exports the fictional label and evidence gaps", () => {
    const session = sessionSchema.parse({ assessment: createAssessment(scenarios[4]), revisions: [], step: 7, complete: true });
    const data = exportData(session);
    expect(data.handover).toMatchObject({ fictional: true, schemaVersion: 1, warning });
    expect(data.handover.uncertainty).toContain("Environment (actual)");
    expect(markdown(session)).toContain(warning);
    expect(markdown(session)).toContain("D07 — unresolved");
    expect(sessionSchema.safeParse({ ...session, assessment: { ...session.assessment, schemaVersion: 99 } }).success).toBe(false);
  });
});
