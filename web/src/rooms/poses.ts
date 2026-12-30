import type { Repertoire, Step } from "../../vendor/sprites/sprites.js";
import { FRAMES, REPERTOIRES, SHEET, WORK_ROWS, WORK_SHEET } from "./art/frames";
import { AGENTS, type Character, type Figure } from "./figures";
import type { Act, Leg } from "./ways";

/** Pictures held one after the other, in a loop, each with its time in ms. One picture alone doesn't move. */
export type Cycle = readonly Step[];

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

/** Now and then a drink, now and then a page. */
const SEATED: Cycle = [
  ["sit", 6000],
  ["mug1", 450],
  ["mug2", 900],
  ["mug1", 450],
  ["sit", 7500],
  ["page1", 2600],
  ["page2", 350],
  ["page1", 2600],
];

/** The scenes that everybody has beside those of a trade. */
const SHARED = ["gesture", "think", "ask", "cheer"];
/** No scene moves for longer than this, and a rest of at least a second follows each, so a full room isn't busy. */
const LONGEST_SCENE_MS = 2000;
const REST_MS = 1000;
/** How long a loop is at least. The rests fill what the scenes leave of it. */
const LOOP_MS = 22_000;

export const lengthOf = (cycle: Cycle) => cycle.reduce((sum, [, ms]) => sum + ms, 0);

const stepsIn = (repertoire: Repertoire, name: string): Cycle =>
  repertoire.find((scene) => scene.name === name)?.steps ?? [];

const tradeIn = (repertoire: Repertoire) => repertoire.filter(({ name }) => !SHARED.includes(name));

/** A scene up to where it has moved for two seconds, without the rest at its end. A picture held for a second rests. */
function cut(steps: Cycle): Cycle {
  const kept: Step[] = [];
  let moved = 0;
  for (const step of steps) {
    moved = step[1] < REST_MS ? moved + step[1] : 0;
    if (moved > LONGEST_SCENE_MS) break;
    kept.push(step);
  }
  return kept.at(-1)?.[0] === "stand" ? kept.slice(0, -1) : kept;
}

/**
 * What a character does at work, over and over: it thinks, then plays each scene of its trade with its gesture after it,
 * and rests on `stand` after each of them. Without a trade the gesture is all.
 */
export function loopOf(repertoire: Repertoire): Cycle {
  const gesture = stepsIn(repertoire, "gesture");
  const trade = tradeIn(repertoire);
  if (trade.length === 0) return gesture;
  const played = [stepsIn(repertoire, "think"), ...trade.flatMap(({ steps }) => [steps, gesture])].map(cut);
  const rest = Math.max(REST_MS, Math.ceil((LOOP_MS - lengthOf(played.flat())) / played.length));
  return played.flatMap((steps) => [...steps, ["stand", rest] as const]);
}

/** The first sheet comes with the page. The one with the scenes comes after it. */
export type SheetName = "first" | "work";

/** What a figure that doesn't walk plays, and the picture that it holds when nothing moves. */
export interface Play {
  sheet: SheetName;
  /** The width of the character's pictures there, in art pixels, when it isn't everybody's 32. */
  wide?: number | undefined;
  cycle: Cycle;
  still: string;
  /** Played one time. The last picture stays. */
  once?: true;
}

function scenesOf(character: Character) {
  const repertoire: Repertoire = REPERTOIRES[character];
  const { wide } = WORK_ROWS[character];
  const scene = (cycle: Cycle, still = cycle[0]?.[0] ?? "stand"): Play => ({ sheet: "work", wide, cycle, still });
  const [first] = tradeIn(repertoire);
  return {
    // The loop begins with a thought, which shows nobody's trade.
    work: scene(loopOf(repertoire), first?.steps[0]?.[0] ?? "work1"),
    ask: scene(stepsIn(repertoire, "ask")),
    cheer: { ...scene(stepsIn(repertoire, "cheer")), once: true } satisfies Play,
  };
}

const SCENES = new Map([...AGENTS, "helper" as const].map((character) => [character, scenesOf(character)]));

const AT_DESK: Play = { sheet: "first", cycle: SEATED, still: "sit" };
const ASLEEP: Play = { sheet: "first", cycle: [["asleep", 1]], still: "asleep" };
const STANDING: Play = { sheet: "first", cycle: [["stand", 1]], still: "stand" };

/** Until the pictures of the scenes are there, somebody at work stands. */
export function playOf(
  { asleep, asking, character, place }: Figure,
  { hasScenes, isCheering }: { hasScenes: boolean; isCheering: boolean },
): Play {
  const scenes = hasScenes ? SCENES.get(character) : undefined;
  if (isCheering && scenes) return scenes.cheer;
  if (asleep) return ASLEEP;
  if (place.at === "desk") return AT_DESK;
  if (!scenes) return STANDING;
  return asking ? scenes.ask : scenes.work;
}

/** The longest cheer of all, in ms. */
export const CHEER_MS = Math.max(...[...SCENES.values()].map(({ cheer }) => lengthOf(cheer.cycle)));

/**
 * Where in its loop a figure begins, in ms. The same id always begins at the same point. The last step sets ids far
 * apart that follow each other, such as those of two visits.
 */
export const phaseOf = (id: string) =>
  ([...id].reduce((sum, letter) => (sum * 31 + (letter.codePointAt(0) ?? 0)) % 20_011, 7) * 12_367) % 20_011;

/** How a figure steps on a leg: down the screen toward the viewer, up it away. To the left it is turned round. */
export function stepsOn({ from, to }: Pick<Leg, "from" | "to">): { cycle: Cycle; turned: boolean } {
  const [column, row] = [to[0] - from[0], to[1] - from[1]];
  return { cycle: column + row > 0 ? TOWARD : AWAY, turned: row > 0 || column < 0 };
}

/** The steps of an act, one after the other, each with its time in ms from the start of the act. */
export function stepsOf({ legs }: Act, tilesPerSecond: number): { pose: string; at: number }[] {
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

export const sizeOf = (sheet: SheetName) => (sheet === "work" ? WORK_SHEET : SHEET);

/** A character's pictures lie side by side in one row of a sheet, `stand` first. */
export function rowOf(character: Character, sheet: SheetName): number {
  return (sheet === "work" ? WORK_ROWS[character] : FRAMES[`${character}/stand`]).y;
}

/** How far to move the row to show a pose, in art pixels. A pose that isn't there shows as `stand`. */
export function shiftOf(character: Character, pose: string, sheet: SheetName): number {
  if (sheet === "work") {
    const { wide, poses } = WORK_ROWS[character];
    return -wide * Math.max(0, poses.split(" ").indexOf(pose));
  }
  const frames: Readonly<Record<string, { x: number }>> = FRAMES;
  return -(frames[`${character}/${pose}`] ?? FRAMES[`${character}/stand`]).x;
}
