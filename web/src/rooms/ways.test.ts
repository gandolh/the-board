import { describe, expect, it } from "vitest";
import { LOUNGE_PLACES } from "./art/places";
import { AGENTS, type Place } from "./figures";
import { layOut, tilesOf, type Block } from "./layout";
import { groundOf, standing, walkTo, whereOn, type Ground, type Walk } from "./ways";

const names = (count: number) => Array.from({ length: count }, (_, i) => `project-${String(i).padStart(2, "0")}`);
const COUNTS = [1, 2, 7, 12, 29, 60];
const LOUNGE_DOOR: Place = { at: "door", project: null };
const desk = (agent: (typeof AGENTS)[number]): Place => ({ at: "desk", agent });
const work = (project: string, spot: number): Place => ({ at: "work", project, spot });

function walk(ground: Ground, from: Place, to: Place): Walk {
  const found = walkTo(ground, standing(ground, from), to);
  if (!found) throw new Error("no way there");
  return found;
}
const legsOf = ({ acts }: Walk) => acts.flatMap((act) => act.legs);
const tileOf = ([c, r]: readonly [number, number]) => `${Math.floor(c)},${Math.floor(r)}`;
/** Every tile that a walk goes over, in its order, once each time that it comes to it. */
function tilesOn(walk: Walk): (readonly [number, number])[] {
  const tiles = legsOf(walk).flatMap(({ from, to }) => {
    const long = Math.max(1, Math.ceil((Math.abs(to[0] - from[0]) + Math.abs(to[1] - from[1])) * 4));
    return Array.from({ length: long + 1 }, (_, i) => {
      const at = (axis: 0 | 1) => Math.floor(from[axis] + ((to[axis] - from[axis]) * i) / long + 1e-9);
      return [at(0), at(1)] as const;
    });
  });
  return tiles.filter((tile, i) => i === 0 || tileOf(tile) !== tileOf(tiles[i - 1] ?? tile));
}
const blocksOf = (ground: Ground): Block[] => [...ground.stands.values()].map((stand) => stand.block);

describe("the way from one place to another", () => {
  it.each(COUNTS)("%i rooms: from the builder's desk to all four places of every room, and back", (count) => {
    const village = layOut(names(count));
    const ground = groundOf(village);
    for (const { project } of village.rooms) {
      for (const spot of [0, 1, 2, 3]) {
        const [out, back] = [
          walk(ground, desk("brief-builder"), work(project, spot)),
          walk(ground, work(project, spot), desk("brief-builder")),
        ];
        expect(back.tiles, project).toBeCloseTo(out.tiles, 5);
      }
    }
  });

  it("leads from the lounge's door to every desk", () => {
    const ground = groundOf(layOut(names(3)));
    for (const agent of AGENTS) {
      const { stops } = walk(ground, LOUNGE_DOOR, desk(agent));
      const { seat } = LOUNGE_PLACES.desks[agent];
      expect(stops.at(-1)?.at, agent).toEqual([-3 + seat[0], -1 + seat[1]]);
    }
  });

  it("goes through doors only, and along the streets", () => {
    const village = layOut(names(29));
    const ground = groundOf(village);
    const streets = new Set(village.streets.flatMap(tilesOf).map(tileOf));
    const inside = new Set(blocksOf(ground).flatMap(tilesOf).map(tileOf));
    const rooms = village.rooms.flatMap(({ project }) => [0, 1, 2, 3].map((spot) => work(project, spot)));
    for (const to of rooms) {
      const legs = legsOf(walk(ground, desk("controller"), to));
      let doors = 0;
      for (const { from, to: end } of legs) {
        expect(from[0] === end[0] || from[1] === end[1], "straight along the tiles").toBe(true);
        const [a, b] = [inside.has(tileOf(from)), inside.has(tileOf(end))];
        if (!a) expect(streets.has(tileOf(from))).toBe(true);
        // The door is where the first number is 4.87 in a room and in the lounge.
        if (a === b) continue;
        doors++;
        expect(Math.abs((from[0] % 1) + (from[0] < 0 ? 1 : 0)) - 0.87).toBeCloseTo(0, 5);
        expect(from[0]).toBe(end[0]);
      }
      expect(doors).toBe(2);
    }
  });

  it("goes around what stands in a room, and past the places of the others", () => {
    const village = layOut(names(5));
    const ground = groundOf(village);
    /** From the back corner: the object, the lamp, and the four places around the object. */
    const inRoom = ["2,2", "0,5", "4,2", "2,3", "1,2", "2,0"];
    const inLounge = Object.values(LOUNGE_PLACES.desks).flatMap((place) => [tileOf(place.seat), tileOf(place.desk)]);
    for (const agent of AGENTS) {
      for (const { project, block } of village.rooms) {
        for (const spot of [0, 1, 2, 3]) {
          const onWay = tilesOn(walk(ground, desk(agent), work(project, spot))).slice(1, -1);
          const from = ({ c, r, w, h }: Block) =>
            onWay.map(([x, y]) => [x - c, y - r] as const).filter(([x, y]) => x >= 0 && y >= 0 && x < w && y < h);
          expect(
            from(block)
              .map(tileOf)
              .filter((tile) => inRoom.includes(tile)),
          ).toEqual([]);
          expect(
            from(village.lounge)
              .map(tileOf)
              .filter((tile) => inLounge.includes(tile)),
          ).toEqual([]);
        }
      }
    }
  });

  it("takes the shortest way: straight along the street to a neighbour with its door on the same one", () => {
    const ground = groundOf({
      rooms: [{ project: "p", block: { c: 11, r: -1, w: 6, h: 6 } }],
      lounge: { c: -3, r: -1, w: 12, h: 8 },
      streets: [{ c: 1, r: -2, w: 15, h: 1 }],
      size: { w: 0, h: 0 },
      origin: [0, 0],
    });
    const straight = walk(ground, LOUNGE_DOOR, { at: "door", project: "p" });
    expect(legsOf(straight).map(({ from, to }) => [from[1], to[1]])).toEqual(legsOf(straight).map(() => [-1.5, -1.5]));
    expect(straight.tiles).toBeCloseTo(14, 5);
  });

  it("walks three tiles a second, and faster when it would take over eight seconds", () => {
    const ground = groundOf(layOut(names(60)));
    const near = walk(ground, desk("brief-builder"), LOUNGE_DOOR);
    expect(near.ms / 1000).toBeCloseTo(near.tiles / 3, 5);
    const all = names(60).map((project) => walk(ground, desk("brief-builder"), work(project, 0)));
    const far = all.filter(({ tiles }) => tiles > 24);
    expect(far.length).toBeGreaterThan(10);
    expect(new Set(far.map(({ ms }) => ms))).toEqual(new Set([8000]));
    for (const { acts, ms } of all) {
      const ends = acts.map((act) => act.start + act.ms);
      expect(ends.at(-1)).toBeCloseTo(ms, 6);
      expect(acts.slice(1).every((act, i) => Math.abs(act.start - (ends[i] ?? 0)) < 1e-6)).toBe(true);
    }
  });
});

