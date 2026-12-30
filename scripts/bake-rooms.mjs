// Bakes the text grids into two PNG sheets for day, two for night and the frame tables. The first sheet is what the page
// opens with, the second one the scenes of the people at work. The people, the colours and the checks are the sprites
// library's copy, the rooms and the objects are those of web/src/rooms/art/.
// Run it with `npm run bake:rooms` after changing a grid or vendoring the library, and commit what it writes.
import { mkdirSync, writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";
import { format, resolveConfig } from "prettier";
import {
  characterFrames,
  checkCharacter,
  checkFrame,
  checkPalette,
  PALETTE,
  POSES,
  posesOf,
  repertoireOf,
  STANDS_AT,
} from "../web/vendor/sprites/sprites.js";
import "./art-imports.mjs";

const { allFrames } = await import("../web/src/rooms/art/compose.ts");
const { LOOKS: looks, workFrames } = await import("../web/src/rooms/art/looks.ts");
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

const workRows = looks.map(workFrames);

const problems = [
  ...checkPalette(PALETTE),
  ...[...frames, ...workRows.flat()].flatMap((frame) => checkFrame(frame, PALETTE)),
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

const widthOf = ({ grid }) => grid[0].length;
const heightOf = ({ grid }) => grid.length;

/** A character's frames stay side by side, so its animation is one strip that slides. Each gets as much room as `cell`. */
function rowsOf(strips, cell = widthOf) {
  const placed = [];
  let top = 0;
  for (const strip of strips) {
    let left = 0;
    for (const frame of strip) {
      placed.push({ frame, x: left, y: top });
      left += cell(frame, strip);
    }
    top += Math.max(...strip.map(heightOf)) + GAP;
  }
  return { placed, width: Math.max(...placed.map(({ frame, x }) => x + widthOf(frame))), top };
}

/** Fills the rows under the people with everything else, the tallest first. */
function fill({ placed, width, top }, things) {
  const isFree = (x, y, w, h) =>
    placed.every(
      (other) =>
        x >= other.x + widthOf(other.frame) + GAP ||
        other.x >= x + w + GAP ||
        y >= other.y + heightOf(other.frame) + GAP ||
        other.y >= y + h + GAP,
    );
  for (const frame of things.toSorted((a, b) => heightOf(b) - heightOf(a) || (a.name < b.name ? -1 : 1))) {
    let [x, y] = [0, top];
    while (!isFree(x, y, widthOf(frame), heightOf(frame))) {
      if (++x + widthOf(frame) > width) [x, y] = [0, y + 1];
    }
    placed.push({ frame, x, y });
  }
}

const keys = Object.keys(PALETTE);

function chunk(type, body) {
  const typed = Buffer.concat([Buffer.from(type, "latin1"), body]);
  const [length, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
  length.writeUInt32BE(body.length);
  sum.writeUInt32BE(crc32(typed));
  return Buffer.concat([length, typed, sum]);
}

/** Writes a sheet for the day and one for the night, and gives their size as text. */
function sheet(prefix, { placed, width }) {
  const height = Math.max(...placed.map(({ frame, y }) => y + heightOf(frame)));
  const pixels = Buffer.alloc((width + 1) * height);
  for (const { frame, x, y } of placed) {
    frame.grid.forEach((row, dy) => {
      [...row].forEach((key, dx) => {
        // Each row of a PNG starts with a filter byte, left at 0 for "none".
        pixels[(y + dy) * (width + 1) + 1 + x + dx] = keys.indexOf(key) + 1;
      });
    });
  }
  const data = deflateSync(pixels, { level: 9, memLevel: 9 });
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 3, 0, 0, 0], 8);
  mkdirSync(SHEETS, { recursive: true });
  for (const time of ["day", "night"]) {
    const colours = [
      Buffer.alloc(4),
      ...keys.map((key) => Buffer.from(PALETTE[key][time].slice(1).padEnd(8, "f"), "hex")),
    ];
    const png = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk("IHDR", header),
      chunk("PLTE", Buffer.concat(colours.map((colour) => colour.subarray(0, 3)))),
      chunk("tRNS", Buffer.concat(colours.map((colour) => colour.subarray(3)))),
      chunk("IDAT", data),
      chunk("IEND", Buffer.alloc(0)),
    ]);
    writeFileSync(new URL(`${prefix}${time}.png`, SHEETS), png);
    console.log(`${prefix}${time}.png: ${placed.length} frames on ${width}x${height}, ${png.length} bytes`);
  }
  return `{ w: ${width}, h: ${height} }`;
}

const isIn = (name) => (frame) => frame.name.startsWith(`${name}/`);
const people = rowsOf(looks.map(({ name }) => frames.filter(isIn(name))));
fill(
  people,
  frames.filter((frame) => !looks.some(({ name }) => isIn(name)(frame))),
);
const size = sheet("", people);
const table = people.placed.map(
  ({ frame, x, y }) =>
    `"${frame.name}": { x: ${x}, y: ${y}, w: ${widthOf(frame)}, h: ${heightOf(frame)}, ax: ${frame.anchor[0]}, ay: ${frame.anchor[1]} },\n`,
);

// One cell for all of a row, as wide as its widest picture: the figure's frame can't change its width with the picture.
const wideOf = (row) => Math.max(...row.map(widthOf));
const work = rowsOf(workRows, (_, row) => wideOf(row));
const workSize = sheet("work-", work);
const workTable = looks.map(({ name }, i) => {
  const poses = workRows[i].map((frame) => frame.name.slice(name.length + 1)).join(" ");
  const { y } = work.placed.find(({ frame }) => frame === workRows[i][0]);
  return [name, { y, wide: wideOf(workRows[i]), poses }];
});
const repertoires = looks.map((look) => [look.name, repertoireOf(look)]);
const written = (rows) => JSON.stringify(Object.fromEntries(rows));

const target = new URL("frames.ts", ART);
const text = `// Written by scripts/bake-rooms.mjs. Change a grid and run \`npm run bake:rooms\`.
import type { Repertoire } from "../../../vendor/sprites/sprites.js";

export const SHEET = ${size} as const;

export const FRAMES = {
${table.join("")}} as const;

/** The second sheet has a row for each character at work: its poses in this order, each in a cell \`wide\` pixels across. */
export const WORK_SHEET = ${workSize} as const;

export const WORK_ROWS = ${written(workTable)};

/** What each of them does: its gesture, the scenes of its trade, and the three that everybody has. */
export const REPERTOIRES = ${written(repertoires)} satisfies Record<string, Repertoire>;
`;
const options = await resolveConfig(target);
writeFileSync(target, await format(text, { ...options, parser: "typescript" }));
