import type { Lane, Run, Ticket, Visit, VisitEntry, VisitsResponse } from "@brief-board/shared";
import { describe, expect, it } from "vitest";
import { agentsOf, characterOf, figuresOf, visitorOf, type Figure } from "./figures";

const NOW = new Date("2026-12-01T12:00:00.000Z");

const run = (author: string, startedAt = "10:00", fields: Partial<Run> = {}): Run => ({
  id: 1,
  author,
  message: null,
  startedAt: `2026-12-01T${startedAt}:00.000Z`,
  lastHeardAt: "2026-12-01T11:57:00.000Z",
  stale: false,
  endedAt: null,
  ended: null,
  endedTo: null,
  ...fields,
});
const ended = (author: string, endedAt: string): Run =>
  run(author, "08:00", { endedAt: `2026-12-01T${endedAt}:00.000Z`, ended: "moved", endedTo: "done" });

const ticket = (key: string, of: Run | null): Ticket => ({
  key,
  project: key.split("-")[0]!,
  number: Number(key.split("-")[1]),
  title: `The brief ${key}`,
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
});

const lane = (project: string, ...runs: (Run | null)[]): Lane => ({
  project,
  tickets: runs.map((of, i) => ticket(`${project}-${i + 1}`, of)),
});

const visit = (id: number, key: string, agent: string, from: string, fields: Partial<Visit> = {}): VisitEntry => ({
  key,
  project: key.split("-")[0]!,
  title: `The brief ${key}`,
  visit: {
    id,
    agent,
    author: "controller",
    startedAt: `2026-12-01T${from}:00.000Z`,
    endedAt: null,
    stale: false,
    ...fields,
  },
});
const visits = (open: VisitEntry[], latest: VisitEntry[] = open): VisitsResponse => ({ open, latest });

/** Where the figures of one character are, each as a short line. */
const where = (figures: readonly Figure[], character: string) =>
  figures
    .filter((figure) => figure.character === character)
    .map(({ name, place }) => {
      if (place.at === "desk") return `${name} at the desk`;
      return place.at === "work" ? `${name} in ${place.project}, ${place.spot}` : `${name} at ${place.project}'s door`;
    });

describe("the name decides the character", () => {
  it.each(["builder", "builder-a", "builder-board-41", "build-12", "redesign-atrium"])("%s is the builder", (name) => {
    expect(characterOf(name)).toBe("brief-builder");
  });

  it("controller is the main session, and nothing else is", () => {
    expect(characterOf("controller")).toBe("controller");
    expect(characterOf("controller-2")).toBe("helper");
  });

  it.each(["rebuilder", "building", "redesign", "agent", "design-critic", "Builder-a", "constructor", ""])(
    "%s is a helper",
    (name) => {
      expect(characterOf(name)).toBe("helper");
    },
  );
});

describe("a visit names its agent, so it has a character of its own", () => {
  it.each(["design-critic", "brief-auditor", "impeccable-documenter", "brief-builder", "controller"])("%s", (type) => {
    expect(visitorOf(type)).toBe(type);
  });

  it.each(["sql-tuner", "builder-a", "helper", "constructor"])(
    "%s is a type the page doesn't know, a helper",
    (type) => {
      expect(visitorOf(type)).toBe("helper");
    },
  );
});

