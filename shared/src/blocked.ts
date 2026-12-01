import type { Ticket } from "./api.js";

/** Two conditions are the same when they match trimmed, with runs of spaces as one, ignoring case. */
export function conditionKey(condition: string): string {
  return condition.replace(/\s+/g, " ").trim().toLowerCase();
}

/**
 * Blocked tickets grouped by condition, the groups alphabetical by their
 * first spelling, the tickets in each by key. A ticket is blocked while its
 * brief or todo is in a `blocked/` folder; hidden ones are left out.
 */
export function groupBlocked(tickets: readonly Ticket[]): { condition: string; tickets: Ticket[] }[] {
  const groups = new Map<string, { condition: string; tickets: Ticket[] }>();
  for (const ticket of tickets) {
    if (ticket.blockedBy === null || ticket.hidden) continue;
    const key = conditionKey(ticket.blockedBy);
    const group = groups.get(key) ?? { condition: ticket.blockedBy.trim(), tickets: [] };
    group.tickets.push(ticket);
    groups.set(key, group);
  }
  const byText = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: "base" });
  return [...groups.values()]
    .sort((a, b) => byText(a.condition, b.condition))
    .map((group) => ({ ...group, tickets: group.tickets.sort((a, b) => a.key.localeCompare(b.key)) }));
}

/** "18 blocked, waiting on 10 conditions.", the same on the Blocked by page and in `brief-board blocked`. */
export function blockedSummary(groups: readonly { tickets: readonly unknown[] }[]): string {
  const count = groups.reduce((n, group) => n + group.tickets.length, 0);
  return `${count} blocked, waiting on ${groups.length} condition${groups.length === 1 ? "" : "s"}.`;
}
