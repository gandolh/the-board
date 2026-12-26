import type { Drawing } from "../types";

const GRID = `
......................KK..........
............KK......KKCCKK........
..........KKCCKK..KKCCCCCCKK......
........KKCCCCCCKKCCCCCCCCCCKK....
.......KCCCCCCCCCCKKCCCCCCCCCCKK..
.......KCCCCCCCCCCCCKKCCCCCCCCCCK.
.......KCKCCCCCCCCCCCCKKCCCCCCCChK
.......KCKKKCCCCCCCCCCCCKKCCCChhhK
.......KCKssKKCCCCCCCCCCCCKChhhhhK
.......KCKsYssKKCCCCCCCCCChKhhhhhK
.......KCKsYYYssKKCCCCCChhhKhhnnhK
.......KCKsYSSYsssKKCChhhhhKnnhhhK
.......KCKssYYYsssssKHhhhhhKhhnnhK
.......KCKssssYssSssKHhhhhhKnnhhhK
.......KCKsssPsssSSsKHhhhhhKhhnnhK
.......KCKsssPPPssSsKHhhhhhKnnhhhK
.......KCKsssPssPPssKHhhhhhKhhhhhK
.......KCHKKssPPPPssKHhhhhhKhhhhK.
.......KhhHHKKssPPssKHhhhhhKhhKK..
.......KKKhhHHKKssssKHhhhhhKKK....
......KHCCKKhhHHKKssKHhhhhhKCCKK..
......KHHHCCKKhhHHKKKHhhhhhKCCCCK.
......KHhhHHCCKKhhLLKHhhhhhKCChhK.
....KKfhHHhhHHCCKKhhhHhhhhKChhhhK.
..KKffCCLhHHhhHHCCKKhhhhKKhhhhhhK.
.KffCChhCChhHHHHHHCCKKKKhhhhhhhhK.
KnfHCCCChhCChhHHKKHHCChhhhhhhhffmK
KnnnHHCCCChhCChhHHKKHhhhhhhhffmmmK
KnnnnnHHCCCChhCChhHHHhhhhhffmmmmmK
KnnnnnnnHHCCCChhCChhHhhhffmmmmmmmK
KnnKnnnnnnHHCCCChhhfhhffmmmmmmKmmK
KnnmKKnnnnnnHHCChhffffmmmmmmKKnmmK
KnnmmKKKnnnnnnHhffffmmmmmmKKKnnmmK
KnnmmK..KKnnnnnnffmmmmmmKK..KnnmmK
KnnmmK....KKnnnnnmmmmmKK....KnnmmK
KnnmmK......KKnnnmmmKK......KnnmmK
KnnmmK........KnnmmK........KnnmmK
KnnmmK........KnnmmK........KnnmmK
.KnmK.........KnnmmK.........KnmK.
..KK..........KnnmmK..........KK..
..............KnnmmK..............
..............KnnmmK..............
..............KnnmmK..............
..............KnnmmK..............
..............KnnmmK..............
...............KnmK...............
................KK................
`
  .trim()
  .split("\n");

const BUSY = `
PssYssSss
PPPsssSSs
PssPPssSs
sPPPPssss
KssPPssss
HKKssssSS
`
  .trim()
  .split("\n");

/** imbatranimOS's object: an old desktop computer with a deep screen, on a small table. */
export const COMPUTER: Drawing = { grid: GRID, anchor: [19, 37], busy: { grid: BUSY, at: [11, 13] } };
