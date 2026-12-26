import { describe, expect, it } from "vitest";
import type { Run, Ticket } from "@brief-board/shared";
import { labelText, roomsOf } from "./rooms";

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
        key: "p-1",
        title: "The brief p-1",
        author: "builder-a",
        open: true,
        stale: true,
        text: "builder-a · stale run, heard 1h ago · ran ≥ 20m",
      },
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
