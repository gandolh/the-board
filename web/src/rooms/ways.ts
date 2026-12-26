import { LOUNGE_PLACES, PLACES, WORK_PLACES } from "./art/places";
import type { Point } from "./art/types";
import type { Place } from "./figures";
import { LOUNGE_THINGS, thingsIn, type Thing } from "./furnish";
import { DOORSTEP, tilesOf, type Block, type Village } from "./layout";

/** A project's name, or null for the lounge. */
type Home = string | null;

interface Stand {
  block: Block;
  /** The layer of its floor and walls. What stands inside comes on the layers right above it. */
  z: number;
}

/** The layers on which a figure is over all that is behind it and under all that is in front: from `lo` to before `hi`. */
interface Layers {
  lo: number;
  hi: number;
}

interface GroundTile {
  /** Its middle. */
  at: Point;
  layers: Layers;
  /** The room it is in. A street has none. */
  home?: Home;
  /** Something stands here, or somebody has a place here. */
  taken?: boolean;
  /** Where a figure can go from here. */
  next: GroundTile[];
}

/** Everything a figure can walk on, and which picture hides which. */
export interface Ground {
  stands: ReadonlyMap<Home, Stand>;
  tiles: ReadonlyMap<string, GroundTile>;
}

interface Stop {
  at: Point;
  layers: Layers;
  /** The tile it is on. In the middle of a step there is none. */
  tile?: GroundTile | undefined;
  door?: true;
}

/** A straight piece of a walk. */
export interface Leg {
  from: Point;
  to: Point;
  ms: number;
  /** When it begins, in ms from the start of its act. */
  start: number;
  /** Through a door: the art has it shut, so the figure comes out of the dark. */
  fade?: "in" | "out";
}

/** What a figure walks on one layer. The browser plays it alone; only from one act to the next the page is laid anew. */
export interface Act {
  z: number;
  ms: number;
  /** When it begins, in ms from the start of the walk. */
  start: number;
  legs: Leg[];
}

export interface Walk {
  stops: readonly Stop[];
  acts: readonly Act[];
  tiles: number;
  ms: number;
}

/** Where a walk begins, and the points next to it that the way can go through. */
export interface Start {
  from: Stop;
  /** The layer it is on. */
  z: number;
  via: readonly Stop[];
}

/** A room has this many layers: its floor and walls, what stands in it, and the last for who passes in front of it. */
const LAYERS = 100;
const TILES_A_SECOND = 3;
const LONGEST_MS = 8000;

const nameOf = ([c, r]: Point) => `${Math.floor(c)},${Math.floor(r)}`;
const middleOf = ([c, r]: Point): Point => [Math.floor(c) + 0.5, Math.floor(r) + 0.5];
const moved = ({ c, r }: Pick<Block, "c" | "r">, [column, row]: Point): Point => [c + column, r + row];

/** The layer of a thing or a figure in a room: what is further to the front hides what is behind it. */
export const layerIn = (z: number, [column, row]: Point) => z + 1 + Math.floor((column + row) * 4);

/** On a street: over the rooms behind this tile, and under those whose walls stand in front of it. */
function layersOn([c, r]: Point, stands: Iterable<Stand>, top: number): Layers {
  const layers = { lo: 0, hi: top };
  for (const { block, z } of stands) {
    const middle = c - r - block.c + block.r;
    if (middle + 1 <= -block.h || middle - 1 >= block.w) continue;
    const isBehind = c < block.c + block.w && r < block.r + block.h;
    if (isBehind) layers.hi = Math.min(layers.hi, z);
    else layers.lo = Math.max(layers.lo, z + LAYERS - 1);
  }
  return layers;
}

const layersIn = (z: number, at: Point): Layers => ({ lo: layerIn(z, at), hi: layerIn(z, at) + 1 });

/** The layers that are right for both. Where there are none, those of the one further back. */
function bothOf(a: Layers, b: Layers): Layers {
  const both = { lo: Math.max(a.lo, b.lo), hi: Math.min(a.hi, b.hi) };
  if (both.lo < both.hi) return both;
  return a.hi < b.hi ? a : b;
}

/** The layer that a figure takes: the highest that is right. */
const layerOf = ({ hi }: Layers) => hi - 1;

const standsIn = (home: Home): readonly Thing[] =>
  (home === null ? LOUNGE_THINGS : thingsIn(home)).filter((thing) => !thing.flat);

/** The tiles of a room that nobody walks over: what stands there, and the places of the others. */
function takenIn(home: Home): Set<string> {
  const things = standsIn(home).flatMap(({ frame, at }): Point[] =>
    frame === "lounge/sofa" ? [-1, 0, 1].map((aside) => [at[0] + aside, at[1]] as const) : [at],
  );
  const places = home === null ? [] : WORK_PLACES.map((place) => place.at);
  return new Set([...things, ...places].map(nameOf));
}

