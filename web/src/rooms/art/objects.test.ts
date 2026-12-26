import { describe, expect, it } from "vitest";
import { thingsIn } from "../furnish";
import { pixelOf } from "../layout";
import { POSES, STANDS_AT } from "./body";
import { CAST } from "./cast";
import { characterFrames, posesOf } from "./compose";
import { OBJECTS } from "./objects";
import { PALETTE } from "./palette";
import { PLACES, WORK_PLACES } from "./places";
import { PROPS } from "./props";
import type { Frame, Point } from "./types";

interface Pixel {
  x: number;
  y: number;
  /** How far it is from the picture's anchor, up to the middle of the pixel. */
  aside: number;
  column: number;
  row: number;
}

/** The drawn pixels of a picture that stands on `at`, counted from the room's back corner. A shadow is none. */
function pixelsOf({ grid, anchor: [ax, ay] }: Pick<Frame, "grid" | "anchor">, at: Point, turned = false): Pixel[] {
  const [left, top] = pixelOf(at);
  return grid.flatMap((line, row) =>
    [...line].flatMap((key, column) => {
      if (key === "." || PALETTE[key]!.day.length > "#rrggbb".length) return [];
      const x = turned ? ax - 1 - column : column - ax;
      return [{ x: left + x, y: top + row - ay, aside: Math.abs(x + 0.5), column, row }];
    }),
  );
}

const SHOES = 27;
const SHOULDERS = 14;
/** Half the width of a body. What reaches further is a hand or a tool. */
const BODY = 8;
const HEAD = 13;
/** Everybody at rest and at every moment of its gesture. */
const figures = CAST.flatMap((look) => {
  const poses = posesOf(POSES, look);
  return characterFrames(POSES, look, STANDS_AT).map((frame, i) => ({ ...frame, headFrom: poses[i]!.head[0] }));
}).filter(({ name }) => /\/(stand|work\d)$/.test(name));
const depthOf = ([column, row]: Point) => column + row;
const objects = Object.entries(OBJECTS).map(([project, object]) => ({ project, ...object }));

describe("a project's object", () => {
  it.each(objects)("of $project stands on 2x2 tiles at most, and is no more than 48 high", ({ grid, anchor }) => {
    expect(grid.length).toBeLessThanOrEqual(48);
    const [left, floor] = pixelOf(PLACES.object);
    // The front edges of the tiles run from 32 pixels aside to 16 below the middle. The outline may lie on them.
    const outside = pixelsOf({ grid, anchor }, PLACES.object).filter(
      ({ x, y }) => y - floor > 16 - Math.abs(x + 0.5 - left) / 2,
    );
    expect(outside).toEqual([]);
  });

  it.each(objects)(
    "of $project hides no head or body that works behind it, only a hand or a tool",
    ({ grid, anchor }) => {
      const cover = new Set(pixelsOf({ grid, anchor }, PLACES.object).map(({ x, y }) => `${x},${y}`));
      const behind = WORK_PLACES.filter(({ at }) => depthOf(at) < depthOf(PLACES.object));
      expect(behind).toHaveLength(2);
      const hidden = behind.flatMap(({ at, turned }) =>
        figures.flatMap((figure) => {
          const rests = figure.name.endsWith("/stand");
          const inHead = (column: number) => column >= figure.headFrom && column < figure.headFrom + HEAD;
          const lost = pixelsOf(figure, at, turned).filter(
            ({ x, y, row, column, aside }) =>
              row < SHOES && (rests || aside < BODY || (row < SHOULDERS && inHead(column))) && cover.has(`${x},${y}`),
          );
          return lost.length > 0 ? [`${figure.name} at ${at.join()}: ${lost.length} pixels`] : [];
        }),
      );
      expect(hidden).toEqual([]);
    },
  );

  it.each(objects)("of $project has nobody's feet on it who works in front of it", ({ grid, anchor }) => {
    const object = pixelsOf({ grid, anchor }, PLACES.object);
    const before = WORK_PLACES.filter(({ at }) => depthOf(at) > depthOf(PLACES.object));
    expect(before).toHaveLength(2);
    const floating = before.flatMap(({ at, turned }) =>
      figures.flatMap((figure) => {
        const feet = pixelsOf(figure, at, turned).filter(({ row }) => row === STANDS_AT[1]);
        const isOn = feet.some((foot) => object.some(({ x, y }) => x === foot.x && y >= foot.y));
        return isOn ? [`${figure.name} at ${at.join()}`] : [];
      }),
    );
    expect(floating).toEqual([]);
  });

  // Whose room gets which plant hangs on the name alone, so each object is held against all of them.
  const plants = new Map(
    Array.from({ length: 200 }, (_, i) => thingsIn(`project-${i}`).find(({ frame }) => frame === "prop/plant")!.at).map(
      (at) => [at.join(), at],
    ),
  );
  const picture = (name: string) => PROPS.find((prop) => prop.name === name)!;

  it.each([...objects, { project: "any other project", ...picture("prop/crate") }])(
    "of $project has no plant growing out of it, wherever a room puts one",
    ({ grid, anchor }) => {
      const object = new Set(pixelsOf({ grid, anchor }, PLACES.object).map(({ x, y }) => `${x},${y}`));
      expect(plants.size).toBe(4);
      const touching = [...plants.values()].filter((at) =>
        pixelsOf(picture("prop/plant"), at).some(({ x, y }) => object.has(`${x},${y}`)),
      );
      expect(touching).toEqual([]);
    },
  );

  it("has no plant in front of anybody who works there, wherever a room puts one", () => {
    const covered = [...plants.values()].flatMap((plant) => {
      const leaves = new Set(pixelsOf(picture("prop/plant"), plant).map(({ x, y }) => `${x},${y}`));
      return WORK_PLACES.filter(({ at }) => depthOf(at) < depthOf(plant)).flatMap(({ at, turned }) =>
        figures.flatMap((figure) => {
          const lost = pixelsOf(figure, at, turned).filter(({ x, y }) => leaves.has(`${x},${y}`));
          return lost.length > 0 ? [`${figure.name} at ${at.join()}: ${lost.length} pixels by ${plant.join()}`] : [];
        }),
      );
    });
    expect(covered).toEqual([]);
  });

  it.each(objects.filter(({ busy }) => busy))("of $project moves inside its own outline", ({ grid, busy }) => {
    const [left, top] = busy!.at;
    const changes = busy!.grid.flatMap((line, y) =>
      [...line].flatMap((key, x) => {
        const under = grid[top + y]?.[left + x] ?? ".";
        return key === "." || key === under ? [] : [under];
      }),
    );
    expect(changes).not.toEqual([]);
    expect(changes).not.toContain(".");
  });
});
