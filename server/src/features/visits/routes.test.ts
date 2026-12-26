import { describe, expect, it } from "vitest";
import type {
  ErrorBody,
  LeaveResponse,
  SyncResponse,
  TicketDetailResponse,
  VisitResponse,
  VisitsResponse,
} from "@brief-board/shared";
import type { InjectOptions } from "fastify";
import { seedUser } from "../../plugins/auth/accounts.js";
import {
  accounts,
  app,
  BEARER,
  buildTestApp,
  call,
  clock,
  detail,
  put,
  setClock,
  sync,
  ticketIn,
  useTestBoard,
} from "../../testing/buildTestApp.js";

useTestBoard();

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const later = (ms: number) => {
  setClock(new Date(clock.getTime() + ms));
};
const post = (path: string, payload: object) => call({ method: "POST", url: `/api/tickets/${path}`, payload });
const visit = async (key: string, agent: string, author = "controller") =>
  (await post(`${key}/visit`, { agent, author })).json<VisitResponse>();
const leave = async (key: string, agent: string) => (await post(`${key}/leave`, { agent })).json<LeaveResponse>();
const visits = async () => (await call({ url: "/api/visits" })).json<VisitsResponse>();
/** The open visits, each as "ticket agent", with a mark on one that nobody ended. */
const open = async () =>
  (await visits()).open.map(({ key, visit }) => `${key} ${visit.agent}${visit.stale ? " (stale)" : ""}`);

describe("a visit", () => {
  it("is opened with its agent, who reported it and when, and ended with when", async () => {
    await put("almanac-01", { title: "Beds" });
    const opened = await visit("almanac-01", "design-critic");
    expect(opened).toEqual({
      visit: {
        id: opened.visit.id,
        agent: "design-critic",
        author: "controller",
        startedAt: "2026-10-09T12:00:00.000Z",
        endedAt: null,
        stale: false,
      },
      open: 1,
    });
    expect((await visits()).open).toEqual([
      { key: "almanac-01", project: "almanac", title: "Beds", visit: opened.visit },
    ]);
    later(12 * MINUTE);
    const left = { ...opened.visit, endedAt: "2026-10-09T12:12:00.000Z" };
    expect(await leave("almanac-01", "design-critic")).toEqual({ visit: left, open: 0 });
    expect(await open()).toEqual([]);
    expect((await detail("almanac-01")).visits).toEqual([left]);
  });

  it("can be one of two by the same type on one ticket, and each leave ends the one that came first", async () => {
    await put("p-01");
    const first = await visit("p-01", "design-judge");
    later(MINUTE);
    const second = await visit("p-01", "design-judge", "ana");
    await visit("p-01", "design-critic");
    expect([first.open, second.open]).toEqual([1, 2]);
    expect(await open()).toEqual(["p-01 design-judge", "p-01 design-judge", "p-01 design-critic"]);

    const left = await leave("p-01", "design-judge");
    expect([left.visit?.id, left.open]).toEqual([first.visit.id, 1]);
    expect(await open()).toEqual(["p-01 design-judge", "p-01 design-critic"]);
    const last = await leave("p-01", "design-judge");
    expect([last.visit?.id, last.open]).toEqual([second.visit.id, 0]);
    expect(await open()).toEqual(["p-01 design-critic"]);
  });

  it("that isn't there can be left: the answer says that none was open, and nothing changes", async () => {
    await put("p-01");
    await put("p-02");
    await visit("p-01", "design-judge");
    const before = await visits();
    for (const [key, agent] of [
      ["p-02", "design-judge"],
      ["p-01", "design-critic"],
    ] as const) {
      const res = await post(`${key}/leave`, { agent });
      expect([res.statusCode, res.json()]).toEqual([200, { visit: null, open: 0 }]);
    }
    expect(await visits()).toEqual(before);
  });

  it("is stale past one hour, and nothing refreshes it", async () => {
    await ticketIn("p-01", "in_progress");
    await visit("p-01", "design-critic");
    later(HOUR);
    await post("p-01/comments", { body: "Still going." });
    expect(await open()).toEqual(["p-01 design-critic"]);
    later(1);
    expect(await open()).toEqual(["p-01 design-critic (stale)"]);
    expect((await detail("p-01")).visits).toMatchObject([{ endedAt: null, stale: true }]);
    expect((await detail("p-01")).ticket.run).toMatchObject({ endedAt: null, stale: false });
  });

  it("that nobody ended goes last: who leaves now is the one still in time", async () => {
    await put("p-01");
    const forgotten = await visit("p-01", "design-judge");
    later(3 * HOUR);
    const here = await visit("p-01", "design-judge");
    expect((await leave("p-01", "design-judge")).visit?.id).toBe(here.visit.id);
    expect(await open()).toEqual(["p-01 design-judge (stale)"]);
    const ended = await leave("p-01", "design-judge");
    expect(ended.visit).toMatchObject({ id: forgotten.visit.id, endedAt: clock.toISOString(), stale: false });
    expect(await open()).toEqual([]);
  });
});

