import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createServer as createHttpServer, type ServerResponse } from "node:http";
import { createServer, type AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { boardToken, boardUrl, DEFAULT_BOARD_URL, type Context } from "./context.js";
import { main } from "./main.js";

interface Server {
  listen(options: { host: string; port: number }): Promise<string>;
  close(): Promise<void>;
}
const serverApp = new URL("../../server/src/app.ts", import.meta.url).href;
const { buildApp } = (await import(serverApp)) as {
  buildApp: (o: { dbPath: string; token?: string; now?: () => Date }) => Promise<Server>;
};

const PACKAGE_ROOT = new URL("../", import.meta.url);

const TOKEN = "k".repeat(44);

let server: Server;
let url: string;
let clockOffset = 0;
let scratch: string;
let repo: string;
let home: string;

beforeAll(async () => {
  server = await buildApp({ dbPath: ":memory:", token: TOKEN, now: () => new Date(Date.now() + clockOffset) });
  url = await server.listen({ host: "127.0.0.1", port: 0 });
});
afterAll(async () => {
  await server.close();
});

beforeEach(() => {
  scratch = mkdtempSync(join(tmpdir(), "brief-board-cli-"));
  repo = join(scratch, "sports-app");
  mkdirSync(join(repo, "corpus", "briefs", "todo"), { recursive: true });
  mkdirSync(join(repo, "corpus", "briefs", "done"), { recursive: true });
  writeFileSync(join(repo, "corpus", "briefs", "todo", "07-plan-a-run.md"), "# Task 07\n");
  writeFileSync(join(repo, "corpus", "briefs", "done", "03-old.md"), "# Task 03\n");
  execFileSync("git", ["init", "-q"], { cwd: repo });
  home = join(scratch, "home");
  mkdirSync(home);
  return () => rmSync(scratch, { recursive: true, force: true });
});

async function run(argv: string[], options: { env?: NodeJS.ProcessEnv; cwd?: string } = {}) {
  const out: string[] = [];
  const err: string[] = [];
  const ctx: Context = {
    env: options.env ?? { BRIEF_BOARD_URL: url, BRIEF_BOARD_TOKEN: TOKEN },
    cwd: options.cwd ?? repo,
    home,
    out: (line) => out.push(line),
    err: (line) => err.push(line),
  };
  const code = await main(argv, ctx, PACKAGE_ROOT);
  return { code, out: out.join("\n"), err: err.join("\n"), errLines: err.flatMap((l) => l.split("\n")) };
}

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const MARGIN_FOR_A_CLOCK_STEP = MINUTE;

async function earlier<T>(ms: number, action: () => Promise<T>): Promise<T> {
  clockOffset = -(ms + MARGIN_FOR_A_CLOCK_STEP);
  try {
    return await action();
  } finally {
    clockOffset = 0;
  }
}

let next = 100;
async function ticket(): Promise<string> {
  const number = next++;
  writeFileSync(join(repo, "corpus", "briefs", "todo", `${number}-t.md`), "# T\n");
  const res = await run(["create", String(number), "--title", `Ticket ${number}`, "--summary", "s"]);
  expect(res.code).toBe(0);
  return `sports-app-${number}`;
}

describe("create", () => {
  it("finds the brief file and creates the ticket in the current project", async () => {
    const res = await run([
      "create",
      "7",
      "--title",
      "Plan a run",
      "--summary",
      "A first run",
      "--tag",
      "ui",
      "--tag",
      "api",
    ]);
    expect(res).toMatchObject({ code: 0 });
    expect(res.out).toBe("Created sports-app-07 (To Do): Plan a run");
    const show = await run(["show", "7"]);
    expect(show.out).toContain("sports-app-07: Plan a run");
    expect(show.out).toContain("Brief:   corpus/briefs/todo/07-plan-a-run.md");
    expect(show.out).toContain("Tags:    api, ui");
  });

  it.each([
    ["todo", 61],
    ["blocked", 62],
    ["done", 63],
    ["superseded", 64],
  ])("links a brief in %s/ to its ticket", async (folder, number) => {
    const dir = join(repo, "corpus", "briefs", folder);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${number}-somewhere.md`), "# Somewhere\n");
    const res = await run(["create", String(number), "--title", "Somewhere", "--summary", ""]);
    expect(res).toMatchObject({ code: 0, err: "" });
    expect((await run(["show", String(number)])).out).toContain(
      `Brief:   corpus/briefs/${folder}/${number}-somewhere.md`,
    );
  });

  it("refuses a number with no brief", async () => {
    const missing = await run(["create", "99", "--title", "Nope", "--summary", ""]);
    expect(missing.code).toBe(1);
    expect(missing.err).toContain("no brief numbered 99");
  });
});

describe("start, move and comment", () => {
  it("starts a To Do ticket, and a second start is a resume, not an error", async () => {
    const key = await ticket();
    expect((await run(["start", key])).out).toBe(`${key}: To Do → In Progress`);
    const resume = await run(["start", key]);
    expect(resume.code).toBe(0);
    expect(resume.out).toContain("resumed");
    const resumeWithNote = await run(["start", key, "-m", "Picking up the API half", "--author", "claude"]);
    expect(resumeWithNote.code).toBe(0);
    const show = (await run(["show", key])).out;
    expect(show).toContain("Resumed in a new session.");
    expect(show).toContain("claude (comment):");
    expect(show).toContain("Picking up the API half");
    expect(show).toMatch(/To Do → In Progress by agent/);
  });

  it("checks a move locally and prints what is allowed, without calling the board's move route", async () => {
    const key = await ticket();
    const tooEarly = await run(["move", key, "blocked", "-m", "why"]);
    expect(tooEarly.code).toBe(2);
    expect(tooEarly.errLines[0]).toBe(`${key} is To Do and cannot go to Blocked.`);
    expect(tooEarly.err).toContain("in_progress       In Progress: comment, optional");

    await run(["start", key]);
    const noReason = await run(["move", key, "blocked"]);
    expect(noReason.code).toBe(2);
    expect(noReason.err).toBe(`${key}: In Progress → Blocked needs a block reason. Pass it with -m "...".`);
    expect((await run(["show", key])).out).toContain("Status:  In Progress");

    const blocked = await run(["move", key, "Blocked", "-m", "The owner picks the colour"]);
    expect(blocked.out).toBe(`${key}: In Progress → Blocked`);
    const unblock = await run(["start", key]);
    expect(unblock.code).toBe(2);
    expect(unblock.err).toContain("needs a comment");
    expect((await run(["start", key, "-m", "Owner chose blue"])).code).toBe(0);
    expect((await run(["move", key, "ready-for-test", "-m", "Open /runs and plan one"])).code).toBe(0);
    expect((await run(["move", key, "done"])).out).toBe(`${key}: Ready for test → Done`);
    expect((await run(["move", key, "in_progress", "-m", "again"])).err).toContain("Nothing moves out of Done.");
  });

  it("adds a comment, and needs -m for it", async () => {
    const key = await ticket();
    expect((await run(["comment", key, "-m", "A note"])).code).toBe(0);
    expect((await run(["show", key])).out).toContain("A note");
    expect((await run(["comment", key])).code).toBe(1);
  });

  it("takes the author from BRIEF_BOARD_AUTHOR when --author is absent", async () => {
    const key = await ticket();
    await run(["start", key], {
      env: { BRIEF_BOARD_URL: url, BRIEF_BOARD_TOKEN: TOKEN, BRIEF_BOARD_AUTHOR: "night-shift" },
    });
    expect((await run(["show", key])).out).toMatch(/To Do → In Progress by night-shift/);
  });

  const SESSION = "1f0c6a52-0000-4000-8000-000000000001";
  it.each([
    ["a piece of the session's id when no name is given", { CLAUDE_CODE_SESSION_ID: SESSION }, [], "agent-1f0c"],
    ["agent alone when the session's id is empty", { CLAUDE_CODE_SESSION_ID: "" }, [], "agent"],
    ["agent alone when there is no session's id", {}, [], "agent"],
    [
      "BRIEF_BOARD_AUTHOR before the session's id",
      { CLAUDE_CODE_SESSION_ID: SESSION, BRIEF_BOARD_AUTHOR: "night-shift" },
      [],
      "night-shift",
    ],
    [
      "--author before both",
      { CLAUDE_CODE_SESSION_ID: SESSION, BRIEF_BOARD_AUTHOR: "night-shift" },
      ["--author", "ana"],
      "ana",
    ],
  ])("the author is %s", async (_, names: NodeJS.ProcessEnv, flags, author) => {
    const key = await ticket();
    const env = { BRIEF_BOARD_URL: url, BRIEF_BOARD_TOKEN: TOKEN, ...names };
    expect((await run(["start", key, ...flags], { env })).code).toBe(0);
    expect((await run(["show", key])).out).toContain(`Run:     run by ${author}, started `);
  });
});

describe("runs", () => {
  it("start opens a run that show and list print, and a move ends it", async () => {
    const key = await ticket();
    expect((await run(["show", key])).out).toContain("Run:     no run");
    await earlier(2 * HOUR, () => run(["start", key, "--author", "ana"]));
    const show = (await run(["show", key])).out;
    expect(show).toMatch(/Run: {5}run by ana, started 2h ago, heard 2h ago, running 2h(?: 1m)?\n/);
    expect(show).not.toContain("Earlier runs");
    expect((await run(["list", "--status", "in_progress"])).out).toContain(
      `Ticket ${key.split("-").pop()}  (run by ana)`,
    );
    await run(["move", key, "ready_for_deploy", "-m", "npm run deploy", "--author", "ana"]);
    const after = (await run(["show", key])).out;
    expect(after).toContain("Run:     no run");
    expect(after).toMatch(
      /Earlier runs \(1\):\n {2}\[[^\]]+\] ana: moved to Ready for deploy, took 2h(?: 1m)?, ended /,
    );
  });

  it("a second start passes the run on, and warns on stderr when it was fresh and someone else's", async () => {
    const key = await ticket();
    await earlier(HOUR, () => run(["start", key, "--author", "ana"]));
    const second = await run(["start", key, "--author", "bo"]);
    expect(second.code).toBe(0);
    expect(second.out).toBe(`${key}: resumed (already In Progress)`);
    expect(second.err).toBe(
      `brief-board: warning: ${key} had an open run by ana, heard 1h ago. It passes to bo; make sure ana has stopped.`,
    );
    const show = (await run(["show", key])).out;
    expect(show).toContain("Run:     run by bo");
    expect(show).toContain("The run passes from ana to bo.");
    expect((await run(["start", key, "--author", "bo"])).err).toBe("");
    await earlier(5 * HOUR, () => run(["comment", key, "-m", "last word", "--author", "bo"]));
    expect((await run(["start", key, "--author", "cy"])).err).toBe(
      `brief-board: warning: ${key} had a stale run by bo, heard 5h ago. It passes to cy; make sure bo has stopped.`,
    );
  });

  it("shows each run's duration: running, took, and at least start to last heard when stale", async () => {
    const key = await ticket();
    await earlier(6 * HOUR + MINUTE, () => run(["start", key, "--author", "ana"]));
    await earlier(5 * HOUR, () => run(["comment", key, "-m", "a first step", "--author", "ana"]));
    const stale = (await run(["show", key])).out;
    expect(stale).toMatch(/Run: {5}stale run by ana, started 6h ago, heard 5h ago, ran ≥ 1h(?: 1m)?\n/);
    expect((await run(["runs"])).out.split("\n").find((line) => line.startsWith(key))).toMatch(
      / ana +ran ≥ 1h(?: 1m)? +started 6h ago/,
    );
    await run(["comment", key, "-m", "back", "--author", "ana"]);
    expect((await run(["show", key])).out).toMatch(
      /Run: {5}run by ana, started 6h ago, heard 0m ago, running 6h [12]m\n/,
    );
    await run(["move", key, "done", "--author", "ana"]);
    expect((await run(["show", key])).out).toMatch(/ana: moved to Done, took 6h [12]m, ended /);
  });

  it("marks a stale run in show and list", async () => {
    const key = await ticket();
    await earlier(5 * HOUR, () => run(["start", key, "--author", "ana"]));
    expect((await run(["show", key])).out).toContain(
      "Run:     stale run by ana, started 5h ago, heard 5h ago, ran ≥ <1m",
    );
    expect((await run(["list"])).out).toContain("(stale run by ana, heard 5h ago)");
  });

  it("release ends the run, keeps the ticket In Progress, and needs -m", async () => {
    const key = await ticket();
    await run(["start", key, "--author", "ana"]);
    expect((await run(["release", key])).code).toBe(1);
    const released = await run([
      "release",
      key,
      "-m",
      "Stopped; Vite left on 5173",
      "--author",
      "controller",
      "--of",
      "ana",
    ]);
    expect(released.code).toBe(0);
    expect(released.out).toBe(`${key}: released the run by ana; the ticket stays In Progress`);
    const show = (await run(["show", key])).out;
    expect(show).toContain("Status:  In Progress");
    expect(show).toContain("Run:     no run");
    expect(show).toMatch(/ana: released, unfinished, took <1m, ended /);
    expect(show).toContain("Vite left on 5173");
    const again = await run(["release", key, "-m", "again"]);
    expect(again.code).toBe(2);
    expect(again.err).toContain("has no open run to release");
  });

  it.each([
    ["move", ["done"], "In Progress → Done"],
    ["release", ["-m", "Stopped"], "released the run by bo; the ticket stays In Progress"],
  ])("%s refuses to end another's run, exit 2, until --of names its author", async (command, rest, answer) => {
    const key = await ticket();
    await earlier(HOUR, () => run(["start", key, "--author", "bo"]));
    for (const of of [[], ["--of", "cy"]]) {
      const refused = await run([command, key, ...rest, "--author", "ana", ...of]);
      expect(refused).toMatchObject({ code: 2, out: "" });
      expect(refused.err.replace(/heard 1h(?: 1m)? ago/, "heard 1h ago")).toBe(
        `${key}'s run is bo's, heard 1h ago. To take it over: brief-board start ${key}. To end it for bo: add --of bo.`,
      );
    }
    expect((await run(["show", key])).out).toContain("Run:     run by bo");
    const ended = await run([command, key, ...rest, "--author", "ana", "--of", "bo"]);
    expect(ended).toMatchObject({ code: 0, out: `${key}: ${answer}`, err: "" });
  });

  it("runs lists every open run, stalest first", async () => {
    const fresh = await ticket();
    const stale = await ticket();
    await run(["start", fresh, "--author", "ana"]);
    await earlier(6 * HOUR, () => run(["start", stale, "--author", "bo"]));
    const res = await run(["runs"]);
    expect(res.code).toBe(0);
    const lines = res.out.split("\n");
    const staleLine = lines.findIndex((line) => line.startsWith(stale));
    const freshLine = lines.findIndex((line) => line.startsWith(fresh));
    expect(staleLine).toBeGreaterThanOrEqual(0);
    expect(staleLine).toBeLessThan(freshLine);
    expect(lines[staleLine]).toMatch(/ bo +ran ≥ <1m +started 6h ago, heard 6h ago, stale$/);
    expect(lines[freshLine]).toMatch(/ ana +running <1m +started 0m ago, heard 0m ago$/);
    expect((await run(["runs", "--project", "nobody"])).out).toBe("No open runs in nobody.");
  });
});

describe("a session that lost its run", () => {
  const as = (author: string, ...argv: string[]) => run([...argv, "--author", author]);

  it("is told by its next comment whose run it is now", async () => {
    const key = await ticket();
    await as("ana", "start", key);
    await earlier(10 * MINUTE, () => as("bo", "start", key));
    const comment = await as("ana", "comment", key, "-m", "Half done.");
    expect(comment).toMatchObject({ code: 0, out: `${key}: comment added` });
    expect(comment.err.replace(/heard 1[01]m ago/, "heard 10m ago")).toBe(
      `brief-board: warning: ${key}'s run is bo's, heard 10m ago, not ana's. If you still work on it, agree with the owner who goes on.`,
    );
  });

  it("is told by a hold and a drop, which write on the other's run", async () => {
    const key = await ticket();
    await as("ana", "start", key);
    await as("bo", "start", key);
    const err = `brief-board: warning: ${key}'s run is bo's, not ana's. If you still work on it, agree with the owner who goes on.`;
    expect(await as("ana", "hold", key, "port", "5210")).toMatchObject({
      code: 0,
      out: `${key}: the run holds port 5210`,
      err,
    });
    expect(await as("ana", "drop", key, "port", "5210")).toMatchObject({
      code: 0,
      out: `${key}: dropped port 5210`,
      err,
    });
  });

  it.each([
    ["start", [], "resumed (already In Progress)"],
    ["move", ["done"], "In Progress → Done"],
  ])("is told by a %s that its run was released", async (command, rest, answer) => {
    const key = await ticket();
    await as("ana", "start", key);
    await earlier(10 * MINUTE, () => as("controller", "release", key, "-m", "It looked stopped.", "--of", "ana"));
    const next = await as("ana", command, key, ...rest);
    expect(next).toMatchObject({ code: 0, out: `${key}: ${answer}` });
    expect(next.err.replace(/released 1[01]m ago/, "released 10m ago")).toBe(
      `brief-board: warning: ${key} had no open run: the last one, by ana, was released 10m ago.`,
    );
  });

  it("is told by a comment that a sync closed the ticket", async () => {
    const dir = join(scratch, "projects");
    const briefs = join(dir, "lost-run", "corpus", "briefs");
    for (const folder of ["todo", "done"]) mkdirSync(join(briefs, folder), { recursive: true });
    writeFileSync(join(briefs, "todo", "01-a.md"), "# Task 01\n");
    const sync = () =>
      run(["sync"], { env: { BRIEF_BOARD_URL: url, BRIEF_BOARD_TOKEN: TOKEN, BRIEF_BOARD_PROJECTS_DIR: dir } });
    await sync();
    await earlier(5 * HOUR, () => as("ana", "start", "lost-run-01"));
    renameSync(join(briefs, "todo", "01-a.md"), join(briefs, "done", "01-a.md"));
    await sync();
    expect(await as("ana", "comment", "lost-run-01", "-m", "Half done.")).toMatchObject({
      code: 0,
      out: "lost-run-01: comment added",
      err: "brief-board: warning: lost-run-01 is Done and has no open run.",
    });
  });

  it("reads nothing new while the run is its own", async () => {
    const key = await ticket();
    for (const argv of [
      ["start", key],
      ["comment", key, "-m", "Half done."],
      ["hold", key, "port", "5211"],
      ["drop", key, "port", "5211"],
      ["start", key],
      ["move", key, "done"],
    ]) {
      expect(await as("ana", ...argv), argv.join(" ")).toMatchObject({ code: 0, err: "" });
    }
  });

  it("reads nothing more from a board whose answer to a comment has no ticket", async () => {
    const old = createHttpServer((_, res) => {
      res.writeHead(201, { "content-type": "application/json" });
      res.end(JSON.stringify({ comment: {}, questions: [] }));
    });
    await new Promise<void>((resolve) => old.listen(0, "127.0.0.1", resolve));
    const { port } = old.address() as AddressInfo;
    try {
      const res = await run(["comment", "sports-app-07", "-m", "Half done."], {
        env: { BRIEF_BOARD_URL: `http://127.0.0.1:${port}`, BRIEF_BOARD_TOKEN: TOKEN },
      });
      expect(res).toMatchObject({ code: 0, out: "sports-app-07: comment added", err: "" });
    } finally {
      await new Promise((resolve) => old.close(resolve));
    }
  });
});

