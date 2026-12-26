import type { Drawing } from "../types";

const GRID = `
.........KKKK.......................
.......KKCCCCKK.....................
.....KKCCCCCCCCKK...................
....KCCCCCCCCCCCCKK.................
...KLCCCCCCCCCCCCCCKK...............
...KLLLCCCCCCCCCCCCCCKK.............
....KLLLLCCCCCCCCCCCCCCKK...........
....KKKLLLLCCCCCCCCCCCCCCKK.........
....KrrKKLLLLCCCCCCCCCCCCCCKK.......
...KrrrrCKKLLLLCCCCCCCCCCCCCCKK.....
..KrrrrrCCCKKLLLLCCCCCCCCCCCCCCKK...
..KrrrrCCCCCrKKLLLLCCCCCCCCCCCCCCKK.
.KrrrrrCCCCCrrrKKLLLLCCCCCCCCCCCCCCK
.KrrrrCCCCCrrrrrCKKLLLLCCCCCCCCCCllK
KrrrrCCCCCCrrrrrCCCKKLLLLCCCCCCllllK
KrrrrCCCCCrrrrrCCCCCrKKLLLLCCllllKK.
KRRrCCCCCrrrrrrCCCCCrrrKKLLLlllKKlK.
KRRRVCCCCrrrrrCCCCCrrrrrCKKLlKKlllK.
.KRRVVVCrrrrrCCCCCCrrrrrCCCKKlllllK.
..KKVVVVRrrrrCCCCCrrrrrCCCCCllllllK.
....KKVVRRRrCCCCCrrrrrrCCCCRllllllK.
....KLKKRRRRVCCCCrrrrrCCCCCRllllllK.
....KLKPKKRRVVVCrrrrrCCCCCRRllllllK.
....KLKQPKKKVVVVRrrrrCCCCRRRllllllK.
....KLKQQKKKKKVVRRRrCCCCCRRRllllllK.
....KLKQQKiiKKKKRRRRVCCCRRRRllllllK.
....KLKQQKiiiiKPKKRRVVVCRRRRllllllK.
....KLKQQKLLCiKQPPKKVVVRRRRKllllllK.
....KLKnQKLliLKQQQKPKKVRRKKLllllllK.
....KLKKnnKKLlKQQQKQPKKKKPPLllllllK.
....KlLLKKnnKKKQQQKQQKrRKPPLllllllK.
....KlllLLKKnnKQQQKQKrrRKPPLllllllK.
....KllLllLLKKnnQQKQKrrRKQPLllllllK.
....KllLLLllLLKKnnKQKrrRRKQLllllllK.
....KllLllLLllLLKKKnQKRRRKQLllllllK.
....KKllLLllLLllLLKKnnKKRKQLllllllK.
.....KKKllLLllLLllLLKKnnKQQLllllllK.
......KKKKllLLlLllllLLKKnnQLllllllK.
........KKKKllLLllLLllLLKKnLllllllK.
..........KKKKllllLlLLllLLKLllllllK.
............KKKKllLLllLLllLLllllllK.
..............KKKKllLLllLLllllllllK.
................KKKKllLLllLlllllllK.
..................KKKKllLLLlllllllK.
....................KKKKllLlllllllK.
......................KKKKllllllKK..
........................KKKKllKK....
..........................KKKK......
`
  .trim()
  .split("\n");

/** presentation-sites's object: a shop window with an awning. */
export const SHOP_WINDOW: Drawing = { grid: GRID, anchor: [20, 40] };