describe("which tickets take a visit", () => {
  it.each(["todo", "in_progress", "blocked", "ready_for_test", "ready_for_deploy", "done"] as const)(
    "one in %s does, and stays there",
    async (status) => {
      await ticketIn("p-01", status);
      expect((await post("p-01/visit", { agent: "brief-auditor" })).statusCode).toBe(200);
      expect((await post("p-01/leave", { agent: "brief-auditor" })).statusCode).toBe(200);
      expect((await detail("p-01")).ticket.status).toBe(status);
    },
  );

  it("one in Backlog doesn't, and the answer says why", async () => {
    await sync("p", [{ number: 1, state: "blocked", blockedBy: "a date" }]);
    for (const what of ["visit", "leave"]) {
      const res = await post(`p-01/${what}`, { agent: "brief-auditor" });
      expect(res.statusCode).toBe(400);
      expect(res.json<ErrorBody>()).toMatchObject({ code: "sync_owned" });
      expect(res.json<ErrorBody>().message).toContain("p-01 waits in Backlog because its brief is in blocked/");
    }
    expect(await visits()).toEqual({ open: [], latest: [] });
  });

  it("one in a closed sprint doesn't, and a visit left open there is no longer on the map's list", async () => {
    // The migrations date the first sprints by the real clock, and a sprint can't end before it began.
    setClock(new Date(Date.now() + HOUR));
    await ticketIn("p-01", "done");
    await visit("p-01", "brief-auditor");
    expect((await call({ method: "POST", url: "/api/sprints", payload: { number: 3 } })).statusCode).toBe(201);
    for (const what of ["visit", "leave"]) {
      const res = await post(`p-01/${what}`, { agent: "brief-auditor" });
      expect([res.statusCode, res.json<ErrorBody>().code]).toEqual([409, "sprint_closed"]);
    }
    const { open, latest } = await visits();
    expect(open).toEqual([]);
    expect(latest).toMatchObject([{ key: "p-01", visit: { agent: "brief-auditor", endedAt: null } }]);
  });

  it("refuses an unknown ticket, a bad key and a bad agent type", async () => {
    await put("p-01");
    for (const what of ["visit", "leave"]) {
      expect((await post(`p-09/${what}`, { agent: "judge" })).statusCode).toBe(404);
      expect((await post(`nonsense/${what}`, { agent: "judge" })).json<ErrorBody>().code).toBe("invalid_key");
      for (const agent of ["personal-skills:judge", "Judge", "x".repeat(51), ""]) {
        const res = await post(`p-01/${what}`, { agent });
        expect(res.statusCode, agent).toBe(400);
        expect(res.json()).toEqual({
          code: "invalid_request",
          message:
            "agent: an agent type is lower-case words joined by hyphens, 50 characters at most, like design-critic",
        });
      }
    }
    expect((await detail("p-01")).visits).toEqual([]);
  });

  it("refuses a browser's session both writes, and lets it read", async () => {
    await put("p-01");
    await seedUser(accounts, { username: "owner", password: "p".repeat(12) });
    const login = await app.inject({
      method: "POST",
      url: "/brief-board-api/auth/login",
      payload: { username: "owner", password: "p".repeat(12) },
    });
    const cookie = String(login.headers["set-cookie"]).split(";")[0] ?? "";
    for (const what of ["visit", "leave"]) {
      const res = await app.inject({
        method: "POST",
        url: `/api/tickets/p-01/${what}`,
        payload: { agent: "judge" },
        headers: { cookie },
      });
      expect([res.statusCode, res.json()]).toMatchObject([401, { reason: "read_only_session" }]);
    }
    const read = await app.inject({ url: "/api/visits", headers: { cookie } });
    expect([read.statusCode, read.json()]).toEqual([200, { open: [], latest: [] }]);
    expect((await app.inject({ url: "/api/visits" })).statusCode).toBe(401);
  });
});