describe("holds", () => {
  it("hold and drop on the open run; show lists what it holds", async () => {
    const key = await ticket();
    await run(["start", key, "--author", "ana"]);
    expect((await run(["show", key])).out).toContain("Holds:   nothing");
    expect(await run(["hold", key, "port", "5201", "--author", "ana"])).toMatchObject({
      code: 0,
      out: `${key}: the run holds port 5201`,
      err: "",
    });
    expect((await run(["hold", key, "Path", "tmp/os-copy"])).out).toBe(`${key}: the run holds path tmp/os-copy`);
    expect((await run(["hold", key, "port", "5201"])).out).toBe(`${key}: the run already holds port 5201`);
    expect((await run(["show", key])).out).toContain("Holds:   port 5201, path tmp/os-copy");
    expect(await run(["drop", key, "port", "5201"])).toMatchObject({ code: 0, out: `${key}: dropped port 5201` });
    expect((await run(["show", key])).out).toContain("Holds:   path tmp/os-copy");
  });

  it("warns on stderr when another open run holds the same, and still holds it", async () => {
    const first = await ticket();
    const second = await ticket();
    await run(["start", first, "--author", "ana"]);
    await run(["hold", first, "container", "vite-5202"]);
    await run(["start", second, "--author", "bo"]);
    const res = await run(["hold", second, "container", "vite-5202", "--author", "bo"]);
    expect(res.code).toBe(0);
    expect(res.out).toBe(`${second}: the run holds container vite-5202`);
    expect(res.err).toBe(
      `brief-board: warning: container vite-5202 is also held by the open run on ${first} (ana, heard 0m ago). The hold goes ahead: it is a record, not a lock.`,
    );
  });

  it("with no open run, or dropping what the run doesn't hold, is a usage mistake", async () => {
    const key = await ticket();
    const none = await run(["hold", key, "port", "5203"]);
    expect(none.code).toBe(1);
    expect(none.err).toBe(`brief-board: ${key} has no open run (it is To Do); brief-board start ${key} opens one`);
    await run(["start", key]);
    await run(["hold", key, "pid", "5203"]);
    const notHeld = await run(["drop", key, "port", "5203"]);
    expect(notHeld.code).toBe(1);
    expect(notHeld.err).toBe(`brief-board: ${key}'s run holds no port 5203; it holds pid 5203`);
    expect((await run(["hold", key, "socket", "x"])).err).toBe(
      'brief-board: "socket" is not a kind to hold. One of: port, pid, container, path',
    );
    expect((await run(["hold", key, "port"])).code).toBe(1);
  });

  it("the end move prints what the run still held, and show keeps it on the ended run", async () => {
    const key = await ticket();
    await run(["start", key, "--author", "ana"]);
    await run(["hold", key, "port", "5204"]);
    await run(["hold", key, "container", "vite-5204"]);
    const moved = await run(["move", key, "ready_for_test", "-m", "Open :5204", "--author", "ana"]);
    expect(moved.out).toBe(
      `${key}: In Progress → Ready for test\n${key}: the run ended still holding port 5204, container vite-5204 (kept on the run as leftovers)`,
    );
    const show = (await run(["show", key])).out;
    expect(show).not.toContain("Holds:");
    expect(show).toMatch(
      /ana: moved to Ready for test, took <1m, ended [^;\n]+; leftovers: port 5204, container vite-5204/,
    );
    expect((await run(["move", key, "done"])).out).toBe(`${key}: Ready for test → Done`);
  });

  it("release prints what the run still held", async () => {
    const key = await ticket();
    await run(["start", key, "--author", "ana"]);
    await run(["hold", key, "port", "5205"]);
    const released = await run(["release", key, "-m", "Stopped", "--author", "controller", "--of", "ana"]);
    expect(released.out).toBe(
      `${key}: released the run by ana; the ticket stays In Progress\n${key}: the run ended still holding port 5205 (kept on the run as leftovers)`,
    );
    expect((await run(["show", key])).out).toMatch(
      /ana: released, unfinished, took <1m, ended [^;\n]+; leftovers: port 5205/,
    );
  });

  it("runs shows each open run's holds in its last column", async () => {
    const key = await ticket();
    await run(["start", key, "--author", "ana"]);
    await run(["hold", key, "port", "5206"]);
    await run(["hold", key, "path", "tmp/copy-5206"]);
    const line = (await run(["runs"])).out.split("\n").find((candidate) => candidate.startsWith(key));
    expect(line).toMatch(/ ana +running <1m +started 0m ago, heard 0m ago +port 5206, path tmp\/copy-5206$/);
  });
});

