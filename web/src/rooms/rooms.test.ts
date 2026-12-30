import { describe, expect, it } from "vitest";
import type { Run, Ticket, Visit, VisitEntry } from "@brief-board/shared";
import { labelText, lastVisit, roomsOf } from "./rooms";

const NOW = new Date("2026-12-01T12:00:00.000Z");

const run = (fields: Partial<Run>): Run => ({
  id: 1,
  author: "builder-a",
  message: null,
  startedAt: "2026-12-01T10:00:00.000Z",
  lastHeardAt: "2026-12-01T11:57:00.000Z",
  stale: false,
  endedAt: null,
  ended: null,
  endedTo: null,
  ...fields,
});

const ticket = (key: string, fields: Partial<Ticket> = {}): Ticket => ({
  key,
  project: key.split("-")[0]!,
  number: 1,
  title: `The brief ${key}`,
  summary: "",
  summarySource: "sync",
  briefPath: "corpus/briefs/todo/01-a.md",
  tags: [],
  status: "todo",
  hidden: false,
  createdAt: "2026-11-01T09:00:00.000Z",
  updatedAt: "2026-11-20T09:00:00.000Z",
  statusChangedAt: "2026-11-20T09:00:00.000Z",
  run: null,
  openQuestions: 0,
  blockedBy: null,
  sprint: 2,
  ...fields,
});

const ended = (endedAt: string, fields: Partial<Run> = {}) =>
  run({ startedAt: "2026-11-28T08:00:00.000Z", endedAt, ended: "moved", endedTo: "done", ...fields });

const labels = (tickets: Ticket[]) => roomsOf([{ project: "p", tickets }], NOW)[0]!.runs.map(labelText);

describe("what a room says", () => {
  it("gives an open run the board's own line, and leaves the ended runs out", () => {
    expect(
      labels([ticket("p-1", { run: ended("2026-12-01T11:59:00.000Z") }), ticket("p-2", { run: run({}) })]),
    ).toEqual(["builder-a · running 2h · heard 3m ago"]);
  });

  it("gives two open runs a line each, the one that started first on top", () => {
    const later = run({ author: "builder-b", startedAt: "2026-12-01T11:30:00.000Z" });
    expect(labels([ticket("p-2", { run: later }), ticket("p-1", { run: run({}) })])).toEqual([
      "builder-a · running 2h · heard 3m ago",
      "builder-b · running 30m · heard 3m ago",
    ]);
  });

  it("says that an open run is stale, and marks it", () => {
    const stale = run({ stale: true, lastHeardAt: "2026-12-01T10:20:00.000Z", startedAt: "2026-12-01T10:00:00.000Z" });
    const [room] = roomsOf([{ project: "p", tickets: [ticket("p-1", { run: stale })] }], NOW);
    expect(room!.runs).toEqual([
      {
        id: "p-1 builder-a",
        key: "p-1",
        title: "The brief p-1",
        author: "builder-a",
        open: true,
        stale: true,
        at: Date.parse("2026-12-01T10:00:00.000Z"),
        text: "builder-a · stale run, heard 1h ago · ran ≥ 20m",
      },
    ]);
  });

  it("says right after the author that the run asked a question, for as long as one is open", () => {
    const asks = (openQuestions: number, of: Partial<Run> = {}) =>
      labels([ticket("p-1", { run: run(of), openQuestions })]);
    expect(asks(0)).toEqual(["builder-a · running 2h · heard 3m ago"]);
    expect(asks(1)).toEqual(["builder-a · asked a question · running 2h · heard 3m ago"]);
    expect(asks(2, { author: "controller" })).toEqual(["controller · asked a question · running 2h · heard 3m ago"]);
    expect(asks(1, { stale: true, lastHeardAt: "2026-12-01T10:20:00.000Z" })).toEqual([
      "builder-a · asked a question · stale run, heard 1h ago · ran ≥ 20m",
    ]);
    expect(labels([ticket("p-1", { run: ended("2026-12-01T11:00:00.000Z"), openQuestions: 1 })])).toEqual([
      "Last: p-1, moved to Done, 1h ago",
    ]);
  });

  it("names the ticket of the run that ended last, how it ended and how long ago", () => {
    expect(
      labels([
        ticket("p-1", { run: ended("2026-11-30T14:00:00.000Z") }),
        ticket("p-3", { run: ended("2026-11-30T15:00:00.000Z") }),
        ticket("p-2", { run: ended("2026-11-29T15:00:00.000Z") }),
      ]),
    ).toEqual(["Last: p-3, moved to Done, 21h ago"]);
    expect(
      labels([ticket("p-1", { run: ended("2026-12-01T11:59:40.000Z", { ended: "released", endedTo: null }) })]),
    ).toEqual(["Last: p-1, released, unfinished, just now"]);
  });

  it("has nothing to say of a project no run touched", () => {
    expect(labels([ticket("p-1"), ticket("p-2")])).toEqual([]);
  });

  it("keeps a lane that holds only blocked tickets, with the run one of them had", () => {
    const waiting = { status: "backlog", blockedBy: "a stronger machine" } as const;
    const rooms = roomsOf(
      [
        { project: "quiet", tickets: [ticket("quiet-1", waiting)] },
        { project: "p", tickets: [ticket("p-1", { ...waiting, run: ended("2026-11-26T12:00:00.000Z") })] },
      ],
      NOW,
    );
    expect(rooms.map((room) => [room.project, room.runs.map(labelText)])).toEqual([
      ["p", ["Last: p-1, moved to Done, 5d ago"]],
      ["quiet", []],
    ]);
  });

  it("keeps the rooms in alphabetical order whoever works", () => {
    const lanes = ["wicket", "Lantern", "almanac"].map((project) => ({
      project,
      tickets: [ticket(`${project}-1`, project === "wicket" ? { run: run({}) } : {})],
    }));
    expect(roomsOf(lanes, NOW).map((room) => room.project)).toEqual(["almanac", "Lantern", "wicket"]);
  });
});

