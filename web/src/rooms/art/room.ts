import type { Placement, Point } from "./types";

/** Tiles along each back wall. */
const SIZE = 6;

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

/** The window's light on the planks. The lines between planks stay as they are. */
const SUNLIGHT = `
...........................pppp..........................
.........................pppppppp........................
.......................pppppppppppp......................
.......................pppppppppppppp....................
...................pppp..pppppppppppppp..................
.................pppppppp..pppppppppppppp................
................ppppppppppp..ppppppppppppp...............
..................ppppppppppp..ppppppppp...pp............
...........pppp.....ppppppppppp..ppppp...pppppp..........
.........pppppppp.....ppppppppppp..p...pppppppppp........
.......pppppppppppp.....pppppppppp...pppppppppppppp......
.......pppppppppppppp.....pppppp...pp..pppppppppppppp....
...pppp..pppppppppppppp.....pp...pppppp..pppppppppppppp..
.pppppppp..pppppppppppppp......pppppppppp..pppppppppppppp
ppppppppppp..ppppppppppppp......ppppppppppp..ppppppppppp.
..ppppppppppp..ppppppppp...pp.....ppppppppppp..ppppppp...
....ppppppppppp..ppppp...pppppp.....ppppppppppp..ppp.....
......ppppppppppp..p...pppppppppp.....ppppppppppp........
........pppppppppp...pppppppppppppp.....pppppppp.........
..........pppppp...pp..pppppppppppppp.....pppp...........
............pp...pppppp..pppppppppppppp..................
...............pppppppppp..pppppppppppppp................
................ppppppppppp..ppppppppppp.................
..................ppppppppppp..ppppppp...................
....................ppppppppppp..ppp.....................
......................ppppppppppp........................
........................pppppppp.........................
..........................pppp...........................
`
  .trim()
  .split("\n");

/** The lamp on the planks, in two steps. By day these are the plain floor colour. */
const LAMPLIGHT = `
......................................OO..............................
....................................OOOOOO..OO........................
..................................OOOOOOOOOO..OOOO....................
................................OOOOOOOOOOOOOO..OOOOO.................
..............................OO..OOOOOOOOOOOOOO..OOOOOO..............
............................OOOOOO..OOOOOOOOOOOOOO..OOOOOO............
..........................OOOOOOOOOO..OOOOOOOOOOOOOO..OOOOOO..........
........................oooooooooooooo..OOOOOOOOOOOOOO..OOOOOO........
......................oo..oooooooooooooo..ooOOOOOOOOOOOO..OOOOO.......
....................oooooo..oooooooooooooo..oooOOOOOOOOOOO..OOOO......
..................oooooooooo..oooooooooooooo..oooOOOOOOOOOOO..OOO.....
................oooooooooooooo..oooooooooooooo..oooOOOOOOOOOOO..OO....
..............oo..oooooooooooooo..oooooooooooooo..ooOOOOOOOOOOOO..O...
............oooooo..oooooooooooooo..oooooooooooooo..oOOOOOOOOOOOOO....
..........oooooooooo..oooooooooooooo..oooooooooooooo..OOOOOOOOOOOOOO..
........oooooooooooooo..oooooooooooooo..oooooooooooooo..OOOOOOOOOOOOO.
......oo..oooooooooooooo..oooooooooooooo..oooooooooooooO..OOOOOOOOOOO.
....Oooooo..oooooooooooooo..oooooooooooooo..ooooooooooooOO..OOOOOOOOOO
..OOoooooooo..oooooooooooooo..oooooooooooooo..ooooooooooOOOO..OOOOOOOO
OOOOoooooooooo..oooooooooooooo..oooooooooooooo..ooooooooOOOOOO..OOOOOO
..OOoooooooooooo..oooooooooooooo..oooooooooooooo..ooooooOOOOOOOO..OOOO
....oooooooooooooo..oooooooooooooo..oooooooooooooo..ooooOOOOOOOOOO..OO
......oooooooooooooo..oooooooooooooo..oooooooooooooo..ooOOOOOOOOOOOO..
........oooooooooooooo..oooooooooooooo..oooooooooooooo..OOOOOOOOOOOOO.
..........oooooooooooooo..oooooooooooooo..ooooooooooooOO..OOOOOOOOOOO.
............oooooooooooooo..oooooooooooooo..oooooooooOOOOO..OOOOOOOO..
..............oooooooooooooo..oooooooooooooo..ooooooOOOOOOOO..OOOOO...
................oooooooooooooo..oooooooooooooo..oooOOOOOOOOOOO..OOO...
..................oooooooooooooo..oooooooooooooo..OOOOOOOOOOOOOO......
....................oooooooooooooo..oooooooooooOOO..OOOOOOOOOOOO......
......................oooooooooooooo..ooooooOOOOOOOO..OOOOOOOOO.......
........................oooooooooooooo..oOOOOOOOOOOOOO..OOOOOO........
..........................OoooooooOOOOOO..OOOOOOOOOOOOOO..OO..........
............................OOOOOOOOOOOOOO..OOOOOOOOOOOOOO............
..............................OOOOOOOOOOOOOO..OOOOOOOOOO..............
................................OOOOOOOOOOOOOO..OOOOOO................
..................................OOOOOOOOOOOOOO..O...................
....................................OOOOOOOOOOO.......................
......................................OOOO............................
`
  .trim()
  .split("\n");