describe("questions", () => {
  it("a move with two --question stores both, numbered, and show lists them", async () => {
    const key = await ticket();
    await run(["start", key]);
    const moved = await run([
      "move",
      key,
      "ready_for_deploy",
      "-m",
      "npm run deploy",
      "--question",
      "Tabs too?",
      "--question",
      "Keep the old parser?",
    ]);
    expect(moved.code).toBe(0);
    expect(moved.out).toBe(`${key}: In Progress → Ready for deploy\n${key}: asked questions 1, 2`);
    const show = (await run(["show", key])).out;
    expect(show).toContain("Questions (2 open, 0 answered):");
    expect(show).toMatch(/#1 \[[^\]]+\] agent: Tabs too\?\n {4}open/);
  });

  it("answer closes one; a closed or unknown number is a usage mistake naming the open ones", async () => {
    const key = await ticket();
    await run(["start", key, "--question", "One?"]);
    expect((await run(["comment", key, "-m", "more", "--question", "Two?", "--question", "Three?"])).out).toBe(
      `${key}: comment added\n${key}: asked questions 2, 3`,
    );
    const answered = await run(["answer", key, "2", "-m", "Yes, both.", "--author", "owner"]);
    expect(answered.code).toBe(0);
    expect(answered.out).toBe(`${key}: question 2 answered`);
    const again = await run(["answer", key, "2", "-m", "again"]);
    expect(again.code).toBe(1);
    expect(again.err).toBe(`brief-board: ${key} has no open question 2; open: 1, 3`);
    expect((await run(["answer", key, "7", "-m", "x"])).err).toContain("no open question 7; open: 1, 3");
    expect((await run(["answer", key, "1"])).code).toBe(1);
    expect((await run(["answer", key, "first", "-m", "x"])).code).toBe(1);
    const show = (await run(["show", key])).out;
    expect(show).toContain("Questions (2 open, 1 answered):");
    expect(show.indexOf("#3 [")).toBeLessThan(show.indexOf("#2 ["));
    expect(show).toMatch(/answered by owner \[[^\]]+\]: Yes, both\./);
    expect(show).toContain("Answered question 2: Two?");
  });

  it("questions lists open ones across projects, oldest first, and --project narrows it", async () => {
    const first = await ticket();
    await earlier(0, () => run(["start", first, "--question", "Asked first?"]));
    await run([
      "create",
      "1",
      "--title",
      "Elsewhere",
      "--summary",
      "",
      "--project",
      "quiz",
      "--brief",
      "corpus/briefs/todo/01-x.md",
    ]);
    await run(["start", "quiz-01", "--question", "Asked second?"]);
    const all = (await run(["questions"])).out.split("\n");
    const a = all.findIndex((line) => line.includes("Asked first?"));
    const b = all.findIndex((line) => line.includes("Asked second?"));
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThan(b);
    expect(all[b]).toMatch(/^quiz-01 +#1 {3}agent, 0m ago: Asked second\?$/);
    expect((await run(["questions", "--project", "quiz"])).out.split("\n")).toEqual([all[b]]);
    expect((await run(["questions", "--project", "nobody"])).out).toBe("No open questions in nobody.");
  });
});

describe("needs", () => {
  it("lists what waits on the owner by kind, with a count line, and --project narrows it", async () => {
    await run([
      "create",
      "1",
      "--title",
      "Waiting",
      "--summary",
      "",
      "--project",
      "owner-a",
      "--brief",
      "corpus/briefs/todo/01-x.md",
    ]);
    await run([
      "create",
      "2",
      "--title",
      "Blocked",
      "--summary",
      "",
      "--project",
      "owner-a",
      "--brief",
      "corpus/briefs/todo/02-x.md",
    ]);
    await earlier(0, async () => {
      await run(["start", "owner-a-01", "--project", "owner-a"]);
      await run([
        "move",
        "owner-a-01",
        "ready_for_deploy",
        "-m",
        "node cli.ts owner-a deploy\nthen check the page",
        "--question",
        "Today?",
      ]);
    });
    await run(["start", "owner-a-02"]);
    await run(["move", "owner-a-02", "blocked", "-m", "The owner picks a colour", "--question", "Blue or green?"]);
    const res = await run(["needs", "--project", "owner-a"]);
    expect(res.code).toBe(0);
    expect(res.out.split("\n")).toEqual([
      "2 questions · 1 blocked · 1 to deploy",
      "",
      "Questions (2):",
      expect.stringMatching(/^ {2}owner-a-01 +#1 Today\? {2}\(agent, [01]m ago\)$/),
      expect.stringMatching(/^ {2}owner-a-02 +#1 Blue or green\? {2}\(agent, 0m ago\)$/),
      "",
      "Blocked (1):",
      expect.stringMatching(/^ {2}owner-a-02 +The owner picks a colour {2}\(agent, 0m ago\)$/),
      "",
      "Ready for deploy (1):",
      expect.stringMatching(/^ {2}owner-a-01 +node cli\.ts owner-a deploy {2}\(agent, [01]m ago\)$/),
    ]);
    const empty = await run(["needs", "--project", "nobody"]);
    expect(empty).toMatchObject({ code: 0, out: "Nothing needs the owner in nobody." });
  });
});

describe("list", () => {
  it("lists this project's tickets, every project's with --all, and filters on --status", async () => {
    const key = await ticket();
    await run(["start", key]);
    await run([
      "create",
      "1",
      "--title",
      "Elsewhere",
      "--summary",
      "",
      "--project",
      "trips",
      "--brief",
      "corpus/briefs/todo/01-x.md",
    ]);
    const mine = (await run(["list"])).out;
    expect(mine).toContain(key);
    expect(mine).not.toContain("trips-01");
    expect((await run(["list", "--all"])).out).toContain("trips-01");
    const inProgress = (await run(["list", "--status", "in_progress"])).out;
    expect(inProgress).toContain(key);
    expect(inProgress).not.toContain("sports-app-07");
  });
});

describe("tag and untag", () => {
  it("adds and removes tags, idempotent, and show records who changed what", async () => {
    const key = await earlier(MINUTE, ticket);
    const added = await earlier(0, () => run(["tag", key, "fix", "server", "--author", "ana"]));
    expect(added).toMatchObject({ code: 0, out: `${key}: tagged fix, server; tags now fix, server` });
    expect((await run(["tag", key, "fix"])).out).toBe(`${key}: already tagged; tags fix, server`);
    expect((await run(["untag", key, "server", "--author", "bo"])).out).toBe(`${key}: untagged server; tags now fix`);
    expect((await run(["untag", key, "server"])).out).toBe(`${key}: carries none of those; tags fix`);
    const show = (await run(["show", key])).out;
    expect(show).toContain("Tags:    fix");
    expect(show).toMatch(/\] tagged fix by ana\n.*\] tagged server by ana\n.*\] untagged server by bo/);
  });

  it("refuses a tag that is not lower-case and hyphenated, and needs a ticket and a tag", async () => {
    const key = await ticket();
    const bad = await run(["tag", key, "Server Structure"]);
    expect(bad.code).toBe(1);
    expect(bad.err).toContain("lower-case words joined by hyphens");
    expect((await run(["tag", key])).code).toBe(1);
    expect((await run(["untag"])).code).toBe(1);
    expect((await run(["tag", "sports-app-998", "fix"])).code).toBe(2);
  });

  it("keeps added tags when the ticket is filed again without --tag", async () => {
    const key = await ticket();
    await run(["tag", key, "fix"]);
    const number = key.replace("sports-app-", "");
    expect((await run(["create", number, "--title", "Renamed", "--summary", "s"])).code).toBe(0);
    expect((await run(["show", key])).out).toContain("Tags:    fix");
  });

  it("lists only the tickets carrying --tag", async () => {
    const tagged = await ticket();
    const other = await ticket();
    await run(["tag", tagged, "redesign"]);
    const list = (await run(["list", "--tag", "redesign"])).out;
    expect(list).toContain(tagged);
    expect(list).not.toContain(other);
    expect((await run(["list", "--tag", "nothing-carries-it"])).out).toBe(
      "No tickets for sports-app tagged nothing-carries-it.",
    );
    expect((await run(["list", "--tag", "redesign", "--sprint", "2"])).out).toContain(tagged);
  });

  it("says plainly when the board's server is older than tags, and exits 2", async () => {
    const old = createHttpServer((req, res) => {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ code: "not_found", message: `no route ${req.method} ${req.url}` }));
    });
    await new Promise<void>((resolve) => old.listen(0, "127.0.0.1", resolve));
    const { port } = old.address() as AddressInfo;
    try {
      const res = await run(["tag", "sports-app-07", "fix"], {
        env: { BRIEF_BOARD_URL: `http://127.0.0.1:${port}`, BRIEF_BOARD_TOKEN: TOKEN },
      });
      expect(res.code).toBe(2);
      expect(res.err).toBe(
        "brief-board: the board's server doesn't take tag changes yet; sports-app-07 is unchanged. Tell the owner it needs a deploy.",
      );
    } finally {
      await new Promise((resolve) => old.close(resolve));
    }
  });
});