export function groundOf(village: Village): Ground {
  const blocks: { home: Home; block: Block }[] = [
    ...village.rooms.map(({ project, block }) => ({ home: project, block })),
    { home: null, block: village.lounge },
  ];
  blocks.sort((a, b) => a.block.c + a.block.r - b.block.c - b.block.r);
  const stands = new Map(blocks.map(({ home, block }, i) => [home, { block, z: (i + 1) * LAYERS }] as const));
  const top = (blocks.length + 1) * LAYERS;

  const tiles = new Map<string, GroundTile>();
  for (const tile of village.streets.flatMap(tilesOf))
    tiles.set(nameOf(tile), { at: middleOf(tile), layers: layersOn(tile, stands.values(), top), next: [] });
  for (const [home, { block, z }] of stands) {
    const taken = takenIn(home);
    for (const tile of tilesOf({ c: 0, r: 0, w: block.w, h: block.h })) {
      const [at, name] = [moved(block, middleOf(tile)), nameOf(tile)];
      tiles.set(nameOf(moved(block, tile)), {
        at,
        layers: layersIn(z, middleOf(tile)),
        home,
        taken: taken.has(name),
        next: [],
      });
    }
  }
  for (const tile of tiles.values()) {
    const [c, r] = tile.at;
    const beside: Point[] = [
      [c, r + 1],
      [c + 1, r],
      [c, r - 1],
      [c - 1, r],
    ];
    tile.next = beside.flatMap((at) => {
      const other = tiles.get(nameOf(at));
      return other && other.home === tile.home ? [other] : [];
    });
  }
  for (const { block } of stands.values()) {
    const [outside, inside] = [tiles.get(nameOf(moved(block, DOORSTEP))), tiles.get(nameOf(moved(block, PLACES.door)))];
    if (!outside || !inside) continue;
    outside.next.push(inside);
    inside.next.push(outside);
  }
  return { stands, tiles };
}

/** Which way a figure at rest looks: the art has everybody look to the lower right. */
export function isTurned(place: Place): boolean {
  if (place.at === "desk") return "turned" in LOUNGE_PLACES.desks[place.agent];
  return place.at === "work" && WORK_PLACES[place.spot]?.turned === true;
}

function stopAt(ground: Ground, place: Place): Stop {
  const home = place.at === "desk" ? null : place.project;
  const stand = ground.stands.get(home);
  if (!stand) throw new Error(`there is no room for ${home ?? "the lounge"}`);
  const { block, z } = stand;
  if (place.at === "door") {
    const tile = ground.tiles.get(nameOf(moved(block, DOORSTEP)));
    return { at: moved(block, [PLACES.door[0], -0.5]), layers: tile?.layers ?? { lo: 0, hi: z }, tile };
  }
  const at = place.at === "desk" ? LOUNGE_PLACES.desks[place.agent].seat : (WORK_PLACES[place.spot]?.at ?? PLACES.work);
  return { at: moved(block, at), layers: layersIn(z, at), tile: ground.tiles.get(nameOf(moved(block, at))) };
}

const startAt = (from: Stop, via: readonly Stop[]): Start => ({ from, z: layerOf(from.layers), via });

/** Standing or sitting at a place. */
export function standing(ground: Ground, place: Place): Start {
  const stop = stopAt(ground, place);
  return startAt(stop, [stop]);
}

/** The tiles of the shortest way, without the first one. */
function search(from: GroundTile, goal: GroundTile): GroundTile[] | null {
  const cameFrom = new Map<GroundTile, GroundTile | null>([[from, null]]);
  for (const tile of cameFrom.keys()) {
    if (tile === goal) {
      const way: GroundTile[] = [];
      for (let at: GroundTile | null = tile; at && at !== from; at = cameFrom.get(at) ?? null) way.unshift(at);
      return way;
    }
    for (const next of tile.next) if (!cameFrom.has(next) && (!next.taken || next === goal)) cameFrom.set(next, tile);
  }
  return null;
}

