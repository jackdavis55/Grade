import { actionsFor } from "./deadlines";
import { evaluate } from "./evaluate";
import type { Assessment, Revision } from "./types";

export function recordRevision(assessment: Assessment, revisions: Revision[], reason: string) {
  if (revisions.length >= 30) throw new Error("The 30-revision limit has been reached. Export this assessment before resetting.");
  if (!reason.trim()) throw new Error("Enter a review reason.");
  const result = evaluate(assessment);
  const snapshot = structuredClone({ ...assessment, stakeholderStatuses: actionsFor(assessment, result) });
  return {
    assessment: snapshot,
    revisions: [...revisions, { id: crypto.randomUUID(), at: snapshot.simulationNow, reason: reason.trim(), inputSnapshot: structuredClone(snapshot), resultSnapshot: result }]
  };
}
