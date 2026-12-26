import { describe, expect, it } from "vitest";
import { figuresOf, type Figure } from "./figures";
import { layOut } from "./layout";
import { follow, placed, type Actor } from "./stage";
import { groundOf, whereOn } from "./ways";

const ground = groundOf(layOut(["almanac", "lantern", "wicket"]));

const seated = (agent: "brief-builder" | "controller" = "brief-builder"): Figure => ({
  id: agent,
  character: agent,
  name: agent,
  place: { at: "desk", agent },
  asleep: false,
});
const working = (project: string, name = "builder-a", spot = 0): Figure => ({
  id: `${project}-1 ${name}`,
  character: name.startsWith("builder") ? "brief-builder" : "helper",
  name,
  place: { at: "work", project, spot },
  asleep: false,
});

/** After the news, with every walk stopped `share` of its way. */
const after = (actors: readonly Actor[], news: Figure[], share = 0) =>
  follow(actors, news, ground, ({ walk }) => (walk?.ms ?? 0) * share);
const from = (actor: Actor | undefined) => actor?.walk?.acts[0]?.legs[0]?.from;
const to = (actor: Actor | undefined) => actor?.walk?.acts.at(-1)?.legs.at(-1)?.to;
/** The builder's seat, the lounge's doorstep and the first place in a room, on the map. */
const SEAT = [0.5, 2.5];
const DOORSTEP = [1.87, -1.5];
const spotIn = (project: string) => {
  const { block } = ground.stands.get(project)!;
  return [block.c + 4, block.r + 2.5];
};
/** They have come where they were going. */
const arrived = (actors: readonly Actor[]) => actors.filter((a) => !a.leaving).map(({ walk: _, ...actor }) => actor);