describe("turning round on the way", () => {
  const ground = groundOf(layOut(names(12)));
  const out = walk(ground, desk("brief-builder"), work("project-07", 0));

  it("goes back over the part that was walked, from where the figure is", () => {
    for (const share of [0.05, 0.2, 0.37, 0.5, 0.71, 0.9, 0.98]) {
      const start = whereOn(out, out.ms * share);
      const back = walkTo(ground, start, desk("brief-builder"));
      expect(back?.tiles, String(share)).toBeCloseTo(out.tiles * share, 5);
      expect(back && legsOf(back)[0]?.from).toEqual(start.from.at);
      expect(back && legsOf(back).at(-1)?.to).toEqual(legsOf(out)[0]?.from);
    }
  });

  it("goes on to the end when it turns out that it was right", () => {
    const on = walkTo(ground, whereOn(out, out.ms * 0.4), work("project-07", 0));
    expect(on?.tiles).toBeCloseTo(out.tiles * 0.6, 5);
  });

  it("is at the start before the walk and at the end after it", () => {
    expect(whereOn(out, 0).from.at).toEqual(legsOf(out)[0]?.from);
    expect(whereOn(out, out.ms + 5000).from.at).toEqual(legsOf(out).at(-1)?.to);
  });
});

describe("what hides what", () => {
  /** A layer for the walls, one above it, and four for each of the lounge's 12 + 8 tiles from back to front. */
  const NEAREST_THING = 81;
  /** From a room's back corner: how far to the side its picture reaches, and its floor's nearer edge. */
  const across = ({ c, r, w, h }: Block) => [(c - r - h) * 16, (c - r + w) * 16] as const;

  /** Every room that a figure on this layer and tile is wrongly over or under. */
  function wrongAt(ground: Ground, [c, r]: readonly [number, number], z: number): string[] {
    const x = (c - r) * 16;
    return [...ground.stands].flatMap(([home, { block, z: room }]) => {
      const [left, right] = across(block);
      if (x + 16 <= left || x - 16 >= right) return [];
      const isBehind = c < block.c + block.w && r < block.r + block.h;
      return (isBehind ? z >= room : z <= room + NEAREST_THING) ? [`${c},${r} and ${home ?? "the lounge"}`] : [];
    });
  }

  it.each(COUNTS)("%i rooms: a wall covers who walks behind it, and nobody in front of a room is covered", (count) => {
    const village = layOut(names(count));
    const ground = groundOf(village);
    const inside = new Set(blocksOf(ground).flatMap(tilesOf).map(tileOf));
    const wrong = new Set<string>();
    let looked = 0;
    for (const { project } of village.rooms) {
      const { acts } = walk(ground, desk("brief-builder"), work(project, 0));
      for (const act of acts) {
        for (const tile of tilesOn({ stops: [], acts: [act], tiles: 0, ms: 0 })) {
          if (inside.has(tileOf(tile))) continue;
          looked++;
          for (const line of wrongAt(ground, tile, act.z)) wrong.add(line);
        }
      }
    }
    expect(looked).toBeGreaterThan(10);
    expect([...wrong]).toEqual([]);
  });

  it("changes the layer seldom: on a map of 29 rooms less than once in five tiles", () => {
    const village = layOut(names(29));
    const ground = groundOf(village);
    const all = village.rooms.map(({ project }) => walk(ground, desk("brief-builder"), work(project, 0)));
    const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
    expect(sum(all.map(({ acts }) => acts.length)) * 5).toBeLessThan(sum(all.map(({ tiles }) => tiles)));
  });

  it("is behind the object at the two far places, and in front of it at the two near ones", () => {
    const ground = groundOf(layOut(["p"]));
    const { z } = ground.stands.get("p")!;
    const object = z + 1 + Math.floor((2.5 + 2.2) * 4);
    const at = [0, 1, 2, 3].map((spot) => standing(ground, work("p", spot)).z);
    expect(at.map((figure) => figure > object)).toEqual([true, true, false, false]);
  });
});