describe("the latest visit of each agent type", () => {
  it("is the one last heard of, whatever began last, and one for each type", async () => {
    for (const key of ["p-01", "p-02", "q-01"]) await put(key);
    await visit("p-01", "design-judge");
    later(5 * MINUTE);
    await visit("p-02", "design-judge");
    later(5 * MINUTE);
    await leave("p-02", "design-judge");
    await visit("q-01", "brief-auditor");
    later(5 * MINUTE);
    await leave("p-01", "design-judge");
    const { latest } = await visits();
    expect(latest.map(({ key, visit }) => [visit.agent, key, visit.endedAt])).toEqual([
      ["brief-auditor", "q-01", null],
      ["design-judge", "p-01", "2026-10-09T12:15:00.000Z"],
    ]);
  });

  it("is still a forgotten one when nothing was heard after it", async () => {
    await put("p-01");
    await put("p-02");
    await visit("p-01", "design-judge");
    await leave("p-01", "design-judge");
    later(MINUTE);
    await visit("p-02", "design-judge");
    later(3 * HOUR);
    expect((await visits()).latest).toMatchObject([{ key: "p-02", visit: { endedAt: null, stale: true } }]);
  });
});

describe("a visit is a record and nothing more", () => {
  /** One day on a board: runs that are heard, forgotten and ended, and a sync over all of them. */
  async function aDay({ visited }: { visited: boolean }) {
    let now = Date.parse("2026-10-09T12:00:00.000Z");
    const { app } = await buildTestApp({ now: () => new Date(now) });
    const ask = async <T>(options: InjectOptions) => (await app.inject({ ...options, headers: BEARER })).json<T>();
    const post = (url: string, payload: object) => ask({ method: "POST", url, payload });
    const everywhere = async (what: "visit" | "leave") => {
      if (!visited) return;
      for (const key of keys) await post(`/api/tickets/${key}/${what}`, { agent: "design-judge", author: "bo" });
    };
    const keys = ["p-01", "p-02", "p-03", "p-04", "p-05"];
    const brief = (number: number, state: string, more = {}) => ({
      number,
      title: `Brief ${number}`,
      summary: "What it does",
      briefPath: `corpus/briefs/${state}/0${number}-x.md`,
      state,
      ...more,
    });
    try {
      for (const key of keys)
        await ask({
          method: "PUT",
          url: `/api/tickets/${key}`,
          payload: { title: key, summary: "", briefPath: "corpus/briefs/todo/01-a.md" },
        });
      await everywhere("visit");
      for (const key of ["p-01", "p-02", "p-03", "p-04"]) await post(`/api/tickets/${key}/start`, { author: "ana" });
      await everywhere("visit");
      await post("/api/tickets/p-03/moves", { to: "done", author: "ana" });
      now += 3 * HOUR;
      await post("/api/tickets/p-01/comments", { body: "Halfway.", author: "ana" });
      await everywhere("leave");
      now += 2 * HOUR;
      // p-01 was heard two hours ago. p-02 and p-04 were heard five hours ago, and their runs are stale.
      await everywhere("visit");
      const read = async () => ({
        tickets: await Promise.all(
          keys.map(async (key) => {
            const { visits, ...rest } = await ask<TicketDetailResponse>({ url: `/api/tickets/${key}` });
            return { ...rest, visits: visited ? [] : visits };
          }),
        ),
        board: await ask({ url: "/api/board" }),
        done: await ask({ url: "/api/done" }),
        runs: await ask({ url: "/api/runs" }),
        needs: await ask({ url: "/api/needs" }),
      });
      const before = await read();
      const synced = await ask<SyncResponse>({
        method: "POST",
        url: "/api/sync",
        payload: {
          projects: [
            {
              project: "p",
              briefs: [
                brief(1, "done"),
                brief(2, "done"),
                brief(3, "done"),
                brief(4, "blocked", { blockedBy: "a date" }),
                brief(5, "todo"),
              ],
            },
          ],
        },
      });
      const open = (await ask<VisitsResponse>({ url: "/api/visits" })).open.length;
      return { board: { before, synced, after: await read() }, open };
    } finally {
      await app.close();
    }
  }

  it("so tickets, runs, needs and what a sync does are the same with visits as without", async () => {
    const [plain, visited] = [await aDay({ visited: false }), await aDay({ visited: true })];
    expect([plain.open, visited.open]).toEqual([0, 10]);
    expect(visited.board).toEqual(plain.board);
    // The day is one that a visit could change: a live run that the sync leaves, and two stale ones that it ends.
    const statuses = plain.board.after.tickets.map(({ ticket }) => [ticket.status, ticket.run?.ended ?? null]);
    expect(statuses).toEqual([
      ["in_progress", null],
      ["done", "stale"],
      ["done", "moved"],
      ["backlog", "stale"],
      ["todo", null],
    ]);
  });
});
