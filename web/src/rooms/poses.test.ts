import { describe, expect, it } from "vitest";
import { CAPTURER, characterFrames, PALETTE, POSES, STANDS_AT, type Step } from "../../vendor/sprites/sprites.js";
import { FRAMES } from "./art/frames";
import { LOOKS, workFrames } from "./art/looks";
import { AGENTS, type Character, type Figure } from "./figures";
import { CHEER_MS, loopOf, phaseOf, playOf, rowOf, shiftOf, stepsOf, stepsOn, type SheetName } from "./poses";
import type { Act } from "./ways";

/** How bright a colour is, 0 to 1, as WCAG counts it. */
function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5]
    .map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
    .map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

describe("how a figure steps", () => {
  it.each([
    ["down to the right", [1, 0], "toward1", false],
    ["down to the left", [0, 1], "toward1", true],
    ["up to the right", [0, -1], "away1", false],
    ["up to the left", [-1, 0], "away1", true],
  ] as const)("%s", (_way, to, pose, turned) => {
    const steps = stepsOn({ from: [0, 0], to });
    expect([steps.cycle[0]?.[0], steps.turned]).toEqual([pose, turned]);
  });

  it("changes the foot every 120 ms at 1.8 tiles a second, and at most twice as often", () => {
    const act = {
      z: 1,
      start: 500,
      ms: 400,
      legs: [
        { from: [0, 0], to: [0, 1], ms: 250, start: 0 },
        { from: [0, 1], to: [-1, 1], ms: 150, start: 250 },
      ],
    } satisfies Act;
    expect(stepsOf(act, 1.8)).toEqual([
      { pose: "toward1", at: 0 },
      { pose: "toward2", at: 120 },
      { pose: "toward3", at: 240 },
      { pose: "away1", at: 250 },
      { pose: "away2", at: 370 },
    ]);
    expect(stepsOf(act, 9).map((step) => step.at)).toEqual([0, 60, 120, 180, 240, 250, 310, 370]);
  });
});

/** A repertoire as the library writes it. */
const scene = (name: string, ...steps: Step[]) => ({ name, steps });
const THINK = scene("think", ["think1", 900], ["think2", 900]);
const HAMMER = scene("gesture", ["work1", 380], ["work2", 180], ["stand", 800]);

const figure = (character: Character, fields: Partial<Figure> = {}): Figure => ({
  id: "p-1 somebody",
  character,
  name: "somebody",
  place: { at: "work", project: "p", spot: 0 },
  asleep: false,
  ...fields,
});
const HERE = { hasScenes: true, isCheering: false };
const loopFor = (character: Character) => playOf(figure(character), HERE).cycle;
const everybody: Character[] = [...AGENTS, "helper"];

