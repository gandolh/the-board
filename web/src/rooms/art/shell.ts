import type { Placement, Point } from "./types";

/** The floor point at a tile corner, from the room's back corner. A tile is 32x16, so the projection is 2:1. */
const onFloor = (column: number, row: number): Point => [(column - row) * 16, (column + row) * 8];

/** One floor tile, 32x16: two planks that run to the lower right. */
const FLOOR_A = `
...............ff...............
.............ffffff.............
...........fffffffffg...........
.........fffffffffgffff.........
.......ffggfffffgffffffff.......
.....ffffffggfgffffffffffff.....
...ffffffffffggffffffffffffff...
.ffffffffffffffggffffffffffffff.
.ggffffffffffffffggffffffffffff.
...ggffffffffffffffggffffffff...
.....ggfffffffffffffgggffff.....
.......ggfffffffffgffffgg.......
.........ggfffffgffffff.........
...........ggfgffffff...........
.............ggffff.............
...............gg...............
`
  .trim()
  .split("\n");

/** The tile between two of the first, with its joints elsewhere. */
const FLOOR_B = `
...............ff...............
.............ffffff.............
...........ffffffffff...........
.........ffffffffffffff.........
.......ffggffffffffffffff.......
.....ffffffggfffffffffffgff.....
...ffffffffffggfffffffgffffff...
.ffffffffffffffggfffgffffffffff.
.ggffffffffffffffggffffffffffff.
...ggffffffffffffffggffffffff...
.....ggffffffffffffffggffff.....
.......ggffffffffffffffgg.......
.........ggffffffffffff.........
...........ggffffffff...........
.............ggffff.............
...............gg...............
`
  .trim()
  .split("\n");

/** One tile of the wall that faces the lower left, 40 pixels high, with the cut edge on top. */
const RIGHT_WALL = `
K...............
TKK.............
TTTKK...........
WTTTTKK.........
WWWTTTTKK.......
WWWWWTTTTKK.....
WWWWWWWTTTTKK...
WWWWWWWWWTTTTKK.
WWWWWWWWWWWTTTTK
WWWWWWWWWWWWWTTT
WWWWWWWWWWWWWWWT
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWW
VWWWWWWWWWWWWWWW
CVVWWWWWWWWWWWWW
CCCVVWWWWWWWWWWW
CCCCCVVWWWWWWWWW
tCCCCCCVVWWWWWWW
.ttCCCCCCVVWWWWW
...ttCCCCCCVVWWW
.....ttCCCCCCVVW
.......ttCCCCCCV
.........ttCCCCC
...........ttCCC
.............ttC
...............t
`
  .trim()
  .split("\n");

/** The same for the wall that faces the lower right, in its own shade. */
const LEFT_WALL = `
...............K
.............KKT
...........KKTTT
.........KKTTTTV
.......KKTTTTVVV
.....KKTTTTVVVVV
...KKTTTTVVVVVVV
.KKTTTTVVVVVVVVV
KTTTTVVVVVVVVVVV
TTTVVVVVVVVVVVVV
TVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVV
VVVVVVVVVVVVVVVt
VVVVVVVVVVVVVttW
VVVVVVVVVVVttWWW
VVVVVVVVVttWWWWW
VVVVVVVttWWWWWWt
VVVVVttWWWWWWtt.
VVVttWWWWWWtt...
VttWWWWWWtt.....
tWWWWWWtt.......
WWWWWtt.........
WWWtt...........
Wtt.............
t...............
`
  .trim()
  .split("\n");

/** The floor's thickness under its lower left edge. */
const LEFT_EDGE = `
n...............
nnn.............
nnnnn...........
nnnnnnn.........
Knnnnnnnn.......
.KKnnnnnnnn.....
...KKnnnnnnnn...
.....KKnnnnnnnn.
.......KKnnnnnnn
.........KKnnnnn
...........KKnnn
.............KKn
...............K
`
  .trim()
  .split("\n");

const RIGHT_EDGE = `
...............m
.............mmm
...........mmmmm
.........mmmmmmm
.......mmmmmmmmK
.....mmmmmmmmKK.
...mmmmmmmmKK...
.mmmmmmmmKK.....
mmmmmmmKK.......
mmmmmKK.........
mmmKK...........
mKK.............
K...............
`
  .trim()
  .split("\n");

/** Where the left wall is cut off at the front. */
const LEFT_END = `
....
KK..
KTKK
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KTTT
KKTT
..KK
....
`
  .trim()
  .split("\n");

const RIGHT_END = `
....
..KK
KKtK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
tttK
ttKK
KK..
....
`
  .trim()
  .split("\n");

const count = (length: number) => Array.from({ length }, (_, i) => i);

/**
 * The floor and the two back walls of a room, from its back corner and in the order they are drawn. `columns` tiles lie
 * along the right wall and `rows` along the left one.
 */
function bareRoom(columns: number, rows: number): Placement[] {
  return [
    ...count(rows).flatMap((row) =>
      count(columns).map((column) => {
        const [x, y] = onFloor(column, row);
        return { grid: (column + row) % 2 === 0 ? FLOOR_A : FLOOR_B, at: [x - 16, y] as const };
      }),
    ),
    ...count(columns).map((i) => ({ grid: RIGHT_WALL, at: [16 * i, 8 * i - 43] as const })),
    ...count(rows).map((i) => ({ grid: LEFT_WALL, at: [-16 * (i + 1), 8 * i - 43] as const })),
    ...count(columns).map((i) => ({ grid: LEFT_EDGE, at: onFloor(i, rows) })),
    ...count(rows).map((i) => ({ grid: RIGHT_EDGE, at: [16 * (columns - i - 1), 8 * (columns + i)] as const })),
    { grid: LEFT_END, at: [-16 * rows - 4, 8 * rows - 42] },
    { grid: RIGHT_END, at: [16 * columns, 8 * columns - 42] },
  ];
}

export interface Shell {
  name: string;
  width: number;
  height: number;
  /** The floor's back corner. */
  anchor: Point;
  parts: readonly Placement[];
}

/** One picture of the empty room with its window, doorway and light, which are given from the back corner. */
export function shellOf(name: string, columns: number, rows: number, parts: readonly Placement[]): Shell {
  return {
    name,
    width: 16 * (columns + rows) + 8,
    height: 8 * (columns + rows) + 49,
    anchor: [16 * rows + 4, 43],
    parts: [...bareRoom(columns, rows), ...parts],
  };
}
