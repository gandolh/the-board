import { describe, expect, it } from "vitest";
import { FRAMES } from "./art/frames";
import { AGENTS } from "./figures";
import { ASLEEP, rowOf, SEATED, shiftOf, stepsOf, stepsOn, workOf } from "./poses";
import type { Act } from "./ways";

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

  it("a gesture begins with its first picture, moves for less than two seconds and then rests", () => {
    const gestures = AGENTS.filter(
      (name) => !["brief-builder", "controller"].includes(name) && workOf(name).length > 1,
    );
    expect(gestures).toEqual(["brief-auditor", "design-director", "design-sketcher", "design-judge", "design-critic"]);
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

  it("moves the row by whole frames: the second step toward the viewer is the third picture", () => {
    expect(shiftOf("controller", "toward2")).toBe(-64);
  });
});
