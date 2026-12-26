// Bakes the text grids of web/src/rooms/art/ into one PNG sheet for day, one for night and the frame table.
// Run it with `npm run bake:rooms` after changing a grid or a colour, and commit what it writes.
import { mkdirSync, writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";
import "./art-imports.mjs";

const { POSES, STANDS_AT } = await import("../web/src/rooms/art/body.ts");
const { CAST: looks } = await import("../web/src/rooms/art/cast/index.ts");
const { checkCharacter, checkFrame, checkPalette } = await import("../web/src/rooms/art/checks.ts");
const { allFrames, characterFrames, posesOf } = await import("../web/src/rooms/art/compose.ts");
const { PALETTE } = await import("../web/src/rooms/art/palette.ts");
const { PROPS } = await import("../web/src/rooms/art/props.ts");
const { SHELL } = await import("../web/src/rooms/art/room.ts");
const { FURNITURE } = await import("../web/src/rooms/art/furniture.ts");
const { LOUNGE_SHELL } = await import("../web/src/rooms/art/lounge.ts");

const ART = new URL("../web/src/rooms/art/", import.meta.url);
const SHEETS = new URL("../web/src/assets/rooms/", import.meta.url);
const GAP = 1;

const frames = allFrames({
  shells: [SHELL, LOUNGE_SHELL],
  props: [...PROPS, ...FURNITURE],
  poses: POSES,
  looks,
  standsAt: STANDS_AT,
});

const problems = [
  ...checkPalette(PALETTE),
  ...frames.flatMap((frame) => checkFrame(frame, PALETTE)),
  ...looks.flatMap((look) => {
    const figures = characterFrames(POSES, look, STANDS_AT, { empty: true });
    return checkCharacter(
      look.name,
      posesOf(POSES, look).map((pose, i) => ({ ...pose, grid: figures[i].grid })),
      PALETTE,
    );
  }),
];
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}

// A character's frames stay side by side, so its animation is one strip that slides. Everything else fills rows.
const widthOf = ({ grid }) => grid[0].length;
const heightOf = ({ grid }) => grid.length;
const strips = looks.map(({ name }) => frames.filter((frame) => frame.name.startsWith(`${name}/`)));
const things = frames.filter((frame) => !strips.flat().includes(frame));
const sheetWidth = Math.max(...strips.map((strip) => strip.reduce((sum, frame) => sum + widthOf(frame), 0)));
const placed = [];
let top = 0;
for (const strip of strips) {
  let left = 0;
  for (const frame of strip) {
    placed.push({ frame, x: left, y: top });
    left += widthOf(frame);
  }
  top += Math.max(...strip.map(heightOf)) + GAP;
}
const isFree = (x, y, width, height) =>
  placed.every(
    (other) =>
      x >= other.x + widthOf(other.frame) + GAP ||
      other.x >= x + width + GAP ||
      y >= other.y + heightOf(other.frame) + GAP ||
      other.y >= y + height + GAP,
  );
for (const frame of things.toSorted((a, b) => heightOf(b) - heightOf(a) || (a.name < b.name ? -1 : 1))) {
  let [x, y] = [0, top];
  while (!isFree(x, y, widthOf(frame), heightOf(frame))) {
    if (++x + widthOf(frame) > sheetWidth) [x, y] = [0, y + 1];
  }
  placed.push({ frame, x, y });
}
const sheetHeight = Math.max(...placed.map(({ frame, y }) => y + heightOf(frame)));

const keys = Object.keys(PALETTE);
const pixels = Buffer.alloc((sheetWidth + 1) * sheetHeight);
for (const { frame, x, y } of placed) {
  frame.grid.forEach((row, dy) => {
    [...row].forEach((key, dx) => {
      // Each row of a PNG starts with a filter byte, left at 0 for "none".
      pixels[(y + dy) * (sheetWidth + 1) + 1 + x + dx] = keys.indexOf(key) + 1;
    });
  });
}
const data = deflateSync(pixels, { level: 9, memLevel: 9 });

function chunk(type, body) {
  const typed = Buffer.concat([Buffer.from(type, "latin1"), body]);
  const [length, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
  length.writeUInt32BE(body.length);
  sum.writeUInt32BE(crc32(typed));
  return Buffer.concat([length, typed, sum]);
}

function png(time) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(sheetWidth, 0);
  header.writeUInt32BE(sheetHeight, 4);
  header.set([8, 3, 0, 0, 0], 8);
  const colours = [
    Buffer.alloc(4),
    ...keys.map((key) => Buffer.from(PALETTE[key][time].slice(1).padEnd(8, "f"), "hex")),
  ];
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("PLTE", Buffer.concat(colours.map((colour) => colour.subarray(0, 3)))),
    chunk("tRNS", Buffer.concat(colours.map((colour) => colour.subarray(3)))),
    chunk("IDAT", data),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const table = placed.map(
  ({ frame, x, y }) =>
    `  "${frame.name}": { x: ${x}, y: ${y}, w: ${widthOf(frame)}, h: ${heightOf(frame)}, ax: ${frame.anchor[0]}, ay: ${frame.anchor[1]} },\n`,
);
mkdirSync(SHEETS, { recursive: true });
for (const time of ["day", "night"]) writeFileSync(new URL(`${time}.png`, SHEETS), png(time));
writeFileSync(
  new URL("frames.ts", ART),
  `// Written by scripts/bake-rooms.mjs. Change a grid and run \`npm run bake:rooms\`.
export const SHEET = { w: ${sheetWidth}, h: ${sheetHeight} } as const;

export const FRAMES = {
${table.join("")}} as const;
`,
);
console.log(
  `${placed.length} frames on ${sheetWidth}x${sheetHeight}, ${png("day").length + png("night").length} bytes`,
);