describe("what a room says of a visit", () => {
  let id = 0;
  const visit = (key: string, agent: string, from: string, fields: Partial<Visit> = {}): VisitEntry => ({
    key,
    project: key.split("-")[0]!,
    title: `The brief ${key}`,
    visit: {
      id: ++id,
      agent,
      author: "controller",
      startedAt: `2026-12-01T${from}:00.000Z`,
      endedAt: null,
      stale: false,
      ...fields,
    },
  });
  const says = (tickets: Ticket[], ...open: VisitEntry[]) =>
    roomsOf([{ project: "p", tickets }], NOW, { open, latest: [] }).map((room) => [
      room.project,
      room.runs.map(labelText),
    ]);

  it("stands among the runs by when it began, two by the same type too", () => {
    const builder = ticket("p-1", { run: run({ startedAt: "2026-12-01T11:30:00.000Z" }) });
    const judges = [visit("p-1", "design-judge", "11:20"), visit("p-1", "design-judge", "11:48")];
    expect(says([builder], ...judges)).toEqual([
      [
        "p",
        [
          "design-judge · visiting for 40m",
          "builder-a · running 30m · heard 3m ago",
          "design-judge · visiting for 12m",
        ],
      ],
    ]);
  });

  it("takes the place of the last run, and leaves it to that run when nobody ended it", () => {
    const done = ticket("p-1", { run: ended("2026-12-01T11:00:00.000Z") });
    expect(says([done], visit("p-1", "brief-auditor", "11:50"))).toEqual([["p", ["brief-auditor · visiting for 10m"]]]);
    expect(says([done], visit("p-1", "brief-auditor", "09:00", { stale: true }))).toEqual([
      ["p", ["Last: p-1, moved to Done, 1h ago"]],
    ]);
  });

  it("has asked nothing, also on a ticket with an open question", () => {
    expect(says([ticket("p-1", { openQuestions: 1 })], visit("p-1", "brief-auditor", "11:50"))).toEqual([
      ["p", ["brief-auditor · visiting for 10m"]],
    ]);
  });

  it("gives a project a room that the board has no lane for", () => {
    expect(says([ticket("p-1")], visit("almanac-9", "brief-auditor", "11:50"))).toEqual([
      ["almanac", ["brief-auditor · visiting for 10m"]],
      ["p", []],
    ]);
  });

  it("says when an agent left, and when nobody said so, how long ago it came", () => {
    const line = (entry: VisitEntry) => labelText(lastVisit(entry, NOW));
    expect(line(visit("atrium-50", "design-critic", "08:00", { endedAt: "2026-11-29T11:00:00.000Z" }))).toBe(
      "Last: atrium-50, 2d ago",
    );
    expect(line(visit("atrium-50", "design-critic", "08:30", { stale: true }))).toBe(
      "Left atrium-50 without a word, 3h ago",
    );
  });
});
