import { FRAMES } from "./art/frames";
import { PLACES } from "./art/places";
import type { Point } from "./art/types";
import { byName } from "./rooms";

/** A block of floor tiles. The column runs down to the right, the row down to the left. */
export interface Block {
  c: number;
  r: number;
  w: number;
  h: number;
}

export interface Village {
  rooms: { project: string; block: Block }[];
  lounge: Block;
  streets: Block[];
  size: { w: number; h: number };
  /** Where tile 0,0 has its back corner on the map, in art pixels. */
  origin: Point;
}

const ROOM = 6;
export const LOUNGE: Block = { c: -3, r: -1, w: 12, h: 8 };

// Two rooms side by side are 14 tiles apart and two rows 13. That leaves four tiles of ground between the rooms: a
// street along the front of each, and three that the next room's back wall hides.
const BESIDE = 14;
const BELOW = 13;
const MARGIN = 96;

const { w: WIDE, h: HIGH, ax: AX, ay: AY } = FRAMES["room/shell"];
export const PICTURE = { w: WIDE, h: HIGH, ax: AX, ay: AY };

/** The tile outside the doorway, counted from a room's back corner. */
export const DOORSTEP = [Math.floor(PLACES.door[0]), -1] as const;

export function pixelOf([column, row]: Point): Point {
  return [Math.round((column - row) * 16), Math.round((column + row) * 8)];
}

/** Rows that fit into each other, the longest in the middle. The lounge takes the four places at the centre. */
function placesIn(rows: number, longest: number): Block[] {
  const half = (rows - 1) / 2;
  return Array.from({ length: rows }, (_, i) => i - half).flatMap((row) => {
    const count = longest - Math.abs(row);
    return Array.from({ length: count }, (_, i) => i - (count - 1) / 2)
      .filter((place) => Math.abs(row) > 1 || Math.abs(place) >= 1)
      .map((place) => {
        const right = BESIDE * place;
        const down = BELOW * row + 1;
        return { c: (down + right) / 2, r: (down - right) / 2, w: ROOM, h: ROOM };
      });
  });
}

/** The places of the smallest map, corner to corner, that holds this many rooms. */
function placesFor(count: number): Block[] {
  let best = { across: Infinity, places: [] as Block[] };
  for (let rows = 3; rows <= count + 3; rows += 2) {
    for (let longest = 4; longest <= count + 4; longest += 2) {
      const across = Math.hypot(longest * BESIDE * 16, rows * BELOW * 8);
      if (rows >= 2 * longest || across >= best.across) continue;
      const places = placesIn(rows, longest);
      if (places.length >= count) best = { across, places };
    }
  }
  return best.places.slice(0, count);
}

export function tilesOf({ c, r, w, h }: Block): Point[] {
  return Array.from({ length: w * h }, (_, i) => [c + (i % w), r + Math.floor(i / w)] as const);
}

const name = ([c, r]: Point) => `${c},${r}`;

/** Along the two open sides, a tile past the back corner of each, so the streets of a row join up. */
const fronts = ({ c, r, w, h }: Block, left = 1, right = 1): Block[] => [
  { c: c - left, r: r + h, w: w + left + 1, h: 1 },
  { c: c + w, r: r - right, w: 1, h: h + right },
];

function streetsBetween(rooms: readonly Block[]): Block[] {
  // The lounge stands back from its neighbours' streets, so its own reach further.
  const front = [...rooms.flatMap((room) => fronts(room)), ...fronts(LOUNGE, 4, 3)];
  const walked = new Set(front.flatMap(tilesOf).map(name));
  const fromDoors = [...rooms, LOUNGE].flatMap(({ c, r, w }) => {
    const door = c + DOORSTEP[0];
    const step = r + DOORSTEP[1];
    const round = { c: door, r: step, w: c + w - door, h: 1 };
    for (let up = step; up > step - ROOM - BELOW; up--) {
      if (walked.has(name([door, up - 1])) || walked.has(name([door - 1, up])))
        return [round, { c: door, r: up, w: 1, h: step - up + 1 }];
    }
    return [round];
  });
  return [...front, ...fromDoors];
}

/** The same projects always get the same places, whatever order they come in. */
export function layOut(projects: readonly string[]): Village {
  const places = placesFor(projects.length);
  const rooms = [...projects].sort(byName).flatMap((project, i) => {
    const block = places[i];
    return block ? [{ project, block }] : [];
  });
  const blocks = [...rooms.map((room) => room.block), LOUNGE];
  const lefts = blocks.map(({ c, r, h }) => (c - r - h) * 16);
  const rights = blocks.map(({ c, r, w }) => (c - r + w) * 16);
  const tops = blocks.map(({ c, r }) => (c + r) * 8 - AY);
  const bottoms = blocks.map(({ c, r, w, h }) => (c + r + w + h) * 8);
  const [left, top] = [Math.min(...lefts) - MARGIN, Math.min(...tops) - MARGIN];
  return {
    rooms,
    lounge: LOUNGE,
    streets: streetsBetween(rooms.map((room) => room.block)),
    size: { w: Math.max(...rights) + MARGIN - left, h: Math.max(...bottoms) + MARGIN - top },
    origin: [-left, -top],
  };
}

export function onMap({ origin }: Pick<Village, "origin">, tile: Point): Point {
  const [x, y] = pixelOf(tile);
  return [origin[0] + x, origin[1] + y];
}

/** The outlines of blocks as one SVG path, in the two-by-one steps that the art's own tiles have. */
export function outline(village: Pick<Village, "origin">, blocks: readonly Block[]): string {
  return blocks
    .map(({ c, r, w, h }) => {
      const there = "h2v1".repeat(8 * w) + "h-2v1".repeat(8 * h);
      const back = "v-1h-2".repeat(8 * w) + "v-1h2".repeat(8 * h);
      return `M${onMap(village, [c, r]).join(" ")}${there}${back}z`;
    })
    .join("");
}
