import { FRAMES } from "./art/frames";
import { LOUNGE_PLACES, PLACES, type Desk } from "./art/places";
import type { Point } from "./art/types";

export type FrameName = keyof typeof FRAMES;

export interface Thing {
  frame: FrameName;
  at: Point;
  /** Drawn the other way round. */
  turned?: boolean;
  /** On the floor or on a wall: figures walk over it or by it, and are drawn before it. */
  flat?: true;
}

type Choices<T> = readonly [T, ...T[]];

const SHELVES: Choices<Pick<Thing, "at" | "turned">> = [
  { at: PLACES.shelf },
  { at: [0.5, 0] },
  { at: [2.25, 0] },
  { at: [0, 0.1], turned: true },
];
/** Beside the object, never behind it: from there a plant seems to grow out of it. It covers nobody who works there. */
const PLANTS: Choices<Point> = [PLACES.plant, [2.6, 5.4], [5.4, 4.6], [5.4, 1.6]];
const RUGS: Choices<Pick<Thing, "at" | "turned">> = [
  { at: PLACES.rug },
  { at: [2.1, 2.2], turned: true },
  { at: [1.1, 3.1] },
];

/** A number that only the project's name decides. */
function numberOf(project: string): number {
  return [...project].reduce((sum, letter) => (sum * 31 + (letter.codePointAt(0) ?? 0)) >>> 0, 7);
}

function pick<T>(choices: Choices<T>, n: number): T {
  return choices[n % choices.length] ?? choices[0];
}

function isFrame(name: string): name is FrameName {
  return Object.hasOwn(FRAMES, name);
}

/** What stands in a project's room, the furthest back first. A crate stands in for an object nobody drew yet. */
export function thingsIn(project: string): Thing[] {
  const n = numberOf(project);
  const own = `object/${project}`;
  const standing: Thing[] = [
    { frame: "prop/plant", at: pick(PLANTS, n) },
    { frame: isFrame(own) ? own : "prop/crate", at: PLACES.object },
    { frame: "prop/lamp", at: PLACES.lamp },
  ];
  return [
    { frame: "prop/shelf", ...pick(SHELVES, Math.floor(n / 4)), flat: true },
    { frame: "prop/rug", ...pick(RUGS, Math.floor(n / 16)), flat: true },
    ...standing.sort((a, b) => a.at[0] + a.at[1] - b.at[0] - b.at[1]),
  ];
}

/** The picture that comes and goes on a project's object while somebody works on it. Most objects have none. */
export function busyIn(project: string): Thing | null {
  const frame = `busy/${project}`;
  return isFrame(frame) ? { frame, at: PLACES.object } : null;
}

/** What stands in the lounge. The sofa comes before the cat that sleeps on it. */
export const LOUNGE_THINGS: readonly Thing[] = [
  ...LOUNGE_PLACES.shelves.map((at) => ({ frame: "prop/shelf" as const, at, flat: true as const })),
  { frame: "prop/rug", at: LOUNGE_PLACES.rug, flat: true },
  { frame: "prop/plant", at: LOUNGE_PLACES.plant },
  ...LOUNGE_PLACES.lamps.map((at) => ({ frame: "prop/lamp" as const, at })),
  { frame: "lounge/sofa", at: LOUNGE_PLACES.sofa },
  { frame: "lounge/cat", at: LOUNGE_PLACES.cat },
  ...Object.values(LOUNGE_PLACES.desks).flatMap(({ seat, desk, turned }: Desk) => [
    { frame: "lounge/stool" as const, at: seat, turned: turned === true },
    { frame: "lounge/desk" as const, at: desk, turned: turned === true },
  ]),
];
