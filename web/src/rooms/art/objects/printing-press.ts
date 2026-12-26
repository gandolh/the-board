import type { Drawing } from "../types";

const GRID = `
..........KK......................
........KKiiKK....................
......KKiiiiiiKK..................
.....KiiiiiiiiiiKK................
.....KiiiiiiiiiiiiKKK.............
.....KjjiiiiiiiiiiKKKK............
.....KjjjjiiiiiiiKHChKKK..........
.....KjjjjjjiiiiiKhhhKiiKK........
......KKjjjjjjiiiiiiiiiiiiKK......
.......KKKjjjjjjiiiiiiiiiiiiKK....
.......KjjKKjjjjjjiiiiiiiiiiiiKK..
.......KjjjkKKjjjjjjiiiiiiiiiiiiK.
.......KjjjkkkKKjjjjjjiiiiiiiiiikK
.......KjjjkkkK.KKjjjjjjiiiiiikkkK
.......KjjjkkkKKKHHhnKjjjjiikkkkkK
.......KjjjkkkKKKnnnnKjjjjjjkkkkkK
.......KjjjkkkKKKHHhnKKKjjjjkkkkK.
.......KjjjkkkKKKnnnnKK.KKjjkkKK..
.......KjjjkkkTKKHHhnKK.KjKKKKkK..
.......KjjjkKKKnnnnnnKKKKjjjkkkK..
...KKK.KjKKKnnnmmHHhnKTTKjjjkkkK..
..KKKKKKKKnnmmmKKKKKKKTTKjjjkkkK..
.KKHChKnnnmmKKKTTTTTTTTTKjjjkkkK..
.KKHhhKmmmKKttttTTTTTTTTKjjjkkkK..
.KKhhhKKKKjkKKttttTTTTTTKjjjkkkK..
..KKKKKKKnnnnCKKttttTTTTkjjjkkkK..
...KKKKnnnnCCCCCKKttttkkkjjjkkkK..
...KKnnnnCCCCttCCCKKttkkKjjjkkkK..
.KKnnnnCCCCVVCCttCCCKKKKKjjjkkkKK.
KnnnnCCCCVVCCVVCCttCCCCCKjjjkkkKnK
KnnnnCCVVCCVVCCVVCCttCCCKjjjkkkKmK
KnnnnnnCCVVCCVVCCVVCCCCVVjjjkkkKmK
.KnnnnnnnCCVVCCVVCCCCVVnnjjjkkkKK.
..KKnnnnnnnCCVVCCCCVVnnnnmjjkkkK..
..KmKKnnnnnnnCCCCVVnnnnmmmjjkkkK..
..KmmdKKnnnnnnnCVnnnnmmmmmjjkkkK..
..KmmddKKKnnnnnnnnnmmmmmKKjjkkkK..
..KmmddK..KKnnnnnmmmmmKKKjjjkkkK..
..KmmddK....KKnnnmmmKK..KjjjkkkK..
..KmmddK......KKnmKK....KjjjkkkK..
...KmdK.......KmKKdK....KjjjkkkK..
....KK........KmmddK....KjjjkkkK..
..............KmmddK....KjjjkkkK..
..............KmmddK.....KjjkkK...
..............KmmddK......KKKK....
..............KmmddK..............
...............KmdK...............
................KK................
`
  .trim()
  .split("\n");

const BUSY = `
ttttttttTTTTTTK
KKttttttttTTTTk
nCKKttttttttkkk
CCCtKKttttttkkk
CVVCCtKKttttkkk
VCCVVCCtKKttkkK
CVVCCVVCCtKKKKK
`
  .trim()
  .split("\n");

/** newspapper's object: a hand press with a printed sheet on its bed. */
export const PRINTING_PRESS: Drawing = { grid: GRID, anchor: [20, 38], busy: { grid: BUSY, at: [10, 24] } };
