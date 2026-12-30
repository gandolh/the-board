import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { build, type Rolldown } from "vite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import dayUrl from "../../assets/rooms/day.png?inline";
import nightUrl from "../../assets/rooms/night.png?inline";
import workDayUrl from "../../assets/rooms/work-day.png?inline";
import workNightUrl from "../../assets/rooms/work-night.png?inline";
import { PALETTE, POSES, posesOf, repertoireOf, STANDS_AT } from "../../../vendor/sprites/sprites.js";
import type { Character } from "../figures";
import { allFrames } from "./compose";
import { FRAMES, REPERTOIRES, SHEET, WORK_ROWS, WORK_SHEET } from "./frames";
import { FURNITURE } from "./furniture";
import { LOOKS, workFrames } from "./looks";
import { LOUNGE_SHELL } from "./lounge";
import { PROPS } from "./props";
import { SHELL } from "./room";

interface Picture {
  bytes: number;
  width: number;
  height: number;
  colourAt: (x: number, y: number) => string;
}

const hex = (bytes: Iterable<number>): string => [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");

/** Reads a PNG of one palette index per byte with no row filter, which is what the bake writes. */
async function readPng(url: string): Promise<Picture> {
  const file = Uint8Array.from(atob(url.slice(url.indexOf(",") + 1)), (char) => char.charCodeAt(0));
  const view = new DataView(file.buffer);
  const chunks = new Map<string, Uint8Array<ArrayBuffer>>();
  for (let at = 8; at < file.length; at += view.getUint32(at) + 12) {
    const type = String.fromCharCode(...file.subarray(at + 4, at + 8));
    chunks.set(type, file.slice(at + 8, at + 8 + view.getUint32(at)));
  }
  const width = view.getUint32(16);
  const inflated = new Blob([chunks.get("IDAT")!]).stream().pipeThrough(new DecompressionStream("deflate"));
  const pixels = new Uint8Array(await new Response(inflated).arrayBuffer());
  const [colours, alphas] = [chunks.get("PLTE")!, chunks.get("tRNS")!];
  const height = view.getUint32(20);
  const filters = Array.from({ length: height }, (_, y) => pixels[y * (width + 1)]);
  expect(new Set(filters)).toEqual(new Set([0]));
  const table = Array.from(alphas, (alpha, i) => `#${hex(colours.subarray(i * 3, i * 3 + 3))}${hex([alpha])}`);
  return {
    bytes: file.length,
    width,
    height,
    colourAt: (x, y) => table[pixels[y * (width + 1) + 1 + x]!]!,
  };
}

const frames = allFrames({
  shells: [SHELL, LOUNGE_SHELL],
  props: [...PROPS, ...FURNITURE],
  poses: POSES,
  looks: LOOKS,
  standsAt: STANDS_AT,
});
const work = LOOKS.flatMap(workFrames);
/** Where the second sheet's rows say that each picture is. */
const inRows: ReadonlyMap<string, { x: number; y: number }> = new Map(
  Object.entries(WORK_ROWS).flatMap(([name, { y, wide, poses }]) =>
    poses.split(" ").map((pose, i) => [`${name}/${pose}`, { x: i * wide, y }] as const),
  ),
);
let sheets: Record<"day" | "night" | "work-day" | "work-night", Picture>;

beforeAll(async () => {
  sheets = {
    day: await readPng(dayUrl),
    night: await readPng(nightUrl),
    "work-day": await readPng(workDayUrl),
    "work-night": await readPng(workNightUrl),
  };
});

describe("the baked sheets (npm run bake:rooms)", () => {
  it("place every drawing in the frame table, at its own size and anchor", () => {
    const expected = frames.map(({ name, grid, anchor }) => [name, grid[0]!.length, grid.length, ...anchor]);
    const table = Object.entries(FRAMES).map(([name, { w, h, ax, ay }]) => [name, w, h, ax, ay]);
    expect(table.toSorted()).toEqual(expected.toSorted());
    expect(SHEET).toEqual({ w: sheets.day.width, h: sheets.day.height });
    expect(SHEET).toEqual({ w: sheets.night.width, h: sheets.night.height });
  });

  it("place every picture of a character at work in its row, each with room for the row's widest one", () => {
    expect([...inRows.keys()]).toEqual(work.map(({ name }) => name));
    for (const { name, grid, anchor } of work) {
      expect([grid.length, ...anchor], name).toEqual([32, 16, 29]);
      expect(grid[0]!.length, name).toBeLessThanOrEqual(WORK_ROWS[name.split("/")[0] as Character].wide);
    }
    expect(new Set(Object.values(WORK_ROWS).map(({ y }) => y)).size).toBe(LOOKS.length);
    expect(WORK_SHEET).toEqual({ w: sheets["work-day"].width, h: sheets["work-day"].height });
    expect(WORK_SHEET).toEqual({ w: sheets["work-night"].width, h: sheets["work-night"].height });
  });

  const onFirst: ReadonlyMap<string, { x: number; y: number }> = new Map(Object.entries(FRAMES));
  it.each([
    { sheet: "day", time: "day", drawn: frames, places: onFirst },
    { sheet: "night", time: "night", drawn: frames, places: onFirst },
    { sheet: "work-day", time: "day", drawn: work, places: inRows },
    { sheet: "work-night", time: "night", drawn: work, places: inRows },
  ] as const)(
    "hold every grid as it is drawn, on $sheet in the colours of the $time",
    ({ sheet, time, drawn, places }) => {
      const wrong: string[] = [];
      for (const { name, grid } of drawn) {
        const { x, y } = places.get(name)!;
        grid.forEach((row, dy) => {
          [...row].forEach((key, dx) => {
            const colour = key === "." ? "#00000000" : PALETTE[key]![time].padEnd(9, "f");
            const baked = sheets[sheet].colourAt(x + dx, y + dy);
            if (baked !== colour) wrong.push(`${name} at ${dx},${dy}: the sheet has ${baked}, the grid ${colour}`);
          });
        });
      }
      expect(wrong).toEqual([]);
    },
  );

  it("weigh less than 45 KB each, and those of the scenes less than 30", () => {
    expect(sheets.day.bytes).toBeLessThan(45_000);
    expect(sheets.night.bytes).toBeLessThan(45_000);
    expect(sheets["work-day"].bytes).toBeLessThan(30_000);
    expect(sheets["work-night"].bytes).toBeLessThan(30_000);
  });

  it("carry each character's repertoire as the library has it", () => {
    expect(REPERTOIRES).toEqual(Object.fromEntries(LOOKS.map((look) => [look.name, repertoireOf(look)])));
  });

  it("give everybody the same 15 frames in one row, in the same places, and work at the end of it", () => {
    const row = (character: string, poses: readonly string[]) =>
      poses.map((pose) => {
        const { x, y } = FRAMES[`${character}/${pose}` as keyof typeof FRAMES];
        return [x, y - FRAMES[`${character}/stand` as keyof typeof FRAMES].y];
      });
    const everybody = "stand toward1 toward2 toward3 toward4 away1 away2 away3 away4 asleep sit mug1 mug2 page1 page2";
    const places = [0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448].map((x) => [x, 0]);
    for (const { name } of LOOKS) expect(row(name, everybody.split(" "))).toEqual(places);
    for (const look of LOOKS) {
      const work = posesOf(POSES, look)
        .slice(15)
        .map(({ name }) => name);
      expect(work).toEqual(["work1", "work2", "work3"].slice(0, Math.max(2, work.length)));
      expect(row(look.name, work)).toEqual([480, 512, 544].slice(0, work.length).map((x) => [x, 0]));
    }
  });
});

describe("the page's first load", () => {
  beforeAll(() => void vi.stubEnv("NODE_ENV", "production"));
  afterAll(() => void vi.unstubAllEnvs());

  // The second sheet comes after the first paint, and the rest of the app is there on every page.
  it("is its own script and the sheet of one theme, under 80 KB gzipped", { timeout: 60_000 }, async () => {
    const root = fileURLToPath(new URL("../../../", import.meta.url));
    const built = (await build({ root, logLevel: "silent", build: { write: false } })) as Rolldown.RolldownOutput;
    const chunks = built.output.filter((file) => file.type === "chunk");
    const page = chunks.find(({ facadeModuleId }) => facadeModuleId?.endsWith("/rooms/RoomsPage.tsx"));
    const app = chunks.find(({ isEntry }) => isEntry);
    if (!page || !app) throw new Error("the build has no chunk for the page, or none for the app");
    const own = chunks.filter(
      ({ fileName }) =>
        fileName === page.fileName ||
        (page.imports.includes(fileName) && ![app.fileName, ...app.imports].includes(fileName)),
    );
    const scripts = own.reduce((sum, { code }) => sum + gzipSync(code).length, 0);
    expect(scripts).toBeGreaterThan(20_000);
    expect(scripts + Math.max(sheets.day.bytes, sheets.night.bytes)).toBeLessThan(80_000);
  });
});