/** The lamp on the wall behind it. By day this is the plain wall colour. */
const LAMP_ON_WALL = `
.................................ee....
...............................eeeeee..
.............................eeeeeeee..
...........................eeeeeeeeeeee
.........................eeeeeeeeeeeeee
.......................eeeeeeeeeeeeeeee
.....................eeeeeeeeeeeeeeeeee
...................eeeeeeeeeeeeeeeeeeee
.................eeeeeeeeeeeeeeeeeeeeee
...............eeeeeeeeeeeeeeeeeeeeeeee
.............eeeeeeeeeeeeeeeeeeeeeeeeee
...........eeeeeeeeeeeeeeeeeeeeeeeeeeee
.........eeeeeeeeeeeeeeeeeeeeeeeeeeeeee
.......eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
.....eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee..
...eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee..
.eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee..
eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee..
eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee....
eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee....
eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee....
eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee......
eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee......
eeeeeeeeeeeeeeeeeeeeeeeeeeeeeee........
eeeeeeeeeeeeeeeeeeeeeeeeeeeeeee........
eeeeeeeeeeeeeeeeeeeeeeeeeeeee..........
eeeeeeeeeeeeeeeeeeeeeeeeeeeee..........
eeeeeeeeeeeeeeeeeeeeeeeeeee............
eeeeeeeeeeeeeeeeeeeeeeeeeee............
eeeeeeeeeeeeeeeeeeeeeeeee..............
eeeeeeeeeeeeeeeeeeeeeee................
eeeeeeeeeeeeeeeeeeeeeee................
eeeeeeeeeeeeeeeeeeeee..................
eeeeeeeeeeeeeeeeeee....................
eeeeeeeeeeeeeeeee......................
eeeeeeeeeeeeeee........................
eeeeeeeeeeeee..........................
eeeeeeeee..............................
.eeee..................................
`
  .trim()
  .split("\n");

/** Hills and a disc outside: the sun by day, the moon by night. */
const WINDOW = `
..............................K.
............................KKK.
..........................KKCCK.
........................KKCCPCK.
......................KKCCPPPCK.
....................KKCCPPPPPCK.
..................KKCCPPPPPPPCK.
................KKCCPPPPPPPPPCK.
..............KKCCPPPPPPPPPPPCK.
............KKCCCPPPPYYPPPPPPCK.
..........KKCCPCCPPPYYYYPPPPPCK.
........KKCCPPPCCPPPYYYYPPPPPCK.
......KKCCPPPPPCCPPPPYYPPPPPCCK.
....KKCCPPPPPPPCCPPPPPPPPPCCPCK.
..KKCCPPPPPPPPPCCPPPPPPPCCPPQCK.
.KCCPPPPPPPPPPPCCPPPPPCCPPQQQCK.
.KCPPPPPPPPPPPPCCPPPCCPPQQQQQCK.
.KCPPPPPPPPPPPPCCPCCPPQQQQQQQCK.
.KCPPPPPPPPPPPPCCCPPQQQQQQQQQCK.
.KCPPPPPPPPPPPCCCPQQQQQQQQQQQCK.
.KCPPPPPPPPPCCPCCQQQQQQQQQQQQCK.
.KCPPPPPPPCCPPQCCQQQQQQQQQQQQCK.
.KCPPPPPCCPPQQQCCQQQQQQQQQiQiCK.
.KCPPPCCPPQQQQQCCQQQQQQQiiiijCK.
.KCPCCPPQQQQQQQCCQQQQQiiiijjCCCC
.KCCPPQQQQQQQQQCCQQQQQiijjCCCCCC
.KCPQQQQQQQQQQQCCQQQiijjCCCCCCtt
.KCQQQQQQQQQQQQCCQiijjCCCCCCtt..
.KCQQQQQQQQQQQQCCijjCCCCCCtt....
.KCQQQQQQQQQQQiCCjCCCCCCtt......
.KCQQQQQQQiiiijCCCCCCCtt........
.KCQQQQQiiiijjCCCCCCtt..........
.KCQQQQiiijjCCCCCCtt............
.KCQQQiijjCCCCCCtt..............
.KCQiijjCCCCCCtt................
.KCijjCCCCCCtt..................
.KCjCCCCCCtt....................
.KCCCCCCtt......................
.KCCCCtt........................
CCCCtt..........................
CCtt............................
tt..............................
................................
`
  .trim()
  .split("\n");

