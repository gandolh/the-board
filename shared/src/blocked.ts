import type { Ticket } from "./api.js";

export function conditionKey(condition: string): string {
  return condition.replace(/\s+/g, " ").trim().toLowerCase();
}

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

/** What the header says is blocked. A ticket that waits on a condition is on the Blocked by page, and isn't counted. */
export function blockedCount(lanes: readonly { tickets: readonly Pick<Ticket, "status" | "blockedBy">[] }[]): number {
  return lanes
    .flatMap((lane) => lane.tickets)
    .filter((ticket) => ticket.status === "blocked" && ticket.blockedBy === null).length;
}

export function blockedSummary(groups: readonly { tickets: readonly unknown[] }[]): string {
  const count = groups.reduce((n, group) => n + group.tickets.length, 0);
  return `${count} blocked, waiting on ${groups.length} condition${groups.length === 1 ? "" : "s"}.`;
}