describe("visit and leave", () => {
  /** The block that show prints under Visits. */
  const visitsOf = async (key: string) => {
    const { out } = await run(["show", key]);
    const lines = out.split("\n");
    const from = lines.findIndex((line) => line.startsWith("Visits ("));
    return from < 0 ? [] : lines.slice(from, lines.indexOf("", from));
  };
  const TIME = String.raw`\[\d{4}-\d\d-\d\dT[\d:.]+Z\]`;

  it("opens two visits by the same type, ends them one by one, and says when none is left", async () => {
    const key = await ticket();
    const say = async (...argv: string[]) => {
      const { code, out, err } = await run([...argv, "--author", "controller"]);
      return [code, out, err];
    };
    expect(await earlier(12 * MINUTE, () => say("visit", key, "design-judge"))).toEqual([
      0,
      `${key}: design-judge is visiting`,
      "",
    ]);
    expect(await say("visit", key, "design-judge")).toEqual([
      0,
      `${key}: design-judge is visiting; 2 visits by design-judge are open`,
      "",
    ]);
    expect(await say("leave", key, "design-judge")).toEqual([
      0,
      expect.stringMatching(
        new RegExp(`^${key}: design-judge left, stayed 1[23]m; 1 visit by design-judge still open$`),
      ),
      "",
    ]);
    expect(await say("leave", key, "design-judge")).toEqual([0, `${key}: design-judge left, stayed <1m`, ""]);
    expect(await say("leave", key, "design-judge")).toEqual([0, `${key}: no visit by design-judge is open`, ""]);
  });

  it("shows a ticket's visits after its runs, whoever reported them, and nothing where there are none", async () => {
    const key = await ticket();
    expect(await visitsOf(key)).toEqual([]);
    await run(["start", key]);
    await run(["move", key, "done"]);
    await earlier(3 * HOUR, () => run(["visit", key, "design-critic", "--author", "ana"]));
    await run(["visit", key, "brief-auditor", "--author", "controller"]);
    await run(["visit", key, "owner-steps", "--author", "controller"]);
    await run(["leave", key, "owner-steps"]);
    expect(await visitsOf(key)).toEqual([
      "Visits (3):",
      expect.stringMatching(new RegExp(`^  ${TIME} design-critic: left without a word, reported by ana$`)),
      expect.stringMatching(new RegExp(`^  ${TIME} brief-auditor: visiting for <1m, reported by controller$`)),
      expect.stringMatching(new RegExp(`^  ${TIME} owner-steps: stayed <1m, ended \\S+Z, reported by controller$`)),
    ]);
    const { out } = await run(["show", key]);
    expect(out.indexOf("Earlier runs (1):")).toBeGreaterThan(0);
    expect(out.indexOf("Visits (3):")).toBeGreaterThan(out.indexOf("Earlier runs (1):"));
    expect(out).toContain("Status:  Done");
  });

  it("drops a plugin's prefix, and takes a brief's number for the ticket", async () => {
    const key = await ticket();
    const number = key.split("-").at(-1)!;
    expect((await run(["visit", number, "personal-skills:design-critic"])).out).toBe(
      `${key}: design-critic is visiting`,
    );
    expect((await run(["leave", number, "design-critic"])).code).toBe(0);
  });

  it("refuses a bad agent type and a missing one before it asks the board, exit 1", async () => {
    const down = { env: { BRIEF_BOARD_URL: `http://127.0.0.1:${await freePort()}`, BRIEF_BOARD_TOKEN: TOKEN } };
    for (const verb of ["visit", "leave"]) {
      const bad = await run([verb, "7", "Design_Judge"], down);
      expect([bad.code, bad.err]).toEqual([
        1,
        'brief-board: "Design_Judge": an agent type is lower-case words joined by hyphens, 50 characters at most, like design-critic',
      ]);
      const missing = await run([verb, "7"], down);
      expect([missing.code, missing.err]).toEqual([1, `brief-board: ${verb} <ticket> <agent>`]);
    }
  });

  it("prints why a ticket in Backlog takes none, and exits 2", async () => {
    const projects = join(scratch, "projects");
    const blocked = join(projects, "harbor", "corpus", "briefs", "blocked");
    mkdirSync(blocked, { recursive: true });
    writeFileSync(join(blocked, "98-later.md"), "# Later\n\n**Blocked by:** a date\n");
    const env = { BRIEF_BOARD_URL: url, BRIEF_BOARD_TOKEN: TOKEN, BRIEF_BOARD_PROJECTS_DIR: projects };
    expect((await run(["sync"], { env })).code).toBe(0);
    const res = await run(["visit", "harbor-98", "design-critic"]);
    expect([res.code, res.out]).toEqual([2, ""]);
    expect(res.err).toContain("harbor-98 waits in Backlog because its brief is in blocked/");
  });

  it("says plainly when the board's server is older than visits, and exits 2", async () => {
    const old = createHttpServer((req, res) => {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ code: "not_found", message: `no route ${req.method} ${req.url}` }));
    });
    await new Promise<void>((resolve) => old.listen(0, "127.0.0.1", resolve));
    const { port } = old.address() as AddressInfo;
    try {
      for (const verb of ["visit", "leave"]) {
        const res = await run([verb, "sports-app-07", "design-critic"], {
          env: { BRIEF_BOARD_URL: `http://127.0.0.1:${port}`, BRIEF_BOARD_TOKEN: TOKEN },
        });
        expect([res.code, res.out]).toEqual([2, ""]);
        expect(res.err).toBe(
          "brief-board: the board's server doesn't take visits yet; sports-app-07 is unchanged. Tell the owner it needs a deploy.",
        );
      }
    } finally {
      await new Promise((resolve) => old.close(resolve));
    }
  });
});

