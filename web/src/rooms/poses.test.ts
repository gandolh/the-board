import { describe, expect, it } from "vitest";
import { POSES, STANDS_AT } from "./art/body";
import { CAPTURER } from "./art/cast/capturer";
import { characterFrames, posesOf } from "./art/compose";
import { FRAMES } from "./art/frames";
import { PALETTE } from "./art/palette";
import { AGENTS } from "./figures";
import { CAST } from "./art/cast";
import { ASLEEP, rowOf, SEATED, shiftOf, stepsOf, stepsOn, workOf } from "./poses";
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

describe("the pictures of a pose", () => {
  it("every character has a picture for each pose that it can take, in its own row", () => {
    const frames: Readonly<Record<string, { x: number; y: number }>> = FRAMES;
    const missing = [...AGENTS, "helper" as const].flatMap((character) =>
      [
        ...(character === "helper" ? [] : SEATED),
        ...ASLEEP,
        ...workOf(character),
        ...stepsOn({ from: [0, 0], to: [1, 0] }).cycle,
      ]
        .filter(([pose]) => frames[`${character}/${pose}`]?.y !== rowOf(character))
        .map(([pose]) => `${character}/${pose}`),
    );
    expect(missing).toEqual([]);
  });

  it("everybody in the cast has a gesture, and each picture of it is played", () => {
    expect(CAST.map(({ name }) => name)).toEqual(expect.arrayContaining(AGENTS));
    for (const look of CAST) {
      const drawn = posesOf([], look).map(({ name }) => name);
      const played = workOf(look.name as "helper").map(([pose]) => pose);
      expect(drawn, look.name).toContain("work1");
      expect(new Set(played), look.name).toEqual(new Set([...drawn, "stand"]));
    }
  });

  it("a gesture begins with its first picture, moves for less than two seconds and then rests", () => {
    const gestures = AGENTS.filter((name) => name !== "controller");
    expect(gestures).toHaveLength(13);
    for (const name of gestures) {
      const cycle = workOf(name);
      expect(cycle[0]?.[0], name).toBe("work1");
      const rests = cycle.filter(([pose]) => pose === "stand").map(([, ms]) => ms);
      const moving = cycle.filter(([pose]) => pose !== "stand").map(([, ms]) => ms);
      expect(rests, name).toHaveLength(1);
      expect(rests[0], name).toBeGreaterThanOrEqual(800);
      expect(
        moving.reduce((sum, ms) => sum + ms, 0),
        name,
      ).toBeLessThan(2000);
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

    const cycle = workOf("screen-capturer");
    const flashes = cycle.filter(([pose]) => pose === "work2");
    expect(flashes).toHaveLength(1);
    expect(flashes[0]?.[1]).toBeLessThan(200);
    expect(cycle.reduce((sum, [, ms]) => sum + ms, 0)).toBeGreaterThanOrEqual(4000);
  });

  it("moves the row by whole frames: the second step toward the viewer is the third picture", () => {
    expect(shiftOf("controller", "toward2")).toBe(-64);
  });
});