/** What lies between two stops: the door, when one is in a room and the other isn't, and the corner of a bent way. */
function joined({ stands }: Ground, a: Stop, b: Stop): Stop[] {
  const [one, two] = [a.tile?.home, b.tile?.home];
  if (!a.door && !b.door && a.tile && b.tile && one !== two) {
    const [inside, outside] = one === undefined ? [b, a] : [a, b];
    const block = stands.get(inside.tile?.home ?? null)?.block ?? { c: 0, r: 0 };
    const inLine = (row: number) => moved(block, [PLACES.door[0], row]);
    const way: Stop[] = [
      { ...outside, at: inLine(-0.5) },
      { ...inside, at: inLine(0), door: true },
      { ...inside, at: inLine(0.5) },
    ];
    return [...(inside === b ? way : way.reverse()), b];
  }
  if (a.at[0] === b.at[0] || a.at[1] === b.at[1]) return [b];
  const at: Point = [a.at[0], b.at[1]];
  return [
    {
      at,
      layers: bothOf(a.layers, b.layers),
      tile: [a, b].find(({ tile }) => tile && nameOf(tile.at) === nameOf(at))?.tile,
    },
    b,
  ];
}

const apart = (a: Point, b: Point) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
const lengthOf = (stops: readonly Stop[]) =>
  stops.slice(1).reduce((sum, stop, i) => sum + apart(stops[i]?.at ?? stop.at, stop.at), 0);

const headingOf = ({ from, to }: Pick<Leg, "from" | "to">) =>
  `${Math.sign(Math.round((to[0] - from[0]) * 1e6))},${Math.sign(Math.round((to[1] - from[1]) * 1e6))}`;

/** The pieces between the stops, joined where they go straight on, and changing the layer as seldom as they can. */
function actsOf(stops: readonly Stop[], msPerTile: number): Act[] {
  const acts: Act[] = [];
  let layers: Layers = { lo: 0, hi: 0 };
  let start = 0;
  for (const [i, b] of stops.entries()) {
    const a = stops[i - 1];
    if (!a) continue;
    const here = bothOf(a.layers, b.layers);
    const still = { lo: Math.max(layers.lo, here.lo), hi: Math.min(layers.hi, here.hi) };
    let act = acts.at(-1);
    if (act && still.lo < still.hi) layers = still;
    else {
      layers = here;
      act = { z: 0, ms: 0, start, legs: [] };
      acts.push(act);
    }
    act.z = layerOf(layers);
    const ms = apart(a.at, b.at) * msPerTile;
    const isInside = a.layers.lo < b.layers.lo;
    const fade = a.door && isInside ? "in" : b.door && !isInside ? "out" : undefined;
    const last = act.legs.at(-1);
    if (last && !fade && headingOf(last) === headingOf({ from: a.at, to: b.at })) {
      last.to = b.at;
      last.ms += ms;
    } else act.legs.push({ from: a.at, to: b.at, ms, start: act.ms, ...(fade && { fade }) });
    act.ms += ms;
    start += ms;
  }
  return acts;
}

/** The shortest walk to a place, or null when no way leads there. */
export function walkTo(ground: Ground, { from, via }: Pick<Start, "from" | "via">, place: Place): Walk | null {
  const goal = stopAt(ground, place);
  const ways = via.flatMap((first) => {
    const tiles = first.tile && goal.tile && search(first.tile, goal.tile);
    if (!tiles) return [];
    const through: Stop[] = [
      first,
      ...tiles.slice(0, -1).map((tile) => ({ at: tile.at, layers: tile.layers, tile })),
      goal,
    ];
    const stops = [from];
    for (const stop of through) stops.push(...joined(ground, stops.at(-1) ?? from, stop));
    return [stops.filter((stop, i) => i === 0 || apart(stops[i - 1]?.at ?? stop.at, stop.at) > 1e-9)];
  });
  const [stops] = ways.sort((a, b) => lengthOf(a) - lengthOf(b));
  if (!stops) return null;
  const tiles = lengthOf(stops);
  const ms = Math.min(LONGEST_MS, (tiles / TILES_A_SECOND) * 1000);
  return { stops, acts: actsOf(stops, tiles === 0 ? 0 : ms / tiles), tiles, ms };
}

/** Where a figure is on its walk after so many milliseconds. */
export function whereOn({ stops, tiles, ms }: Walk, elapsed: number): Start {
  let left = ms === 0 ? tiles : (Math.max(0, elapsed) / ms) * tiles;
  for (const [i, b] of stops.entries()) {
    const a = stops[i - 1];
    if (!a) continue;
    const long = apart(a.at, b.at);
    if (left < long) {
      const part = left / long;
      const at: Point = [a.at[0] + (b.at[0] - a.at[0]) * part, a.at[1] + (b.at[1] - a.at[1]) * part];
      return startAt({ at, layers: bothOf(a.layers, b.layers) }, [a, b]);
    }
    left -= long;
  }
  const end = stops.at(-1);
  if (!end) throw new Error("a walk without a stop");
  return startAt(end, [end]);
}