describe("errors and exit codes", () => {
  it("exits 3 with exactly one line when nothing is listening", async () => {
    const port = await freePort();
    const dead = `http://127.0.0.1:${port}`;
    const res = await run(["list"], { env: { BRIEF_BOARD_URL: dead } });
    expect(res.code).toBe(3);
    expect(res.out).toBe("");
    expect(res.errLines).toEqual([
      `brief-board: the board isn't reachable at ${dead}. Tell the owner and carry on without it.`,
    ]);
  });

  it("exits 2 when the board refuses, and 1 for a usage mistake", async () => {
    expect((await run(["show", "sports-app-999"])).code).toBe(2);
    expect((await run(["frobnicate"])).code).toBe(1);
    expect((await run(["move", "7"])).code).toBe(1);
    expect((await run(["show", "not-a-key"])).code).toBe(1);
  });

  it("outside a git repo, a bare number needs --project", async () => {
    const outside = mkdtempSync(join(tmpdir(), "brief-board-nogit-"));
    try {
      const res = await run(["show", "7"], { cwd: outside });
      expect(res.code).toBe(1);
      expect(res.err).toContain("--project");
      expect((await run(["show", "7", "--project", "sports-app"], { cwd: outside })).code).toBe(0);
    } finally {
      rmSync(outside, { recursive: true, force: true });
    }
  });

  it("prints the version and the guide", async () => {
    expect((await run(["--version"])).out).toMatch(/^\d+\.\d+\.\d+$/);
    expect((await run(["guide"])).code).toBe(0);
  });
});