describe("who stands where", () => {
  it("seats all 17 agents, and no helper, when no run is open", () => {
    const figures = figuresOf([lane("almanac", null), lane("wicket", ended("builder-a", "11:00"))], NOW);
    expect(figures).toHaveLength(17);
    expect(figures.every(({ place }) => place.at === "desk")).toBe(true);
    expect(where(figures, "brief-builder")).toEqual(["brief-builder at the desk"]);
    expect(where(figures, "helper")).toEqual([]);
  });

  it("puts a run's author in the room of its project, and leaves that agent's desk empty", () => {
    const figures = figuresOf([lane("almanac", null), lane("wicket", run("builder-a"))], NOW);
    expect(figures).toHaveLength(17);
    expect(where(figures, "brief-builder")).toEqual(["builder-a in wicket, 0"]);
    expect(where(figures, "controller")).toEqual(["controller at the desk"]);
  });

  it("draws the same agent three times for three runs in three projects", () => {
    const lanes = ["almanac", "lantern", "wicket"].map((project) => lane(project, run("builder-a")));
    expect(where(figuresOf(lanes, NOW), "brief-builder")).toEqual([
      "builder-a in almanac, 0",
      "builder-a in lantern, 0",
      "builder-a in wicket, 0",
    ]);
  });

  it("gives two runs in one project a place each, the longest running first", () => {
    const figures = figuresOf([lane("wicket", run("controller", "11:30"), run("builder-a", "09:00"))], NOW);
    expect(where(figures, "brief-builder")).toEqual(["builder-a in wicket, 0"]);
    expect(where(figures, "controller")).toEqual(["controller in wicket, 1"]);
  });

  it("has four places in a room: the fifth run's author waits at the door, out of sight", () => {
    const runs = ["09:00", "09:10", "09:20", "09:30", "09:40"].map((at, i) => run(`builder-${i + 1}`, at));
    expect(where(figuresOf([lane("wicket", ...runs)], NOW), "brief-builder")).toEqual([
      "builder-1 in wicket, 0",
      "builder-2 in wicket, 1",
      "builder-3 in wicket, 2",
      "builder-4 in wicket, 3",
      "builder-5 at wicket's door",
    ]);
  });

  it("keeps a figure at its place when another run in the room ends, and gives the free place to the next one", () => {
    const [first, second, third] = [run("builder-1", "09:00"), run("builder-2", "09:10"), run("helga", "09:20")];
    const before = figuresOf([lane("wicket", first, second)], NOW);
    const after = figuresOf([lane("wicket", ended("builder-1", "11:59"), second, third)], NOW, before);
    expect(where(after, "brief-builder")).toEqual(["builder-2 in wicket, 1"]);
    expect(where(after, "helper")).toEqual(["helga in wicket, 0"]);
  });

  it("lets a stale run's figure sleep, and no other", () => {
    const lanes = [lane("almanac", run("builder-a")), lane("wicket", run("builder-b", "01:00", { stale: true }))];
    const awake = figuresOf(lanes, NOW).filter((figure) => figure.asleep);
    expect(awake.map((figure) => figure.name)).toEqual(["builder-b"]);
  });

  it("has a figure ask while its ticket has an open question, and no visitor of that ticket", () => {
    const asked = (key: string, author: string): Ticket => ({ ...ticket(key, run(author)), openQuestions: 1 });
    const lanes: Lane[] = [
      { project: "wicket", tickets: [asked("wicket-1", "builder-a"), ticket("wicket-2", run("helga"))] },
    ];
    const figures = figuresOf(lanes, NOW, [], visits([visit(7, "wicket-1", "design-judge", "11:40")]));
    expect(figures.filter(({ asking }) => asking).map(({ name }) => name)).toEqual(["builder-a"]);
  });

  it("draws a name nobody knows as a helper with that name", () => {
    const figures = figuresOf([lane("wicket", run("<b>Helga</b>"))], NOW);
    expect(where(figures, "helper")).toEqual(["<b>Helga</b> in wicket, 0"]);
    expect(figures).toHaveLength(18);
  });
});

describe("where a visit puts its agent", () => {
  it("in the ticket's room, beside the builder whose run it is, and away from its desk", () => {
    const lanes = [lane("almanac", null), lane("wicket", run("builder-a", "11:00"))];
    const figures = figuresOf(lanes, NOW, [], visits([visit(7, "wicket-1", "brief-auditor", "11:40")]));
    expect(figures).toHaveLength(17);
    expect(where(figures, "brief-builder")).toEqual(["builder-a in wicket, 0"]);
    expect(where(figures, "brief-auditor")).toEqual(["brief-auditor in wicket, 1"]);
  });

  it("twice for two judges on one ticket, and once more at the desk only when both have left", () => {
    const [first, second] = [
      visit(7, "wicket-1", "design-judge", "11:40"),
      visit(8, "wicket-1", "design-judge", "11:41"),
    ];
    const lanes = [lane("wicket", null)];
    const both = figuresOf(lanes, NOW, [], visits([first, second]));
    expect(where(both, "design-judge")).toEqual(["design-judge in wicket, 0", "design-judge in wicket, 1"]);
    expect(new Set(both.map(({ id }) => id)).size).toBe(both.length);
    const one = figuresOf(lanes, NOW, both, visits([second]));
    expect(where(one, "design-judge")).toEqual(["design-judge in wicket, 1"]);
    expect(where(figuresOf(lanes, NOW, one, visits([])), "design-judge")).toEqual(["design-judge at the desk"]);
  });

  it("back at its desk, awake, when nobody ended the visit", () => {
    const forgotten = visit(7, "wicket-1", "design-critic", "09:00", { stale: true });
    const figures = figuresOf([lane("wicket", null)], NOW, [], visits([forgotten]));
    expect(where(figures, "design-critic")).toEqual(["design-critic at the desk"]);
    expect(figures.filter((figure) => figure.asleep)).toEqual([]);
  });

  it("as a helper with its name when the page doesn't know the type", () => {
    const figures = figuresOf([lane("wicket", null)], NOW, [], visits([visit(7, "wicket-1", "sql-tuner", "11:40")]));
    expect(where(figures, "helper")).toEqual(["sql-tuner in wicket, 0"]);
    expect(figures).toHaveLength(18);
  });

  it("among the four places of the room: a fifth waits at the door", () => {
    const four = ["09:00", "09:10", "09:20", "09:30"].map((at, i) => run(`builder-${i + 1}`, at));
    const figures = figuresOf(
      [lane("wicket", ...four)],
      NOW,
      [],
      visits([visit(7, "wicket-1", "design-critic", "11:40")]),
    );
    expect(where(figures, "design-critic")).toEqual(["design-critic at wicket's door"]);
  });
});

