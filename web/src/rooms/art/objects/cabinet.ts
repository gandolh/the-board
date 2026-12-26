import type { Drawing } from "../types";

const GRID = `
................KK..............
..............KKiiKK............
............KKijjjjiKK..........
..........KKijjjjjjjjiKK........
........KKijjjjjjjjjjjjiKK......
......KKijjjjjjjjjjjjjjjjiKK....
....KKijjjjjjjjjjjjjjjjjjjjiKK..
..KKijjjjjjjjjjjjjjjjjjjjjjjjiKK
..KkkjjjjjjjjjjjjjjjjjjjjjjjjjkK
..KYYkkjjjjjjjjjjjjjjjjjjjjjkkkK
..KYYYYkkjjjjjjjjjjjjjjjjjkkkkkK
..KYYYYYYkkjjjjjjjjjjjjjkkkkkkkK
..KYYRYYYYYkkjjjjjjjjjkkkkkkkkkK
..KYYYYYRRRYYkkjjjjjkkkkkkkkkkkK
...KkYYYYRRYYYYkkjkkkkkkkkkkkkkK
....KksYYRRRYYYYYkkkkkkkkkkkkkkK
....KksSsYYYYYRYYYkkkkkkkkkkkkkK
....KkssSssYYYYYYYkkkkkkkkkkkkkK
....KksSssSSsYYYYYkkkkkkkkkkkkkK
....KkssSssssSsYYskkkkkkkkkkkkkK
....KkssssssssSsssskkkkkkkkkkkkK
....KksssssssSssSSskkkkkkkkkkkkK
....KTkksssSssSsssskkkkkkkkkkkRK
..KKTTrrkkSSssssssskkkkkkkkkkkRK
KKTTTTrrTTkkSsssssskkkkkkkkkkRrK
KiTTTTKTTTTTkkssssskkkkkkkkkRRrK
KjiiTTKTTTTTTTkkssskkkkkkkkRRrrK
KjjjiiTTTTTTTTTTkkskkkkkkkRRrrkK
KKjjjjiiTTRRTTTTTTkkkkkkkkRrrrkK
..KkjjjjiiTTTTTTTTTTkkkkRRrrrkkK
..KjkkjjjjiiTjjTTTkkkkkkRRrrkkkK
..KjjjkkjjjjiiTTkkkkkkRRrrrkkkkK
..KjjjjjkkjjjjiikkkkkkRRrrkkkkkK
..KjjjjjtjkkjjjjkkkkRRrrrrkkkkkK
..KjjjjjtttjkkjjkkkkRRrrkkkkkkkK
..KjjjjjtKKttjkkjkRRrrrrkkkkkkkK
..KjjjjjtKKKtjjjjjRRrrkkkkkkkkkK
..KjjjjjtKKKtjjjjjrrrrkkkkkkkkkK
...KjjjjtKKKtjjjjjrrkkkkkkkkkkkK
...KKjjjjttKtjjjjjrrkkkkkkkkkkKK
.....KKjjjjttjjjjjkkkkkkkkkkKKKK
.......KKjjjjjjjjjkkkkkkkkKKKK..
.........KKjjjjjjjkkkkkkKKKK....
...........KKjjjjjkkkkKKKK......
.............KKjjjkkKKKK........
...............KKjKKKK..........
.................KKK............
`
  .trim()
  .split("\n");

/** game-engine's object: an arcade cabinet, one tile wide, with its screen to the lower left. */
export const CABINET: Drawing = { grid: GRID, anchor: [17, 40] };