/** A doorway that stands open. Figures come in and leave through it. */
const DOOR = `
K...................
KKK.................
KnnKK...............
KnnnnKK.............
KnnnnnnKK...........
KnnKKnnnnKK.........
KnnKkKKnnnnKK.......
KnnKkkkKKnnnnKK.....
KnnKkkkkkKKnnnnKK...
KnnKkkkkkkkKKnnnnKK.
KnnKkkkkkkkkkKKnnnnK
KnnKkkkkkkkkkkkKKnnK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKkkkkkkkkkkkkkmmK
KnnKjkkkkkkkkkkkkmmK
KnnKjjjkkkkkkkkkkmmK
KnnKjjjjjkkkkkkkkmmK
KnnKjjjjjjjkkkkkkmmK
.nnKjjjjjjjjjkkkkmmK
...KjjjjjjjjjjjkkmmK
.....jjjjjjjjjjjjmmK
.......jjjjjjjjjjmmK
.........jjjjjjjjmmK
...........jjjjjjmmK
.............jjjjmmK
...............jjmmK
.................mmK
...................K
....................
`
  .trim()
  .split("\n");

const along = Array.from({ length: SIZE }, (_, i) => i);

/** Each part from the room's back corner, in the order it is drawn. */
const PARTS: readonly Placement[] = [
  ...along.flatMap((row) =>
    along.map((column) => {
      const [x, y] = onFloor(column, row);
      return { grid: (column + row) % 2 === 0 ? FLOOR_A : FLOOR_B, at: [x - 16, y] as const };
    }),
  ),
  ...along.map((i) => ({ grid: RIGHT_WALL, at: [16 * i, 8 * i - 43] as const })),
  ...along.map((i) => ({ grid: LEFT_WALL, at: [-16 * (i + 1), 8 * i - 43] as const })),
  ...along.map((i) => ({ grid: LEFT_EDGE, at: [16 * (i - SIZE), 8 * (i + SIZE)] as const })),
  ...along.map((i) => ({ grid: RIGHT_EDGE, at: [16 * i, 8 * (2 * SIZE - i - 1)] as const })),
  { grid: LEFT_END, at: [-100, 6] },
  { grid: RIGHT_END, at: [96, 6] },
  { grid: SUNLIGHT, at: [-44, 17] },
  { grid: LAMPLIGHT, at: [-95, 28] },
  { grid: LAMP_ON_WALL, at: [-96, -8] },
  { grid: WINDOW, at: [-64, -18] },
  { grid: DOOR, at: [68, -1] },
];

/** The floor, the two back walls, the window and the doorway as one picture. */
export const SHELL = {
  name: "room/shell",
  width: 200,
  height: 145,
  /** The floor's back corner. */
  anchor: [100, 43] as Point,
  parts: PARTS,
};

/** Where things stand, in tiles from the back corner: the first number runs along the right wall. */
export const PLACES = {
  shelf: [1.75, 0],
  rug: [1.5, 2.3],
  crate: [3.5, 0.62],
  plant: [0.55, 1.55],
  lamp: [0.75, 5],
  /** The middle of the project's object. */
  object: [2.5, 2.2],
  /** In front of the object's right side, where the first agent works. */
  work: [4, 2.5],
  door: [4.87, 0],
  /** Where the way from the door turns to the object. */
  turn: [4.87, 2.5],
} satisfies Record<string, Point>;
