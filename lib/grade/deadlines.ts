import { rules } from "./fixtures";
import type { Action, Assessment, Result } from "./types";

export function deadline(anchor: string | null, minutes: number | null) {
  return anchor && minutes !== null ? new Date(Date.parse(anchor) + minutes * 60_000).toISOString() : null;
}
export function deadlineStatus(dueAt: string | null, now: string | null) {
  if (!dueAt || !now) return "Time unknown";
  const difference = Date.parse(dueAt) - Date.parse(now);
  return difference < 0 ? "Overdue" : difference === 0 ? "Due now" : "Upcoming";
}
export function localTime(iso: string | null, timeZone?: string) {
  return iso ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone }).format(new Date(iso)) : "Unknown";
}
export function actionsFor(assessment: Assessment, result: Result): Record<string, Action> {
  const actions: Record<string, Action> = {};
  for (const outcome of result.rules.filter(rule => rule.status !== "not matched")) {
    const rule = rules.find(rule => rule.id === outcome.id);
    for (const { role, action, anchor = null, minutes = null } of rule?.action_templates ?? []) {
      const id = `${assessment.packVersion}:${action}`;
      const previous = assessment.stakeholderStatuses[id];
      const existing = actions[id];
      actions[id] = {
        id, ruleIds: [...new Set([...(existing?.ruleIds ?? previous?.ruleIds ?? []), outcome.id])],
        ownerRole: previous?.ownerRole ?? role, status: previous?.status ?? "pending",
        anchor, minutes, dueAt: anchor ? deadline(assessment[anchor], minutes) : null,
        acknowledgedAt: previous?.acknowledgedAt ?? null, notes: previous?.notes ?? "",
        review: Boolean(previous?.review || (previous && previous.dueAt !== (anchor ? deadline(assessment[anchor], minutes) : null)))
      };
    }
  }
  for (const [id, action] of Object.entries(assessment.stakeholderStatuses)) {
    const active = actions[id];
    if (!active) actions[id] = { ...action, review: action.ruleIds.length > 0 || action.review };
    else if (action.ruleIds.some(ruleId => result.rules.find(rule => rule.id === ruleId)?.status === "not matched")) active.review = true;
  }
  return actions;
}
