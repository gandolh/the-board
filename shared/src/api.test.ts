import { describe, expect, it } from "vitest";
import * as api from "./api.js";
import {
  agentTypeSchema,
  boardQuerySchema,
  commentRequestSchema,
  moveRequestSchema,
  openRun,
  questionParamsSchema,
  runSchema,
  startRequestSchema,
  syncRequestSchema,
  tagsRequestSchema,
  ticketSchema,
  upsertTicketRequestSchema,
} from "./api.js";

const now = new Date().toISOString();

describe("the API contract", () => {
  it("parses a ticket", () => {
    const ticket = {
      key: "atrium-82",
      project: "atrium",
      number: 82,
      title: "The Jukebox page",
      summary: "A remote for the Discord bot.",
      summarySource: "sync",
      briefPath: "corpus/briefs/done/82-jukebox-page.md",
      tags: ["jukebox"],
      status: "done",
      hidden: false,
      createdAt: now,
      updatedAt: now,
      statusChangedAt: now,
      run: null,
      openQuestions: 0,
      blockedBy: null,
      sprint: 2,
    };
    expect(ticketSchema.parse(ticket)).toEqual(ticket);
  });

  it("parses a ticket's run, open or ended, and says which is open", () => {
    const run = {
      id: 1,
      author: "agent",
      message: null,
      startedAt: now,
      lastHeardAt: now,
      stale: false,
      endedAt: null,
      ended: null,
      endedTo: null,
    };
    expect(runSchema.parse(run)).toEqual(run);
    expect(openRun({ run })).toEqual(run);
    const moved = { ...run, endedAt: now, ended: "moved", endedTo: "ready_for_deploy" };
    expect(runSchema.parse(moved)).toEqual(moved);
    expect(openRun({ run: runSchema.parse(moved) })).toBeNull();
    expect(openRun({ run: null })).toBeNull();
    expect(runSchema.safeParse({ ...moved, ended: "abandoned" }).success).toBe(false);
  });

  it("takes questions on a move, a comment and a start, and refuses an empty one", () => {
    expect(moveRequestSchema.parse({ to: "done", questions: [" Tabs too? "] }).questions).toEqual(["Tabs too?"]);
    expect(commentRequestSchema.safeParse({ body: "note", questions: [""] }).success).toBe(false);
    expect(startRequestSchema.parse({}).questions).toBeUndefined();
    expect(questionParamsSchema.parse({ key: "p-1", number: "2" })).toEqual({ key: "p-01", number: 2 });
    expect(questionParamsSchema.safeParse({ key: "p-01", number: "0" }).success).toBe(false);
  });

  it("defaults the board to 14 days of Done", () => {
    expect(boardQuerySchema.parse({})).toEqual({ doneDays: 14 });
    expect(boardQuerySchema.parse({ doneDays: "30", tag: "ui" })).toEqual({ doneDays: 30, tag: "ui" });
  });

  it("leaves a ticket's tags out unless the upsert names them, so an update keeps them", () => {
    const brief = { title: "T", summary: "", briefPath: "corpus/briefs/todo/01-t.md" };
    expect(upsertTicketRequestSchema.parse(brief).tags).toBeUndefined();
    expect(upsertTicketRequestSchema.parse({ ...brief, tags: [] }).tags).toEqual([]);
  });

  it("takes a tag change: lower-case hyphenated adds, at least one tag, never the same tag both ways", () => {
    expect(tagsRequestSchema.parse({ add: ["server-structure"] })).toEqual({ add: ["server-structure"], remove: [] });
    expect(tagsRequestSchema.parse({ remove: ["Odd Tag"] })).toEqual({ add: [], remove: ["Odd Tag"] });
    for (const bad of [{}, { add: ["Server"] }, { add: ["a b"] }, { add: ["x"], remove: ["x"] }]) {
      expect(tagsRequestSchema.safeParse(bad).success, JSON.stringify(bad)).toBe(false);
    }
  });

  it("rejects a move to a status that does not exist", () => {
    expect(moveRequestSchema.safeParse({ to: "closed" }).success).toBe(false);
  });

  it("takes a brief's state as todo, blocked, done or superseded only", () => {
    const brief = { number: 1, title: "T", summary: "", briefPath: "corpus/briefs/todo/01-t.md" };
    expect(
      syncRequestSchema.safeParse({ projects: [{ project: "p", briefs: [{ ...brief, state: "done" }] }] }).success,
    ).toBe(true);
    expect(
      syncRequestSchema.safeParse({ projects: [{ project: "p", briefs: [{ ...brief, state: "archived" }] }] }).success,
    ).toBe(false);
  });

  it("takes a project's open todos, or none from an older CLI, and a todo ticket with no number", () => {
    const todo = { slug: "linux-apps-sound", title: "Sound", summary: "", path: "corpus/todos/linux-apps-sound.md" };
    expect(syncRequestSchema.parse({ projects: [{ project: "p", briefs: [] }] }).projects[0]!.todos).toBeUndefined();
    expect(syncRequestSchema.safeParse({ projects: [{ project: "p", briefs: [], todos: [todo] }] }).success).toBe(true);
    expect(
      syncRequestSchema.safeParse({ projects: [{ project: "p", briefs: [], todos: [{ ...todo, slug: "a:b" }] }] })
        .success,
    ).toBe(false);
    const ticket = ticketSchema.parse({
      key: "p:linux-apps-sound",
      project: "p",
      number: null,
      title: "Sound",
      summary: "",
      summarySource: "sync",
      briefPath: "corpus/todos/linux-apps-sound.md",
      tags: [],
      status: "backlog",
      hidden: false,
      createdAt: now,
      updatedAt: now,
      statusChangedAt: now,
      run: null,
      openQuestions: 0,
      blockedBy: null,
      sprint: 2,
    });
    expect(ticket.number).toBeNull();
  });

  it("takes a blocked brief with its condition, and a payload from a CLI from before blocked/", () => {
    const brief = { number: 14, title: "T", summary: "", briefPath: "corpus/briefs/blocked/14-t.md", state: "blocked" };
    const blocked = syncRequestSchema.parse({
      projects: [{ project: "p", briefs: [{ ...brief, blockedBy: "a stronger machine" }] }],
    });
    expect(blocked.projects[0]?.briefs[0]?.blockedBy).toBe("a stronger machine");
    const todo = {
      slug: "sonarqube",
      title: "SonarQube",
      summary: "",
      path: "corpus/todos/blocked/sonarqube.md",
      blockedBy: "a stronger machine",
    };
    expect(
      syncRequestSchema.safeParse({
        projects: [{ project: "p", briefs: [], todos: [todo, { ...todo, slug: "x", blockedBy: null }] }],
      }).success,
    ).toBe(true);
    const older = syncRequestSchema.parse({
      projects: [{ project: "p", briefs: [{ ...brief, state: "todo" }], todos: [{ ...todo, blockedBy: undefined }] }],
    });
    expect(older.projects[0]!.briefs[0]!.blockedBy).toBeUndefined();
    expect(older.projects[0]!.todos![0]!.blockedBy).toBeUndefined();
  });
});

