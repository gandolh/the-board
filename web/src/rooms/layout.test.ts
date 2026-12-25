import { describe, expect, it } from "vitest";
import { DOORSTEP, layOut, LOUNGE, onMap, tilesOf, type Block, type Village } from "./layout";

const names = (count: number) => Array.from({ length: count }, (_, i) => `project-${String(i).padStart(2, "0")}`);
const COUNTS = [1, 2, 5, 6, 7, 12, 20, 29, 30, 31, 45, 60];

const key = (tile: readonly [number, number]) => tile.join(",");
const blocksOf = (village: Village): Block[] => [...village.rooms.map((room) => room.block), village.lounge];
const doorstep = ({ c, r }: Block) => key([c + DOORSTEP[0], r + DOORSTEP[1]]);
const streetTiles = (village: Village) => new Set(village.streets.flatMap(tilesOf).map(key));

/** Every street tile that can be walked to from a door, one tile to the side at a time. */
function reachedFrom(start: string, streets: ReadonlySet<string>): Set<string> {
  const seen = new Set(streets.has(start) ? [start] : []);
  for (const tile of seen) {
    const [c, r] = tile.split(",").map(Number) as [number, number];
    for (const next of [
      [c + 1, r],
      [c - 1, r],
      [c, r + 1],
      [c, r - 1],
    ] as const)
      if (streets.has(key(next))) seen.add(key(next));
  }
  return seen;
}

/** From the top of the walls to the floor's front edge, `x` pixels to the right of the back corner. */
function seenAt({ c, r, w, h }: Block, x: number): [top: number, bottom: number] | null {
  const from = x - (c - r) * 16;
  if (from <= -16 * h || from >= 16 * w) return null;
  const back = (c + r) * 8 + Math.abs(from) / 2;
  const front = Math.min((c + r + 2 * w) * 8 - from / 2, (c + r + 2 * h) * 8 + from / 2);
  return [back - 43, front + 6];
}

describe("where the rooms stand", () => {
  it("puts the first of six rooms at the left end of the top row, and the next one across the lounge from it", () => {
    const at = layOut(names(6)).rooms.map(({ block }) => [block.c, block.r]);
    expect(at.slice(0, 2)).toEqual([
      [-13, 1],
      [1, -13],
    ]);
  });

  it("gives the same projects the same places, whatever order they come in", () => {
    const projects = names(29);
    const shuffled = [...projects.slice(11).reverse(), ...projects.slice(0, 11)];
    expect(layOut(shuffled)).toEqual(layOut(projects));
    expect(layOut(shuffled).rooms.map((room) => room.project)).toEqual(projects);
  });

  it.each(COUNTS)("%i rooms: none stands on another or on the lounge's plot", (count) => {
    const village = layOut(names(count));
    const tiles = blocksOf(village).flatMap(tilesOf).map(key);
    expect(tiles).toHaveLength(count * 36 + 96);
    expect(new Set(tiles).size).toBe(tiles.length);
  });

  it.each(COUNTS)("%i rooms: no wall hides another room", (count) => {
    const blocks = blocksOf(layOut(names(count)));
    const hidden = blocks.flatMap((a, i) =>
      blocks.slice(i + 1).filter((b) => {
        const middle = (a.c - a.r) * 16;
        return Array.from({ length: 400 }, (_, x) => middle - 200 + x).some((x) => {
          const [one, two] = [seenAt(a, x), seenAt(b, x)];
          return one && two && one[0] < two[1] && two[0] < one[1];
        });
      }),
    );
    expect(hidden).toEqual([]);
  });

  it("keeps the whole of every room on the map, with ground around it", () => {
    const village = layOut(names(29));
    for (const { block } of village.rooms) {
      const [x, y] = onMap(village, [block.c, block.r]);
      expect(x - 100).toBeGreaterThan(80);
      expect(y - 43).toBeGreaterThan(80);
      expect(x + 100).toBeLessThan(village.size.w - 80);
      expect(y + 102).toBeLessThan(village.size.h - 80);
    }
  });
});

describe("the streets", () => {
  it.each(COUNTS)("%i rooms: every door opens on a street, and leads to every other door and the lounge's", (count) => {
    const village = layOut(names(count));
    const reached = reachedFrom(doorstep(LOUNGE), streetTiles(village));
    const shut = village.rooms.filter(({ block }) => !reached.has(doorstep(block)));
    expect(shut).toEqual([]);
    expect(reached.has(doorstep(LOUNGE))).toBe(true);
    expect(reached.size).toBe(streetTiles(village).size);
  });

  it.each(COUNTS)("%i rooms: the streets are one tile wide and run through no room", (count) => {
    const village = layOut(names(count));
    const streets = streetTiles(village);
    expect(village.streets.filter(({ w, h }) => w !== 1 && h !== 1)).toEqual([]);
    expect(
      blocksOf(village)
        .flatMap(tilesOf)
        .filter((tile) => streets.has(key(tile))),
    ).toEqual([]);
  });
});