describe("the loop of a character at work", () => {
  it("thinks, then plays each scene with the gesture after it, and rests as long after each to fill 22 seconds", () => {
    const loop = loopOf([
      HAMMER,
      scene("measure", ["measure1", 900], ["measure2", 800]),
      scene("nod", ["nod1", 700]),
      THINK,
      scene("ask", ["ask1", 1000]),
      scene("cheer", ["cheer1", 260]),
    ]);
    // 1800 + 1700 + 560 + 700 + 560 is 5320 of movement, and 16680 is left for five rests.
    expect(loop).toEqual([
      ["think1", 900],
      ["think2", 900],
      ["stand", 3336],
      ["measure1", 900],
      ["measure2", 800],
      ["stand", 3336],
      ["work1", 380],
      ["work2", 180],
      ["stand", 3336],
      ["nod1", 700],
      ["stand", 3336],
      ["work1", 380],
      ["work2", 180],
      ["stand", 3336],
    ]);
  });

  it("rests for a second when the scenes alone fill the time", () => {
    const long = Array.from({ length: 10 }, (_, i) => scene(`scene${i}`, ["a", 900], ["b", 900]));
    const rests = loopOf([HAMMER, THINK, ...long]).filter(([pose]) => pose === "stand");
    expect(rests).toEqual(Array.from({ length: 21 }, () => ["stand", 1000]));
  });

  it("ends a scene where it has moved for two seconds, and begins to count again after a picture that is held", () => {
    const swings = scene("swing", ["a", 800], ["b", 800], ["a", 400], ["b", 1], ["a", 1]);
    const looks = scene("look", ["c", 1500], ["d", 900], ["c", 1000], ["d", 900], ["c", 900]);
    const played = loopOf([swings, looks, HAMMER, THINK]).map(([pose, ms]) => (pose === "stand" ? "rest" : pose + ms));
    expect(played.join(" ")).toBe(
      "think1900 think2900 rest a800 b800 a400 rest work1380 work2180 rest " +
        "c1500 d900 c1000 d900 c900 rest work1380 work2180 rest",
    );
  });

  it("is today's gesture alone for a character without a scene of its trade", () => {
    expect(loopOf([HAMMER])).toEqual(HAMMER.steps);
    expect(loopOf([HAMMER, THINK, scene("ask", ["ask1", 1000]), scene("cheer", ["cheer1", 260])])).toEqual(
      HAMMER.steps,
    );
  });

  it.each(everybody)(
    "of %s takes 20 to 40 seconds, moves for two at most, and rests for one after each scene",
    (who) => {
      const loop = loopFor(who);
      const whole = loop.reduce((sum, [, ms]) => sum + ms, 0);
      expect(whole).toBeGreaterThanOrEqual(20_000);
      expect(whole).toBeLessThanOrEqual(40_000);
      expect(loop.at(-1)?.[0]).toBe("stand");
      expect(loop.filter(([pose, ms]) => pose === "stand" && ms < 1000)).toEqual([]);
      let moved = 0;
      for (const [pose, ms] of loop) {
        // A picture that is held for a second or more doesn't move.
        moved = ms < 1000 ? moved + ms : 0;
        expect(moved, `${who} at ${pose}`).toBeLessThanOrEqual(2000);
      }
    },
  );
});

describe("what a figure plays", () => {
  const at = (fields: Partial<Figure>, more: Partial<typeof HERE> = {}) =>
    playOf(figure("brief-builder", fields), { ...HERE, ...more }).still;

  it("sleeps rather than asks, and asks rather than works", () => {
    expect(at({ asleep: true, asking: true })).toBe("asleep");
    expect(at({ asking: true })).toBe("ask1");
    expect(at({})).toBe("measure1");
  });

  it("stands at work until the second sheet is there, and sits or sleeps without it", () => {
    const without = { hasScenes: false };
    expect([at({}, without), at({ asking: true }, without)]).toEqual(["stand", "stand"]);
    expect(at({ asleep: true }, without)).toBe("asleep");
    expect(at({ place: { at: "desk", agent: "brief-builder" } }, without)).toBe("sit");
  });

  it("cheers once and under a second, also when its run had gone stale", () => {
    for (const who of everybody) {
      const cheer = playOf(figure(who, { asleep: true }), { ...HERE, isCheering: true });
      expect([cheer.still, cheer.once], who).toEqual(["cheer1", true]);
    }
    expect(CHEER_MS).toBe(880);
  });

  it("holds a picture of its trade when nothing moves, not the thought that its loop begins with", () => {
    const stills = everybody.map((who) => playOf(figure(who), HERE).still);
    expect(stills.filter((pose) => !/^[a-z]+1$/.test(pose) || pose === "think1" || pose === "work1")).toEqual([]);
  });

  it("begins its loop at a point of its own, far from the next visit's", () => {
    expect(phaseOf("wicket-1 builder-a")).toBe(phaseOf("wicket-1 builder-a"));
    for (const [a, b] of [
      ["visit 12", "visit 13"],
      ["visit 13", "visit 14"],
      ["wicket-1 builder-a", "wicket-2 builder-a"],
    ] as const) {
      expect(Math.abs(phaseOf(a) - phaseOf(b)), `${a} and ${b}`).toBeGreaterThan(2000);
    }
  });
});