describe("what the lounge says of an agent", () => {
  const saying = (lanes: Lane[]) => new Map(agentsOf(lanes, NOW).map((agent) => [agent.name, agent]));

  it("gives the builder's and the main session's last run, whoever of them signed it", () => {
    const lanes = [
      lane("almanac", ended("builder-a", "09:00"), ended("controller", "11:30")),
      lane("wicket", ended("redesign-b", "10:00"), ended("helga", "11:50")),
    ];
    const agents = saying(lanes);
    expect(agents.get("brief-builder")).toMatchObject({ last: { key: "wicket-1", text: "moved to Done, 2h ago" } });
    expect(agents.get("controller")).toMatchObject({ last: { key: "almanac-2", text: "moved to Done, 30m ago" } });
  });

  it("says that the two have no recent runs when the board knows none", () => {
    const agents = saying([lane("almanac", ended("helga", "09:00"))]);
    expect(agents.get("brief-builder")).toEqual({ name: "brief-builder", out: [], text: "No recent runs." });
    expect(agents.get("controller")).toEqual({ name: "controller", out: [], text: "No recent runs." });
  });

  it("says of the other fifteen that they never reported, also when a run carries such a name", () => {
    const agents = agentsOf([lane("almanac", run("design-critic"))], NOW);
    expect(agents.slice(0, 2).map((agent) => agent.name)).toEqual(["brief-builder", "controller"]);
    expect(agents.slice(2).map(({ text, out, silent }) => [text, out.length, silent])).toEqual(
      Array.from({ length: 15 }, () => ["Never reported.", 0, true]),
    );
  });

  it("says of one that visited where it was last, or that it left without a word", () => {
    const latest = [
      visit(3, "atrium-50", "brief-auditor", "08:00", { endedAt: "2026-11-29T11:00:00.000Z" }),
      visit(4, "atrium-51", "design-critic", "08:30", { stale: true }),
    ];
    const agents = new Map(
      agentsOf([lane("wicket", null)], NOW, visits([latest[1]!], latest)).map((agent) => [agent.name, agent]),
    );
    expect(agents.get("brief-auditor")).toMatchObject({ out: [], text: "Last: atrium-50, 2d ago" });
    expect(agents.get("design-critic")).toMatchObject({ out: [], text: "Left atrium-51 without a word, 3h ago" });
    expect([...agents.values()].filter((agent) => agent.silent)).toHaveLength(13);
  });

  it("gives an agent that signs runs whichever ended last, its run or its visit", () => {
    const lanes = [lane("almanac", ended("builder-a", "09:00"), ended("controller", "11:30"))];
    const latest = ["brief-builder", "controller"].map((agent, i) =>
      visit(i, "wicket-4", agent, "09:30", { endedAt: "2026-12-01T10:00:00.000Z" }),
    );
    const agents = agentsOf(lanes, NOW, visits([], latest));
    expect(agents.slice(0, 2).map(({ text }) => text)).toEqual([
      "Last: wicket-4, 2h ago",
      "Last: almanac-2, moved to Done, 30m ago",
    ]);
  });

  it("names the rooms that an agent visits, and counts its runs and its visits apart", () => {
    const out = (runs: Run[], open: VisitEntry[], agent: string) =>
      agentsOf([lane("almanac", ...runs)], NOW, visits(open)).find(({ name }) => name === agent);
    const judges = [visit(1, "almanac-1", "design-judge", "11:40"), visit(2, "wicket-1", "design-judge", "11:41")];
    expect(out([], [judges[0]!], "design-judge")).toEqual({
      name: "design-judge",
      out: ["almanac"],
      text: "A visit in almanac.",
    });
    expect(out([], judges, "design-judge")?.text).toBe("2 visits, in almanac and wicket.");
    expect(out([run("controller")], [visit(3, "wicket-1", "controller", "11:40")], "controller")?.text).toBe(
      "An open run and a visit, in almanac and wicket.",
    );
  });

  it("names the projects of an agent that is out, each once", () => {
    const lanes = [lane("almanac", run("builder-a"), run("builder-b")), lane("wicket", run("build-7"))];
    expect(saying(lanes).get("brief-builder")).toEqual({
      name: "brief-builder",
      out: ["almanac", "wicket"],
      text: "3 open runs, in almanac and wicket.",
    });
    expect(saying([lane("wicket", run("controller"))]).get("controller")?.text).toBe("An open run in wicket.");
  });
});