describe("a reply that isn't the board's", () => {
  const html = "<!doctype html><title>Tunnel error</title>";

  async function runAgainst(answer: (res: ServerResponse) => void, argv: string[]) {
    const other = createHttpServer((_req, res) => answer(res));
    await new Promise<void>((resolve) => other.listen(0, "127.0.0.1", resolve));
    const at = `http://127.0.0.1:${(other.address() as AddressInfo).port}`;
    try {
      return { at, ...(await run(argv, { env: { BRIEF_BOARD_URL: at } })) };
    } finally {
      other.closeAllConnections();
      await new Promise((resolve) => other.close(resolve));
    }
  }

  const listAgainst = (answer: (res: ServerResponse) => void) => runAgainst(answer, ["list"]);

  const reply = (status: number, body: string) => (res: ServerResponse) => {
    res.writeHead(status);
    res.end(body);
  };

  const unreachable = (at: string) => [
    `brief-board: the board isn't reachable at ${at}. Tell the owner and carry on without it.`,
  ];

  it.each([
    ["a 502 page from a proxy", reply(502, html)],
    ["a 530 page from a tunnel", reply(530, html)],
    ["a 503 with JSON that carries no code", reply(503, '{"message":"Service Unavailable"}')],
    ["a 404 page", reply(404, html)],
    ["a 200 page", reply(200, html)],
    ["a 200 with JSON that is no object", reply(200, '"ok"')],
    ["an empty 200", reply(200, "")],
    ["a 200 with another service's JSON object", reply(200, '{"status":"ok"}')],
    ["a 200 with an empty object", reply(200, "{}")],
    [
      "a reply cut off after its first bytes",
      (res: ServerResponse) => {
        res.writeHead(200, { "content-length": "100" });
        res.write('{"lanes":', () => res.destroy());
      },
    ],
  ])("exits 3 with one line for %s", async (_name, answer) => {
    const res = await listAgainst(answer);
    expect(res.errLines).toEqual(unreachable(res.at));
    expect(res.code).toBe(3);
    expect(res.out).toBe("");
  });

  it("exits 3 with one line for a write that another service answers", async () => {
    const res = await runAgainst(reply(200, '{"status":"ok"}'), ["comment", "sports-app-07", "-m", "Half done."]);
    expect(res.errLines).toEqual(unreachable(res.at));
    expect(res.code).toBe(3);
    expect(res.out).toBe("");
  });

  it("exits 3 with one line when the time is up halfway through a reply", async () => {
    const limit = new AbortController();
    const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValue(limit.signal);
    const readText = Response.prototype.text;
    const read = vi.spyOn(Response.prototype, "text").mockImplementation(function (this: Response) {
      const text = readText.call(this);
      limit.abort(new DOMException("timed out", "TimeoutError"));
      return text;
    });
    try {
      const res = await listAgainst((other) => {
        other.writeHead(200);
        other.write('{"lanes":');
      });
      expect(res.errLines).toEqual(unreachable(res.at));
      expect(res.code).toBe(3);
    } finally {
      timeout.mockRestore();
      read.mockRestore();
    }
  });

  it("exits 2 with the board's own message for the board's 500", async () => {
    const res = await listAgainst(reply(500, '{"code":"internal","message":"the database is locked"}'));
    expect(res.code).toBe(2);
    expect(res.err).toContain("the database is locked");
  });
});

describe("a corpus nested in a repo", () => {
  function nested(number: number): string {
    const dir = join(repo, "site");
    mkdirSync(join(dir, "corpus", "briefs", "todo"), { recursive: true });
    mkdirSync(join(dir, "src"), { recursive: true });
    writeFileSync(join(dir, "corpus", "board-name"), "nested-site\n");
    writeFileSync(join(dir, "corpus", "briefs", "todo", `${number}-nested.md`), `# Task ${number} — Nested\n`);
    return dir;
  }

  it("infers its board-name from anywhere inside it, and finds the brief in its own corpus", async () => {
    const number = next++;
    const dir = nested(number);
    const res = await run(["create", String(number), "--title", "Nested", "--summary", "S"], { cwd: join(dir, "src") });
    expect(res.out).toBe(`Created nested-site-${number} (To Do): Nested`);
    expect((await run(["show", `nested-site-${number}`])).out).toContain(
      `Brief:   corpus/briefs/todo/${number}-nested.md`,
    );
  });

  it("is the git root's name outside the nested corpus, and --project wins over both", async () => {
    const number = next++;
    nested(number);
    writeFileSync(join(repo, "corpus", "briefs", "todo", `${number}-plain.md`), `# Task ${number}\n`);
    expect((await run(["create", String(number), "--title", "Plain", "--summary", "S"])).out).toBe(
      `Created sports-app-${number} (To Do): Plain`,
    );
    const flagged = await run(["create", String(number), "--project", "chosen", "--title", "Flag", "--summary", "S"], {
      cwd: join(repo, "site"),
    });
    expect(flagged.out).toBe(`Created chosen-${number} (To Do): Flag`);
  });

  it("refuses a board-name a key cannot hold", async () => {
    const dir = nested(next++);
    writeFileSync(join(dir, "corpus", "board-name"), "not a name\n");
    const res = await run(["show", "7"], { cwd: dir });
    expect(res.code).toBe(1);
    expect(res.err).toContain(join(dir, "corpus", "board-name"));
  });
});

