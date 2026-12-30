import { describe, expect, it } from "vitest";
import { characterFrames, PALETTE, POSES, STANDS_AT } from "../../../vendor/sprites/sprites.js";
import { pixelOf } from "../layout";
import { FURNITURE } from "./furniture";
import { LOOKS } from "./looks";
import { LOUNGE_PLACES } from "./places";
import type { Frame, Point } from "./types";

const { desks, door, lamps, plant, sofa } = LOUNGE_PLACES;
const places = Object.entries(desks).map(([agent, place]) => ({ agent, turned: false, ...place }));
const seats = places.map(({ seat }) => seat);

type Tile = readonly [column: number, row: number];
const tileOf = ([column, row]: Point): Tile => [Math.floor(column), Math.floor(row)];
const name = (tile: Tile) => tile.join();
/** The sofa takes a tile on either side of its middle. */
const furniture = [
  ...places.map(({ desk }) => desk),
  ...lamps,
  plant,
  ...[-1, 0, 1].map((aside): Point => [sofa[0] + aside, sofa[1]]),
].map(tileOf);

describe("the lounge", () => {
  it("has a desk for each of the 16 agents and the main session, and none for the helper", () => {
    expect(Object.keys(desks).toSorted()).toEqual([
      "brief-auditor",
      "brief-builder",
      "brief-writer",
      "code-finder",
      "comment-sicko",
      "controller",
      "design-critic",
      "design-director",
      "design-judge",
      "design-sketcher",
      "impeccable-asset-producer",
      "impeccable-documenter",
      "impeccable-finish-reviewer",
      "impeccable-manual-edit-applier",
      "owner-steps",
      "researcher",
      "screen-capturer",
    ]);
    expect(LOOKS.map((look) => look.name).toSorted()).toEqual([...Object.keys(desks), "helper"].toSorted());
  });

  it("puts one thing or one seat on a tile, inside its 12x8 tiles", () => {
    const taken = [...furniture, ...seats.map(tileOf)];
    expect(new Set(taken.map(name)).size).toBe(taken.length);
    expect(taken.filter(([column, row]) => column < 0 || column > 11 || row < 0 || row > 7)).toEqual([]);
  });

  it("lets a figure walk from the door to every seat without crossing furniture or another seat", () => {
    const taken = new Set([...furniture, ...seats.map(tileOf)].map(name));
    const beside = ([column, row]: Tile): Tile[] => [
      [column + 1, row],
      [column - 1, row],
      [column, row + 1],
      [column, row - 1],
    ];
    const isFree = ([column, row]: Tile) =>
      column >= 0 && column < 12 && row >= 0 && row < 8 && !taken.has(name([column, row]));
    const way = [tileOf(door)].filter(isFree);
    const reached = new Set(way.map(name));
    for (const tile of way) {
      for (const next of beside(tile)) {
        if (!isFree(next) || reached.has(name(next))) continue;
        reached.add(name(next));
        way.push(next);
      }
    }
    const cutOff = places.filter(({ seat }) => !beside(tileOf(seat)).some((tile) => reached.has(name(tile))));
    expect(cutOff.map(({ agent }) => agent)).toEqual([]);
  });

  it("hides nobody behind another desk by more than the feet, nor a face behind its own", () => {
    /** The drawn pixels of a picture on the floor, each with the row of its grid. */
    const pixelsOf = ({ grid, anchor: [ax, ay] }: Pick<Frame, "grid" | "anchor">, at: Point, turned: boolean) => {
      const [left, top] = pixelOf(at);
      return grid.flatMap((row, y) =>
        [...row].flatMap((key, x) => {
          if (key === "." || PALETTE[key]!.day.length > "#rrggbb".length) return [];
          return [{ at: `${left + (turned ? ax - 1 - x : x - ax)},${top + y - ay}`, row: y }];
        }),
      );
    };
    const desk = FURNITURE.find((frame) => frame.name === "lounge/desk")!;
    const SHOES = 27;
    const CHIN = 17;
    const hidden = places.flatMap(({ agent, seat, turned }) => {
      const look = LOOKS.find((one) => one.name === agent)!;
      const seated = characterFrames(POSES, look, STANDS_AT).filter(({ name: frame }) => /sit|mug|page/.test(frame));
      expect(seated).toHaveLength(5);
      return places.flatMap((other) => {
        const isBehind = seat[0] + seat[1] < other.desk[0] + other.desk[1];
        const cover = new Set(pixelsOf(desk, other.desk, other.turned).map((pixel) => pixel.at));
        const shown = other.agent === agent ? CHIN + 1 : SHOES;
        const lost = seated.some((frame) =>
          pixelsOf(frame, seat, turned).some((pixel) => pixel.row < shown && cover.has(pixel.at)),
        );
        return isBehind && lost ? [`${agent} behind the desk of ${other.agent}`] : [];
      });
    });
    expect(hidden).toEqual([]);
  });
});