describe("the walks between two answers", () => {
  it("walks nobody on the first answer", () => {
    expect(placed([seated(), working("wicket", "helga")]).filter((actor) => actor.walk)).toEqual([]);
  });

  it("walks nobody when nothing changed", () => {
    const before = placed([seated("controller"), working("wicket")]);
    expect(after(before, [seated("controller"), working("wicket")])).toEqual(before);
  });

  it("a run opens: the agent gets up from its desk and walks to the room, and nobody stays at the desk", () => {
    const actors = after(placed([seated(), seated("controller")]), [seated("controller"), working("wicket")]);
    expect(actors).toHaveLength(2);
    const [walker] = actors.filter((actor) => actor.walk);
    expect(walker?.figure.name).toBe("builder-a");
    expect(from(walker)).toEqual(SEAT);
    expect(to(walker)).toEqual(spotIn("wicket"));
  });

  it("a second run opens: another figure comes out of the lounge's door, and the first one stays", () => {
    const actors = after(placed([working("wicket")]), [working("almanac"), working("wicket")]);
    expect(actors).toHaveLength(2);
    const second = actors.find((actor) => actor.figure.id === "almanac-1 builder-a");
    expect(from(second)).toEqual(DOORSTEP);
    expect(to(second)).toEqual(spotIn("almanac"));
    expect(actors.find((actor) => actor.figure.id === "wicket-1 builder-a")?.walk).toBeUndefined();
  });

  it("a run ends: the agent walks back to its desk", () => {
    const actors = after(placed([working("wicket")]), [seated()]);
    expect(actors).toHaveLength(1);
    expect(from(actors[0])).toEqual(spotIn("wicket"));
    expect(to(actors[0])).toEqual(SEAT);
    expect(actors[0]?.leaving).toBeUndefined();
  });

  it("one of two runs ends: that figure walks to the lounge's door and is gone there", () => {
    const actors = after(placed([working("almanac"), working("wicket")]), [working("almanac")]);
    const [leaver] = actors.filter((actor) => actor.leaving);
    expect(actors).toHaveLength(2);
    expect(from(leaver)).toEqual(spotIn("wicket"));
    expect(to(leaver)).toEqual(DOORSTEP);
  });

  it("a helper has no desk: it comes from the lounge's door and goes back to it", () => {
    const [came] = after(placed([]), [working("wicket", "helga")]);
    expect(from(came)).toEqual(DOORSTEP);
    const [left] = after(placed([working("wicket", "helga")]), []);
    expect([to(left), left?.leaving]).toEqual([DOORSTEP, true]);
  });

  it("a run ends mid-walk: the same figure turns round where it is and goes back the way it came", () => {
    const out = after(placed([seated()]), [working("wicket")]);
    const back = after(out, [seated()], 0.4);
    expect(back).toHaveLength(1);
    expect(back[0]?.key).toBe(out[0]?.key);
    expect(from(back[0])).toEqual(whereOn(out[0]!.walk!, out[0]!.walk!.ms * 0.4).from.at);
    expect(to(back[0])).toEqual(SEAT);
    expect(back[0]?.walk?.tiles).toBeCloseTo(out[0]!.walk!.tiles * 0.4, 5);
  });

  it("a new run while the agent walks home: it turns to the new room", () => {
    const home = after(placed([working("wicket")]), [seated()]);
    const [actor, ...others] = after(home, [working("almanac")], 0.5);
    expect(others).toEqual([]);
    expect(from(actor)).toEqual(whereOn(home[0]!.walk!, home[0]!.walk!.ms * 0.5).from.at);
    expect(to(actor)).toEqual(spotIn("almanac"));
  });

  it("a figure on its way out turns round when its run is open again", () => {
    const leaving = after(placed([working("wicket", "helga")]), []);
    const [actor, ...others] = after(leaving, [working("wicket", "helga")], 0.3);
    expect(others).toEqual([]);
    expect(actor?.leaving).toBeUndefined();
    expect(to(actor)).toEqual(spotIn("wicket"));
  });

  it("a run passes to another author: the first goes home and the second comes, though both are builders", () => {
    const actors = after(placed([working("wicket")]), [working("wicket", "builder-b")]);
    expect(actors).toHaveLength(2);
    const [leaver] = actors.filter((actor) => actor.leaving);
    const [comer] = actors.filter((actor) => !actor.leaving);
    expect([leaver?.figure.name, from(leaver), to(leaver)]).toEqual(["builder-a", spotIn("wicket"), DOORSTEP]);
    expect([comer?.figure.name, from(comer), to(comer)]).toEqual(["builder-b", DOORSTEP, spotIn("wicket")]);
  });

  it("walks on without a new start when the next answer says the same", () => {
    const first = after(placed([seated()]), [working("wicket")]);
    const second = after(first, [working("wicket")], 0.5);
    expect(second[0]?.walk).toBe(first[0]?.walk);
    const gone = after(placed([working("wicket", "helga")]), []);
    expect(after(gone, [], 0.5)).toEqual(gone);
  });

  it("gives every figure a key of its own through any order of runs", () => {
    let actors = placed([seated()]);
    for (const news of [
      [working("wicket")],
      [seated()],
      [working("almanac"), working("wicket")],
      [working("almanac"), working("lantern"), working("wicket")],
      [working("lantern")],
      [working("lantern"), working("wicket", "builder-b")],
      [seated()],
      [working("almanac")],
      [working("almanac"), working("wicket")],
      [working("wicket")],
      [seated()],
      // The figure at the desk came from wicket, and now it goes to almanac.
      [working("almanac"), working("wicket")],
    ]) {
      actors = after(actors, news, 0.5);
      expect(new Set(actors.map((actor) => actor.key)).size).toBe(actors.length);
      expect(
        arrived(actors)
          .map((actor) => actor.figure.id)
          .toSorted(),
      ).toEqual(news.map(({ id }) => id).toSorted());
    }
  });
});

describe("the walks of two judges on one ticket", () => {
  const NOW = new Date("2026-12-01T12:00:00.000Z");
  const lanes = ["almanac", "wicket"].map((project) => ({ project, tickets: [] }));
  const judges = (...ids: number[]) => ({
    open: ids.map((id) => ({
      key: "wicket-4",
      project: "wicket",
      title: "A brief",
      visit: {
        id,
        agent: "design-judge",
        author: "controller",
        startedAt: `2026-12-01T11:4${id}:00.000Z`,
        endedAt: null,
        stale: false,
      },
    })),
    latest: [],
  });

  it("one after the other they come, and one after the other they go", () => {
    let figures = figuresOf(lanes, NOW, [], judges());
    let actors: readonly Actor[] = placed(figures);
    /** Who walks after the news, from where to where. All the walks before it are over. */
    const news = (...ids: number[]) => {
      figures = figuresOf(lanes, NOW, figures, judges(...ids));
      actors = after(arrived(actors), figures);
      return actors.filter((actor) => actor.walk).map((actor) => [actor.figure.name, from(actor), to(actor)]);
    };
    const { block } = ground.stands.get("wicket")!;
    const [spotA, spotB] = [spotIn("wicket"), [block.c + 2.8, block.r + 3.7]];
    const desk = [5.5, 5.5];
    expect(news(1)).toEqual([["design-judge", desk, spotA]]);
    expect(news(1, 2)).toEqual([["design-judge", DOORSTEP, spotB]]);
    expect(news(2)).toEqual([["design-judge", spotA, DOORSTEP]]);
    expect(news()).toEqual([["design-judge", spotB, desk]]);
  });
});