describe("sync", () => {
  const fixtures = new URL("../test/fixtures/projects/", import.meta.url).pathname;
  const env = () => ({ BRIEF_BOARD_URL: url, BRIEF_BOARD_TOKEN: TOKEN, BRIEF_BOARD_PROJECTS_DIR: fixtures });

  it("--dry-run lists each project's briefs and sends nothing", async () => {
    const res = await run(["sync", "--dry-run"], { env: env() });
    expect(res.code).toBe(0);
    expect(res.out).toContain("alpha: 3 brief(s), 1 todo, 1 done, 1 superseded; in todo: 1; 3 open todo(s)");
    expect(res.out).toContain("beta: 2 brief(s), 1 todo, 1 done, 0 superseded; in todo: 7\n");
    expect(res.out).toContain(
      "Todo tickets it would create: alpha:no-status, alpha:plain-line-open, alpha:walls-step-2",
    );
    expect(res.out).toContain("Todo tickets it would remove: none");
    expect(res.out).toContain("Blocked: 0 brief(s), 0 todo(s)");
    expect((await run(["show", "alpha-01"], { env: env() })).code).toBe(2);
  });

  it("sends every project in one request and prints the counts", async () => {
    const first = await run(["sync"], { env: env() });
    expect(first.code).toBe(0);
    expect(first.out).toBe(
      [
        "Synced 2 project(s), 5 brief(s): 2 created, 0 updated, 0 unchanged.",
        "Todo tickets, for 3 open todo(s): 3 created, 0 updated, 0 unchanged, 0 removed.",
      ].join("\n"),
    );
    expect((await run(["show", "alpha-01"], { env: env() })).out).toContain("A compass that matches the world");
    const again = await run(["sync", "--project", "alpha"], { env: env() });
    expect(again.out).toBe(
      [
        "Synced 1 project(s), 3 brief(s): 0 created, 0 updated, 1 unchanged.",
        "Todo tickets, for 3 open todo(s): 0 created, 0 updated, 3 unchanged, 0 removed.",
      ].join("\n"),
    );
  });

  it("shows a todo's ticket by its key, and refuses to move or comment on it", async () => {
    await run(["sync"], { env: env() });
    const shown = await run(["show", "alpha:walls-step-2"], { env: env() });
    expect(shown.out).toContain("alpha:walls-step-2: Walls meet at every step");
    expect(shown.out).toContain("Status:  Backlog");
    expect(shown.out).toContain("Todo:    corpus/todos/walls-step-2.md");
    const started = await run(["start", "alpha:walls-step-2"], { env: env() });
    expect(started.code).toBe(2);
    expect(started.err).toContain("Promote the todo to a brief instead");
    const commented = await run(["comment", "alpha:walls-step-2", "-m", "a note"], { env: env() });
    expect(commented.code).toBe(2);
    expect(commented.err).toContain("Promote the todo to a brief instead");
  });

  it("refuses an unknown --project, and exits 3 when the board is down", async () => {
    expect((await run(["sync", "--project", "gamma"], { env: env() })).code).toBe(1);
    const down = await run(["sync"], {
      env: { BRIEF_BOARD_URL: `http://127.0.0.1:${await freePort()}`, BRIEF_BOARD_PROJECTS_DIR: fixtures },
    });
    expect(down.code).toBe(3);
    expect(down.errLines).toHaveLength(1);
  });
});

describe("the board address", () => {
  const ctx = (env: NodeJS.ProcessEnv): Context => ({ env, cwd: repo, home, out: () => {}, err: () => {} });
  const userConfig = () => {
    mkdirSync(join(home, ".config", "brief-board"), { recursive: true });
    writeFileSync(join(home, ".config", "brief-board", "env"), "BRIEF_BOARD_URL=http://user.example:1\n");
  };

  it("checks the environment, the repo's .env, the user config, then the default, in that order", () => {
    expect(boardUrl(ctx({}), repo)).toEqual({ url: DEFAULT_BOARD_URL, source: "default" });
    userConfig();
    expect(boardUrl(ctx({}), repo)).toEqual({ url: "http://user.example:1", source: "user config" });
    writeFileSync(join(repo, ".env"), 'OTHER=1\nBRIEF_BOARD_URL="http://repo.example:2/"\n');
    expect(boardUrl(ctx({}), repo)).toEqual({ url: "http://repo.example:2", source: "repo .env" });
    expect(boardUrl(ctx({ BRIEF_BOARD_URL: "http://env.example:3" }), repo)).toEqual({
      url: "http://env.example:3",
      source: "environment",
    });
  });

  it("reaches the board through the repo's .env with nothing in the environment", async () => {
    writeFileSync(join(repo, ".env"), `BRIEF_BOARD_URL=${url}\n`);
    mkdirSync(join(home, ".config", "brief-board"), { recursive: true });
    writeFileSync(join(home, ".config", "brief-board", "env"), `BRIEF_BOARD_TOKEN=${TOKEN}\n`);
    expect((await run(["list", "--all"], { env: {} })).code).toBe(0);
  });
});

describe("the token", () => {
  const guardedUrl = () => url;
  const userFile = (line: string) => {
    mkdirSync(join(home, ".config", "brief-board"), { recursive: true });
    writeFileSync(join(home, ".config", "brief-board", "env"), `${line}\n`);
  };

  it("is sent when it comes from the environment", async () => {
    const res = await run(["list", "--all"], { env: { BRIEF_BOARD_URL: guardedUrl(), BRIEF_BOARD_TOKEN: TOKEN } });
    expect(res.code).toBe(0);
  });

  it("is sent when it comes from the user config", async () => {
    userFile(`BRIEF_BOARD_TOKEN="${TOKEN}"`);
    expect(boardToken({ env: {}, cwd: repo, home, out: () => {}, err: () => {} })).toBe(TOKEN);
    expect((await run(["list", "--all"], { env: { BRIEF_BOARD_URL: guardedUrl() } })).code).toBe(0);
  });

  it("is never read from a repo's .env", async () => {
    writeFileSync(join(repo, ".env"), `BRIEF_BOARD_URL=${guardedUrl()}\nBRIEF_BOARD_TOKEN=${TOKEN}\n`);
    expect(boardToken({ env: {}, cwd: repo, home, out: () => {}, err: () => {} })).toBeUndefined();
    const res = await run(["list", "--all"], { env: {} });
    expect(res.code).toBe(3);
  });

  it("refused, exits 3 with one line saying where to set it", async () => {
    for (const env of [
      { BRIEF_BOARD_URL: guardedUrl() },
      { BRIEF_BOARD_URL: guardedUrl(), BRIEF_BOARD_TOKEN: "w".repeat(44) },
    ]) {
      const res = await run(["list", "--all"], { env });
      expect(res.code).toBe(3);
      expect(res.errLines).toHaveLength(1);
      expect(res.err).toContain("the board refused the token: set BRIEF_BOARD_TOKEN in ~/.config/brief-board/env");
    }
  });

  it("is refused by a board with no token configured, which lets no CLI in", async () => {
    const tokenless = await buildApp({ dbPath: ":memory:" });
    try {
      const tokenlessUrl = await tokenless.listen({ host: "127.0.0.1", port: 0 });
      const res = await run(["list", "--all"], { env: { BRIEF_BOARD_URL: tokenlessUrl, BRIEF_BOARD_TOKEN: TOKEN } });
      expect(res.code).toBe(3);
      expect(res.err).toContain("the board refused the token");
    } finally {
      await tokenless.close();
    }
  });
});

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const address = probe.address();
      const port = typeof address === "object" && address ? address.port : 0;
      probe.close(() => resolve(port));
    });
  });
}

