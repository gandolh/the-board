import { beforeAll, describe, expect, it } from "vitest";
import dayUrl from "../../assets/rooms/day.png?inline";
import nightUrl from "../../assets/rooms/night.png?inline";
import { POSES, STANDS_AT } from "./body";
import { CAST } from "./cast";
import { allFrames, posesOf } from "./compose";
import { FRAMES, SHEET } from "./frames";
import { FURNITURE } from "./furniture";
import { LOUNGE_SHELL } from "./lounge";
import { PALETTE } from "./palette";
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
  looks: CAST,
  standsAt: STANDS_AT,
});
let sheets: { day: Picture; night: Picture };

beforeAll(async () => {
  sheets = { day: await readPng(dayUrl), night: await readPng(nightUrl) };
});

describe("the baked sheets (npm run bake:rooms)", () => {
  it("place every drawing in the frame table, at its own size and anchor", () => {
    const expected = frames.map(({ name, grid, anchor }) => [name, grid[0]!.length, grid.length, ...anchor]);
    const table = Object.entries(FRAMES).map(([name, { w, h, ax, ay }]) => [name, w, h, ax, ay]);
    expect(table.toSorted()).toEqual(expected.toSorted());
    expect(SHEET).toEqual({ w: sheets.day.width, h: sheets.day.height });
    expect(SHEET).toEqual({ w: sheets.night.width, h: sheets.night.height });
  });

  it.each(["day", "night"] as const)("hold every grid as it is drawn, in the colours of the %s", (time) => {
    const wrong: string[] = [];
    for (const { name, grid } of frames) {
      const { x, y } = FRAMES[name as keyof typeof FRAMES];
      grid.forEach((row, dy) => {
        [...row].forEach((key, dx) => {
          const drawn = key === "." ? "#00000000" : PALETTE[key]![time].padEnd(9, "f");
          const baked = sheets[time].colourAt(x + dx, y + dy);
          if (baked !== drawn) wrong.push(`${name} at ${dx},${dy}: the sheet has ${baked}, the grid ${drawn}`);
        });
      });
    }
    expect(wrong).toEqual([]);
  });

  // A theme loads one of them beside the page's own 30 KB, and the two together stay under 80.
  it("weigh less than 45 KB each", () => {
    expect(sheets.day.bytes).toBeLessThan(45_000);
    expect(sheets.night.bytes).toBeLessThan(45_000);
  });

  it("give everybody the same 15 frames in one row, in the same places, and work at the end of it", () => {
    const row = (character: string, poses: readonly string[]) =>
      poses.map((pose) => {
        const { x, y } = FRAMES[`${character}/${pose}` as keyof typeof FRAMES];
        return [x, y - FRAMES[`${character}/stand` as keyof typeof FRAMES].y];
      });
    const everybody = "stand toward1 toward2 toward3 toward4 away1 away2 away3 away4 asleep sit mug1 mug2 page1 page2";
    const places = [0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448].map((x) => [x, 0]);
    for (const { name } of CAST) expect(row(name, everybody.split(" "))).toEqual(places);
    const withWork = CAST.filter((look) => posesOf(POSES, look).length > 15).map(({ name }) => name);
    expect(withWork).toEqual([
      "brief-builder",
      "controller",
      "brief-auditor",
      "owner-steps",
      "screen-capturer",
      "design-director",
      "design-sketcher",
      "design-judge",
      "design-critic",
      "comment-sicko",
      "helper",
    ]);
    for (const look of CAST.filter(({ name }) => withWork.includes(name))) {
      const work = posesOf(POSES, look)
        .slice(15)
        .map(({ name }) => name);
      expect(work).toEqual(["work1", "work2", "work3"].slice(0, work.length));
      expect(row(look.name, work)).toEqual([480, 512, 544].slice(0, work.length).map((x) => [x, 0]));
    }
  });
});