const ONE_WAY = new Set(["transform", "pipe", "default", "prefault", "catch"]);

function oneWayNodes(schema: unknown, seen = new Set<unknown>()): string[] {
  const def = (schema as { _zod?: { def?: Record<string, unknown> } } | null)?._zod?.def;
  if (def === undefined || seen.has(schema)) return [];
  seen.add(schema);
  const found = ONE_WAY.has(String(def.type)) ? [String(def.type)] : [];
  const children = [
    ...Object.values((def.shape as Record<string, unknown> | undefined) ?? {}),
    ...((def.options as unknown[] | undefined) ?? []),
    ...((def.items as unknown[] | undefined) ?? []),
    def.element,
    def.innerType,
    def.in,
    def.out,
    def.keyType,
    def.valueType,
    def.left,
    def.right,
  ];
  return [...found, ...children.flatMap((child) => oneWayNodes(child, seen))];
}

describe("the response schemas", () => {
  const responses = Object.entries(api).filter(([name]) => name.endsWith("ResponseSchema"));

  it("covers every route's reply", () => {
    expect(responses.length).toBeGreaterThanOrEqual(16);
  });

  it.each(responses)("%s holds nothing that only decodes", (_name, schema) => {
    expect(oneWayNodes(schema)).toEqual([]);
  });
});

describe("an agent's type", () => {
  it.each(["design-critic", "brief-auditor", "a", "phase-2-judge", "x".repeat(50)])("takes %s", (type) => {
    expect(agentTypeSchema.parse(` ${type} `)).toBe(type);
  });

  it.each([
    "",
    " ",
    "Explore",
    "design critic",
    "design_critic",
    "-judge",
    "judge-",
    "a--b",
    "plugin:judge",
    "x".repeat(51),
  ])("refuses %j, and says what one is", (type) => {
    expect(agentTypeSchema.safeParse(type).error?.issues.map((issue) => issue.message)).toEqual([
      "an agent type is lower-case words joined by hyphens, 50 characters at most, like design-critic",
    ]);
  });
});