describe("blocked/ folders", () => {
  it("syncs a blocked brief and todo into Backlog, lists them by condition, and lets the brief out from todo/", async () => {
    const dir = join(scratch, "projects");
    const root = join(dir, "waiting-room");
    for (const sub of ["briefs/todo", "briefs/blocked", "todos/blocked"])
      mkdirSync(join(root, "corpus", sub), { recursive: true });
    writeFileSync(
      join(root, "corpus/briefs/blocked/14-sonar.md"),
      "# Task 14: SonarQube on the box\n\n**Blocked by:** A stronger  machine\n",
    );
    writeFileSync(
      join(root, "corpus/todos/blocked/bitwarden.md"),
      "---\ntitle: Bitwarden\nblocked-by: a stronger machine\n---\n",
    );
    writeFileSync(join(root, "corpus/todos/blocked/sonarr.md"), "# Sonarr\n");
    const env = { BRIEF_BOARD_URL: url, BRIEF_BOARD_TOKEN: TOKEN, BRIEF_BOARD_PROJECTS_DIR: dir };

    const dry = await run(["sync", "--dry-run"], { env });
    expect(dry.out).toContain(
      "waiting-room: 1 brief(s), 0 todo, 1 blocked, 0 done, 0 superseded; 2 open todo(s), 2 blocked",
    );
    expect(dry.out).toContain("Blocked: 1 brief(s), 2 todo(s)");
    expect(dry.out).toContain(
      `warning: ${join(root, "corpus/todos/blocked/sonarr.md")}: in blocked/ but names no condition`,
    );

    const synced = await run(["sync"], { env });
    expect(synced.code).toBe(0);
    expect(synced.out).toContain("Synced 1 project(s), 1 brief(s): 1 created, 0 updated, 0 unchanged.");

    const listed = await run(["blocked", "--project", "waiting-room"], { env });
    expect(listed.out.split("\n")[0]).toBe("3 blocked, waiting on 2 conditions.");
    expect(listed.out).toMatch(/\na stronger machine \(2\):\n {2}waiting-room-14 .*\n {2}waiting-room:bitwarden /);
    expect(listed.out).toContain("not given (1):\n  waiting-room:sonarr");
    expect(listed.out.indexOf("a stronger machine")).toBeLessThan(listed.out.indexOf("not given"));

    const shown = await run(["show", "waiting-room-14"], { env });
    expect(shown.out).toContain("Status:  Backlog\nBlocked by: A stronger machine");
    const line = (await run(["list", "--project", "waiting-room"], { env })).out;
    expect(line).toMatch(/waiting-room-14\s+Backlog\s+SonarQube on the box {2}\(blocked by A stronger machine\)/);

    const started = await run(["start", "waiting-room-14"], { env });
    expect(started.code).toBe(2);
    expect(started.err).toContain("its brief is in blocked/");

    rmSync(join(root, "corpus/briefs/blocked/14-sonar.md"));
    writeFileSync(join(root, "corpus/briefs/todo/14-sonar.md"), "# Task 14: SonarQube on the box\n");
    expect((await run(["sync"], { env })).code).toBe(0);
    expect((await run(["show", "waiting-room-14"], { env })).out).toContain("Status:  To Do\nRun:");
    const after = (await run(["blocked", "--project", "waiting-room"], { env })).out;
    expect(after).toContain(
      "2 blocked, waiting on 2 conditions.\n\na stronger machine (1):\n  waiting-room:bitwarden ",
    );
    expect(after).not.toContain("waiting-room-14");
    expect((await run(["start", "waiting-room-14"], { env })).code).toBe(0);
  });

  it("says when nothing is blocked", async () => {
    expect((await run(["blocked", "--project", "nobody-here"])).out).toBe("Nothing is blocked in nobody-here.");
  });
});

describe("sprints", () => {
  let sprintServer: Server;
  let sprintUrl: string;
  beforeAll(async () => {
    sprintServer = await buildApp({ dbPath: ":memory:", token: TOKEN });
    sprintUrl = await sprintServer.listen({ host: "127.0.0.1", port: 0 });
  });
  afterAll(async () => {
    await sprintServer.close();
  });
  const on = (argv: string[]) => run(argv, { env: { BRIEF_BOARD_URL: sprintUrl, BRIEF_BOARD_TOKEN: TOKEN } });
  const today = () => new Date().toISOString().slice(0, 10);

  it("names the active sprint, starts the next on a fresh number only, and lists a closed one with --sprint", async () => {
    const fresh = await on(["sprint"]);
    expect(fresh.code).toBe(0);
    expect(fresh.out).toMatch(/^Sprint 2, since \d{4}-\d{2}-\d{2}, 0 tickets$/);
    for (const [number, title] of [
      ["7", "Plan a run"],
      ["3", "Old"],
    ]) {
      expect((await on(["create", number!, "--title", title!, "--summary", ""])).code).toBe(0);
    }
    await on(["start", "3"]);
    await on(["move", "3", "done"]);
    expect((await on(["sprint"])).out).toMatch(/, 2 tickets$/);

    const started = await on(["sprint", "start", "3"]);
    expect(started).toMatchObject({ code: 0, out: "Sprint 3 started; 1 ticket moved, 1 stays in sprint 2." });
    expect((await on(["sprint"])).out).toBe(`Sprint 3, since ${today()}, 1 ticket`);

    const stale = await on(["sprint", "start", "3"]);
    expect(stale.code).toBe(1);
    expect(stale.err).toBe("brief-board: sprint 3 is the active one, so the next is 4, not 3; nothing changed");
    for (const argv of [
      ["sprint", "start"],
      ["sprint", "start", "four"],
      ["sprint", "stop"],
      ["sprint", "start", "4", "5"],
    ]) {
      expect((await on(argv)).code, argv.join(" ")).toBe(1);
    }
    expect((await on(["sprint"])).out).toMatch(/^Sprint 3, /);

    const active = (await on(["list"])).out;
    expect(active).toContain("sports-app-07");
    expect(active).not.toContain("sports-app-03");
    const closed = await on(["list", "--sprint", "2"]);
    expect(closed.code).toBe(0);
    expect(closed.out).toMatch(/^sports-app-03 +Done +Old$/);
    expect((await on(["list", "--sprint", "3", "--all"])).out).toMatch(/^sports-app-07 +To Do +Plan a run$/);
    expect((await on(["list", "--sprint", "1"])).out).toBe("No tickets for sports-app in sprint 1.");
    const missing = await on(["list", "--sprint", "9"]);
    expect(missing.code).toBe(1);
    expect(missing.err).toBe("brief-board: no sprint 9; the active sprint is 3");
    expect((await on(["list", "--sprint", "two"])).code).toBe(1);

    expect((await on(["show", "3"])).out).toContain("Status:  Done");
    const late = await on(["comment", "3", "-m", "late"]);
    expect(late.code).toBe(2);
    expect(late.err).toBe(
      `sports-app-03 is in sprint 2, which closed on ${today()}; a closed sprint's tickets are frozen and nothing but a tag change writes to them`,
    );
  });

  it("prints the rule in the guide", async () => {
    expect((await on(["guide"])).out).toContain("Don't run `brief-board sprint start` unless the owner asks.");
  });
});