describe("the pictures of a pose", () => {
  it("every character has a picture for each pose that it can take, in its own row of the sheet it is on", () => {
    const missing = everybody.flatMap((character) => {
      const onWork = new Set(workFrames(LOOKS.find(({ name }) => name === character)!).map(({ name }) => name));
      const isThere = (pose: string, sheet: SheetName) => {
        const name = `${character}/${pose}`;
        if (sheet === "work") return onWork.has(name);
        return FRAMES[name as keyof typeof FRAMES]?.y === rowOf(character, "first");
      };
      const rests: Partial<Figure>[] = [{}, { asleep: true }, { asking: true }];
      if (character !== "helper") rests.push({ place: { at: "desk", agent: character } });
      const plays = [
        ...rests.map((fields) => playOf(figure(character, fields), HERE)),
        playOf(figure(character), { ...HERE, isCheering: true }),
        playOf(figure(character), { ...HERE, hasScenes: false }),
      ];
      const steps = ([1, -1] as const).flatMap((way) => stepsOn({ from: [0, 0], to: [way, 0] }).cycle);
      const poses = [
        ...plays.flatMap(({ cycle, still, sheet }) =>
          [...cycle.map(([pose]) => pose), still].map((pose) => [pose, sheet] as const),
        ),
        ...steps.map(([pose]) => [pose, "first"] as const),
      ];
      return poses.filter(([pose, sheet]) => !isThere(pose, sheet)).map(([pose]) => `${character}/${pose}`);
    });
    expect(missing).toEqual([]);
  });

  it("everybody has a gesture and two scenes of its trade, and each picture of them is played", () => {
    expect(LOOKS.map(({ name }) => name).toSorted()).toEqual([...everybody].toSorted());
    for (const look of LOOKS) {
      const drawn = workFrames(look).map(({ name }) => name.split("/")[1]);
      const [who, plays] = [look.name as Character, new Set<string>()];
      for (const fields of [{}, { asking: true as const }])
        for (const [pose] of playOf(figure(who, fields), HERE).cycle) plays.add(pose);
      for (const [pose] of playOf(figure(who), { ...HERE, isCheering: true }).cycle) plays.add(pose);
      expect(plays, look.name).toEqual(new Set(drawn));
      const scenes = new Set([...plays].map((pose) => pose.replace(/\d$/, "")));
      for (const shared of ["stand", "work", "think", "ask", "cheer"])
        expect(scenes.delete(shared), look.name).toBe(true);
      expect(scenes.size, look.name).toBeGreaterThanOrEqual(2);
    }
  });

  it("the camera flashes in one picture, once in four seconds at most, and no brighter than the lamp", () => {
    const pictureOf = (pose: string) =>
      characterFrames(POSES, CAPTURER, STANDS_AT)
        .find(({ name }) => name === `screen-capturer/${pose}`)!
        .grid.join("");
    const held = pictureOf("work1");
    const flash = [...pictureOf("work2")].filter((key, i) => key !== held[i]);
    expect(flash.length).toBeGreaterThan(20);
    for (const time of ["day", "night"] as const) {
      const light = (key: string) => luminance(PALETTE[key]![time]);
      expect(Math.max(...flash.map(light)), time).toBeLessThanOrEqual(light("Y"));
    }

    // Round the loop's end too: the last flash and the first one of the next round.
    const cycle = loopFor("screen-capturer");
    let at = 0;
    const flashes = [...cycle, ...cycle].flatMap(([pose, ms]) => {
      at += ms;
      return pose === "work2" ? [{ at: at - ms, ms }] : [];
    });
    expect(flashes).toHaveLength(4);
    expect(Math.max(...flashes.map(({ ms }) => ms))).toBeLessThan(200);
    const apart = flashes.slice(1).map((flash, i) => flash.at - flashes[i]!.at);
    expect(Math.min(...apart)).toBeGreaterThanOrEqual(4000);
  });

  it("moves the row by whole frames: the second step toward the viewer is the third picture", () => {
    expect(shiftOf("controller", "toward2", "first")).toBe(-64);
    // On the second sheet the thoughts come right after `stand`.
    expect(shiftOf("controller", "think2", "work")).toBe(-64);
  });
});
