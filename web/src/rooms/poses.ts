import { FRAMES } from "./art/frames";
import type { Character } from "./figures";
import type { Act, Leg } from "./ways";

export type Pose =
  | "stand"
  | "sit"
  | "asleep"
  | "mug1"
  | "mug2"
  | "page1"
  | "page2"
  | "work1"
  | "work2"
  | "work3"
  | `${"toward" | "away"}${1 | 2 | 3 | 4}`;

/** Poses held one after the other, in a loop, each with its time in ms. One pose alone doesn't move. */
export type Cycle = readonly (readonly [pose: Pose, ms: number])[];

const STEP_MS = 120;
/** The tiles a second at which the steps above fit the ground. */
const STEP_SPEED = 1.8;

const TOWARD: Cycle = [
  ["toward1", STEP_MS],
  ["toward2", STEP_MS],
  ["toward3", STEP_MS],
  ["toward4", STEP_MS],
];
const AWAY: Cycle = [
  ["away1", STEP_MS],
  ["away2", STEP_MS],
  ["away3", STEP_MS],
  ["away4", STEP_MS],
];

export const ASLEEP: Cycle = [["asleep", 1]];

/** Now and then a drink, now and then a page. */
export const SEATED: Cycle = [
  ["sit", 6000],
  ["mug1", 450],
  ["mug2", 900],
  ["mug1", 450],
  ["sit", 7500],
  ["page1", 2600],
  ["page2", 350],
  ["page1", 2600],
];

/**
 * What each of them does at a project's object. The first picture is the one that stays when nothing moves. An agent's
 * gesture moves for less than two seconds (the controller's a little more) and rests before it begins again.
 */
const WORK: Record<Character, Cycle> = {
  "brief-builder": [
    ["work1", 380],
    ["work2", 180],
    ["work1", 320],
    ["work2", 180],
    ["stand", 800],
  ],
  controller: [
    ["work1", 420],
    ["work2", 420],
    ["work1", 420],
    ["work2", 420],
    ["work1", 420],
    ["stand", 900],
  ],
  "design-director": [
    ["work1", 1000],
    ["stand", 1200],
    ["work2", 450],
  ],
  "design-sketcher": [
    ["work1", 280],
    ["work2", 260],
    ["work1", 280],
    ["stand", 1000],
    ["work3", 800],
  ],
  "design-judge": [
    ["work1", 1100],
    ["stand", 1100],
    ["work2", 700],
  ],
  "design-critic": [
    ["work1", 900],
    ["work2", 800],
    ["stand", 1000],
  ],
  "brief-auditor": [
    ["work1", 300],
    ["work2", 240],
    ["work1", 300],
    ["stand", 1000],
    ["work3", 520],
  ],
  "owner-steps": [
    ["work1", 950],
    ["work2", 950],
    ["stand", 900],
  ],
  // The flash is the short one: once in four and a half seconds.
  "screen-capturer": [
    ["work1", 1000],
    ["work2", 130],
    ["work1", 500],
    ["stand", 2900],
  ],
  "comment-sicko": [
    ["work1", 190],
    ["work2", 190],
    ["work1", 190],
    ["work2", 190],
    ["work1", 190],
    ["work2", 190],
    ["stand", 1100],
  ],
  "impeccable-asset-producer": [
    ["work1", 340],
    ["work2", 340],
    ["work1", 340],
    ["work2", 340],
    ["stand", 1000],
  ],
  "impeccable-documenter": [
    ["work1", 850],
    ["work2", 850],
    ["stand", 1000],
  ],
  "impeccable-finish-reviewer": [
    ["work1", 220],
    ["work2", 220],
    ["work1", 220],
    ["work2", 220],
    ["stand", 1000],
    ["work3", 850],
  ],
  "impeccable-manual-edit-applier": [
    ["work1", 1000],
    ["work2", 500],
    ["stand", 1100],
  ],
  helper: [
    ["work1", 2200],
    ["work2", 1700],
    ["work1", 1300],
    ["stand", 900],
  ],
};

export const workOf = (character: Character): Cycle => WORK[character];

/** How a figure steps on a leg: down the screen toward the viewer, up it away. To the left it is turned round. */
export function stepsOn({ from, to }: Pick<Leg, "from" | "to">): { cycle: Cycle; turned: boolean } {
  const [column, row] = [to[0] - from[0], to[1] - from[1]];
  return { cycle: column + row > 0 ? TOWARD : AWAY, turned: row > 0 || column < 0 };
}

/** The steps of an act, one after the other, each with its time in ms from the start of the act. */
export function stepsOf({ legs }: Act, tilesPerSecond: number): { pose: Pose; at: number }[] {
  // The legs go faster with the ground. Past twice as fast as drawn they would be a blur.
  const long = STEP_MS / Math.min(2, tilesPerSecond / STEP_SPEED);
  return legs.flatMap((leg) => {
    const { cycle } = stepsOn(leg);
    return Array.from({ length: Math.max(1, Math.ceil(leg.ms / long - 1e-6)) }, (_, i) => ({
      pose: cycle[i % cycle.length]?.[0] ?? "stand",
      at: leg.start + i * long,
    }));
  });
}

/** A character's frames lie side by side in one row of the sheet, `stand` first. */
export function rowOf(character: Character): number {
  return FRAMES[`${character}/stand`].y;
}

/** How far to move the row to show a pose, in art pixels. */
export function shiftOf(character: Character, pose: Pose): number {
  const frames: Readonly<Record<string, { x: number }>> = FRAMES;
  const frame = frames[`${character}/${pose}`] ?? FRAMES[`${character}/stand`];
  return -frame.x;
}
