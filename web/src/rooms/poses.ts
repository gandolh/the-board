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

const STAND: Cycle = [["stand", 1]];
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

const WORK: Partial<Record<Character, Cycle>> = {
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
  helper: [
    ["work1", 2200],
    ["work2", 1700],
    ["work1", 1300],
    ["stand", 900],
  ],
};

export const workOf = (character: Character): Cycle => WORK[character] ?? STAND;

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
