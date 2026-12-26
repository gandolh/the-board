import type { Lane, Run, Ticket } from "@brief-board/shared";
import { describe, expect, it } from "vitest";
import { agentsOf, characterOf, figuresOf, type Figure } from "./figures";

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

describe("who stands where", () => {
  it("seats all 14 agents, and no helper, when no run is open", () => {
    const figures = figuresOf([lane("almanac", null), lane("wicket", ended("builder-a", "11:00"))], NOW);
    expect(figures).toHaveLength(14);
    expect(figures.every(({ place }) => place.at === "desk")).toBe(true);
    expect(where(figures, "brief-builder")).toEqual(["brief-builder at the desk"]);
    expect(where(figures, "helper")).toEqual([]);
  });

  it("puts a run's author in the room of its project, and leaves that agent's desk empty", () => {
    const figures = figuresOf([lane("almanac", null), lane("wicket", run("builder-a"))], NOW);
    expect(figures).toHaveLength(14);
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

  it("draws a name nobody knows as a helper with that name", () => {
    const figures = figuresOf([lane("wicket", run("<b>Helga</b>"))], NOW);
    expect(where(figures, "helper")).toEqual(["<b>Helga</b> in wicket, 0"]);
    expect(figures).toHaveLength(15);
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

  it("says of the other twelve that they don't report yet, also when a run carries such a name", () => {
    const agents = agentsOf([lane("almanac", run("design-critic"))], NOW);
    expect(agents.slice(0, 2).map((agent) => agent.name)).toEqual(["brief-builder", "controller"]);
    expect(agents.slice(2).map(({ text, out }) => [text, out.length])).toEqual(
      Array.from({ length: 12 }, () => ["Doesn't report yet.", 0]),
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
