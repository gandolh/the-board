import { FRAMES } from "./art/frames";
import { PLACES } from "./art/places";
import type { Point } from "./art/types";

export type FrameName = keyof typeof FRAMES;

export interface Thing {
  frame: FrameName;
  at: Point;
  /** Drawn the other way round. */
  turned?: boolean;
}

type Choices<T> = readonly [T, ...T[]];

const SHELVES: Choices<Omit<Thing, "frame">> = [
  { at: PLACES.shelf },
  { at: [0.5, 0] },
  { at: [2.25, 0] },
  { at: [0, 0.1], turned: true },
];
const PLANTS: Choices<Point> = [PLACES.plant, [3.4, 0.62], [5.4, 4.6], [0.6, 0.6]];
const RUGS: Choices<Omit<Thing, "frame">> = [{ at: PLACES.rug }, { at: [2.1, 2.2], turned: true }, { at: [1.1, 3.1] }];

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
    { frame: "prop/shelf", ...pick(SHELVES, Math.floor(n / 4)) },
    { frame: "prop/rug", ...pick(RUGS, Math.floor(n / 16)) },
    ...standing.sort((a, b) => a.at[0] + a.at[1] - b.at[0] - b.at[1]),
  ];
}
