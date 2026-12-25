import { beforeAll, describe, expect, it } from "vitest";
import dayUrl from "../../assets/rooms/day.png?inline";
import nightUrl from "../../assets/rooms/night.png?inline";
import { POSES, STANDS_AT } from "./body";
import { BUILDER } from "./builder";
import { allFrames } from "./compose";
import { FRAMES, SHEET } from "./frames";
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
  return {
    bytes: file.length,
    width,
    height: view.getUint32(20),
    colourAt: (x, y) => {
      expect(pixels[y * (width + 1)]).toBe(0);
      const index = pixels[y * (width + 1) + 1 + x]!;
      return `#${hex(colours.subarray(index * 3, index * 3 + 3))}${hex([alphas[index]!])}`;
    },
  };
}

const frames = allFrames({ shell: SHELL, props: PROPS, poses: POSES, looks: [BUILDER], standsAt: STANDS_AT });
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

  it("weigh less than 12 KB together", () => {
    expect(sheets.day.bytes + sheets.night.bytes).toBeLessThan(12_000);
  });

  it("keep a character's frames side by side, so a walk is one strip that slides", () => {
    const strip = POSES.map(({ name }) => FRAMES[`brief-builder/${name}` as keyof typeof FRAMES]);
    expect(strip.map(({ x }) => x)).toEqual([0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352]);
    expect(new Set(strip.map(({ y }) => y)).size).toBe(1);
  });
});
