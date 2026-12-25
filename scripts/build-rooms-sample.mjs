// Puts the baked sheets and the frame table into design/rooms/sample.template.html and writes design/rooms/sample.html,
// one page that asks the network for nothing. The page is a drawing to judge, not a part of the board.
import { readFileSync, writeFileSync } from "node:fs";
import { POSES, STANDS_AT } from "../web/src/rooms/art/body.ts";
import { FRAMES, SHEET } from "../web/src/rooms/art/frames.ts";
import { PLACES } from "../web/src/rooms/art/room.ts";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url));
const sheet = (time) => `data:image/png;base64,${read(`web/src/assets/rooms/${time}.png`).toString("base64")}`;

const data = { SHEET, FRAMES, ROOM: FRAMES["room/shell"], PLACES, STANDS_AT, POSES: POSES.map(({ name }) => name) };
const page = read("design/rooms/sample.template.html")
  .toString()
  .replace("__DAY__", sheet("day"))
  .replace("__NIGHT__", sheet("night"))
  .replace("__DATA__", JSON.stringify(data));

writeFileSync(new URL("../design/rooms/sample.html", import.meta.url), page);
console.log(`design/rooms/sample.html, ${page.length} bytes`);
