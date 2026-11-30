import { describe, expect, it } from "vitest";
import type { Ticket } from "./api.js";
import { blockedSummary, conditionKey, groupBlocked } from "./blocked.js";

const ticket = (key: string, blockedBy: string | null, hidden = false): Ticket => ({
  key,
  project: "p",
  number: null,
  title: `Title ${key}`,
  summary: "",
  summarySource: "sync",
  briefPath: "corpus/todos/blocked/x.md",
  tags: [],
  status: "backlog",
  hidden,
  createdAt: "2026-11-01T09:00:00.000Z",
  updatedAt: "2026-11-01T09:00:00.000Z",
  statusChangedAt: "2026-11-01T09:00:00.000Z",
  run: null,
  openQuestions: 0,
  blockedBy,
  sprint: 1,
});

describe("blocked tickets by condition", () => {
  it("treats conditions as the same when they differ only in case and spacing", () => {
    expect(conditionKey("  A  stronger\tmachine ")).toBe("a stronger machine");
  });

  it("groups alphabetically by first spelling, tickets by key, and leaves out open and hidden ones", () => {
    const groups = groupBlocked([
      ticket("p:b", "the home media machine"),
      ticket("p-14", "A stronger machine"),
      ticket("p:open", null),
      ticket("p:hid", "a stronger machine", true),
      ticket("p-02", "a  stronger machine"),
    ]);
    expect(groups.map((g) => [g.condition, g.tickets.map((t) => t.key)])).toEqual([
      ["A stronger machine", ["p-02", "p-14"]],
      ["the home media machine", ["p:b"]],
    ]);
  });

  it("words the summary with singular forms", () => {
    expect(blockedSummary(groupBlocked([ticket("p-01", "x")]))).toBe("1 blocked, waiting on 1 condition.");
    expect(blockedSummary(groupBlocked([ticket("p-01", "x"), ticket("p-02", "y")]))).toBe(
      "2 blocked, waiting on 2 conditions.",
    );
  });
});
