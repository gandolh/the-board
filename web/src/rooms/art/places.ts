import type { Point } from "./types";

/** Where things stand, in tiles from the back corner: the first number runs along the right wall. */
export const PLACES = {
  shelf: [1.75, 0],
  rug: [1.5, 2.3],
  crate: [3.5, 0.62],
  plant: [0.5, 3.75],
  lamp: [0.75, 5],
  /** The middle of the project's object. */
  object: [2.5, 2.2],
  /** In front of the object's right side, where the first agent works. */
  work: [4, 2.5],
  door: [4.87, 0],
  /** Where the way from the door turns to the object. */
  turn: [4.87, 2.5],
} satisfies Record<string, Point>;

/** Where up to four figures work around the object. They look at it, the `turned` ones to the lower left. */
export const WORK_PLACES: readonly { at: Point; turned?: true }[] = [
  { at: PLACES.work, turned: true },
  { at: [2.8, 3.7] },
  { at: [1, 2.5] },
  { at: [2.9, 0.95], turned: true },
];

export interface Desk {
  /** The point under the figure's feet, and where its stool goes. */
  seat: Point;
  desk: Point;
  /** Both are drawn the other way round: the figure looks to the lower left. */
  turned?: true;
}

const lowerRight = (column: number, row: number): Desk => ({
  seat: [column + 0.5, row + 0.5],
  desk: [column + 1.5, row + 0.5],
});
const lowerLeft = (column: number, row: number): Desk => ({
  seat: [column + 0.5, row + 0.5],
  desk: [column + 0.5, row + 1.5],
  turned: true,
});

/** The lounge: 12 tiles along the right wall and 8 along the left. Its door is where a room has its own. */
export const LOUNGE_PLACES = {
  door: PLACES.door,
  shelves: [PLACES.shelf, [8.2, 0]],
  rug: [6.7, 1],
  plant: [6.4, 0.6],
  lamps: [
    [0.6, 4.5],
    [11.4, 0.6],
  ],
  /** The middle of three tiles, 7 to 9. */
  sofa: [8.5, 0.5],
  cat: [8.5, 0.5],
  desks: {
    "brief-builder": lowerRight(3, 3),
    controller: lowerLeft(6, 4),
    "brief-auditor": lowerRight(3, 7),
    "brief-writer": lowerRight(3, 1),
    "code-finder": lowerLeft(6, 2),
    researcher: lowerLeft(8, 2),
    "owner-steps": lowerRight(3, 5),
    "screen-capturer": lowerLeft(11, 1),
    "design-director": lowerLeft(8, 4),
    "design-sketcher": lowerLeft(10, 4),
    "design-judge": lowerLeft(8, 6),
    "design-critic": lowerLeft(10, 6),
    "comment-sicko": lowerLeft(6, 6),
    "impeccable-asset-producer": lowerRight(0, 1),
    "impeccable-documenter": lowerRight(0, 3),
    "impeccable-finish-reviewer": lowerRight(0, 5),
    "impeccable-manual-edit-applier": lowerRight(0, 7),
  },
} satisfies Record<string, Point | readonly Point[] | Readonly<Record<string, Desk>>>;
