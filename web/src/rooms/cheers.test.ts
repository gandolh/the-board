import type { Lane, Run } from "@brief-board/shared";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCheers } from "./cheers";
import { layOut } from "./layout";
import { createStage, type Answer } from "./stage";
import { groundOf } from "./ways";

const NOW = new Date("2026-12-01T12:00:00.000Z");
const CHEER = 880;

const run = (author: string, fields: Partial<Run> = {}): Run => ({
  id: 1,
  author,
  message: null,
  startedAt: "2026-12-01T11:00:00.000Z",
  lastHeardAt: "2026-12-01T11:57:00.000Z",
  stale: false,
  endedAt: null,
  ended: null,
  endedTo: null,
  ...fields,
});
const over = (author: string, ended: Run["ended"], endedTo: Run["endedTo"] = null) =>
  run(author, { endedAt: "2026-12-01T11:59:00.000Z", ended, endedTo });
const moved = (author: string) => over(author, "moved", "done");

/** The projects of the map, each with the runs of its tickets. */
const board = (runs: Partial<Record<"almanac" | "wicket", Run[]>>, agents: string[] = []): Answer => ({
  now: NOW,
  lanes: (["almanac", "wicket"] as const).map((project): Lane => ({
    project,
    tickets: (runs[project] ?? []).map((of, i) => ({
      key: `${project}-${i + 1}`,
      project,
      number: i + 1,
      title: "A brief",
      summary: "",
      summarySource: "sync",
      briefPath: "corpus/briefs/todo/01-a.md",
      tags: [],
      status: "in_progress",
      hidden: false,
      createdAt: "2026-11-01T09:00:00.000Z",
      updatedAt: "2026-11-20T09:00:00.000Z",
      statusChangedAt: "2026-11-20T09:00:00.000Z",
      run: of,
      openQuestions: 0,
      blockedBy: null,
      sprint: 2,
    })),
  })),
  visits: {
    open: agents.map((agent, id) => ({
      key: "wicket-9",
      project: "wicket",
      title: "A brief",
      visit: { id, agent, author: "controller", startedAt: NOW.toISOString(), endedAt: null, stale: false },
    })),
    latest: [],
  },
});

/** A map that somebody looks at. */
function open() {
  const stage = createStage(groundOf(layOut(["almanac", "wicket"])));
  const cheers = createCheers(stage, CHEER);
  const sight = { still: false, hidden: false, far: false };
  return {
    say: (answer: Answer, more: Partial<typeof sight> = {}) => cheers.show(answer, { ...sight, ...more }),
    glad: () => [...cheers.glad()],
    walking: () => stage.actors().flatMap(({ figure, walk }) => (walk ? [figure.name] : [])),
    stop: cheers.stop,
    /** Somebody has walked for so many ms. */
    walked: (key: string, ms: number) => void stage.clock(key, () => ms),
  };
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("who cheers when the board says something new", () => {
  it("whose run ended by a move cheers where it stands, and walks when the cheer is over", () => {
    const map = open();
    map.say(board({ almanac: [run("builder-a")] }));
    map.say(board({ almanac: [moved("builder-a")] }));
    expect([map.glad(), map.walking()]).toEqual([["almanac-1 builder-a"], []]);
    vi.advanceTimersByTime(CHEER - 1);
    expect([map.glad(), map.walking()]).toEqual([["almanac-1 builder-a"], []]);
    vi.advanceTimersByTime(1);
    expect([map.glad(), map.walking()]).toEqual([[], ["brief-builder"]]);
  });

  it("cheers once: the next answers say the same, and nobody is glad again", () => {
    const map = open();
    map.say(board({ almanac: [run("helga")] }));
    map.say(board({ almanac: [moved("helga")] }));
    vi.advanceTimersByTime(CHEER);
    map.say(board({ almanac: [moved("helga")] }));
    expect(map.glad()).toEqual([]);
  });

  it.each([
    ["a run that was released", board({ wicket: [over("builder-a", "released")] }), 1],
    ["a run that ended because nobody heard of it", board({ wicket: [over("builder-a", "stale", "done")] }), 1],
    ["a run that is gone from the board", board({}), 1],
    ["a run that is still open", board({ wicket: [run("builder-a")] }), 0],
    ["a run that somebody else took over", board({ wicket: [run("builder-b")] }), 2],
  ])("nobody cheers for %s, and who has to go does so at once", (_what, news, walkers) => {
    const map = open();
    map.say(board({ wicket: [run("builder-a")] }));
    map.say(news);
    expect([map.glad(), map.walking().length]).toEqual([[], walkers]);
  });

  it("nobody cheers for a visit that ends", () => {
    const map = open();
    map.say(board({}, ["design-judge"]));
    map.say(board({}));
    expect([map.glad(), map.walking()]).toEqual([[], ["design-judge"]]);
  });

  it("who is on the way when the run ends turns round without a cheer", () => {
    const map = open();
    map.say(board({}));
    map.say(board({ wicket: [run("builder-a")] }));
    expect(map.walking()).toEqual(["builder-a"]);
    map.walked("brief-builder", 500);
    map.say(board({ wicket: [moved("builder-a")] }));
    expect([map.glad(), map.walking()]).toEqual([[], ["brief-builder"]]);
  });

  it("nobody cheers on the first answer, nor on the first one after the tab was hidden", () => {
    const map = open();
    map.say(board({ wicket: [moved("builder-a")] }));
    expect(map.glad()).toEqual([]);
    const working = board({ wicket: [moved("builder-a"), run("helga")] });
    map.say(working);
    map.say(working, { hidden: true });
    map.say(working);
    map.say(board({ wicket: [moved("builder-a"), moved("helga")] }));
    expect([map.glad(), map.walking()]).toEqual([[], []]);
  });

  it.each(["still", "far"] as const)("nobody cheers while the map is %s", (how) => {
    const map = open();
    map.say(board({ wicket: [run("builder-a")] }), { [how]: true });
    map.say(board({ wicket: [moved("builder-a")] }), { [how]: true });
    expect([map.glad(), map.walking()]).toEqual([[], how === "still" ? [] : ["brief-builder"]]);
  });

  it("motion that is paused in the middle of a cheer ends it, and everybody is where they belong", () => {
    const map = open();
    map.say(board({ wicket: [run("builder-a")] }));
    const news = board({ wicket: [moved("builder-a")] });
    map.say(news);
    vi.advanceTimersByTime(300);
    map.say(news, { still: true });
    vi.advanceTimersByTime(CHEER);
    expect([map.glad(), map.walking()]).toEqual([[], []]);
  });

  it("a map that is gone gets no answer any more", () => {
    const map = open();
    map.say(board({ wicket: [run("builder-a")] }));
    map.say(board({ wicket: [moved("builder-a")] }));
    map.stop();
    vi.advanceTimersByTime(CHEER);
    expect(map.walking()).toEqual([]);
  });
});
