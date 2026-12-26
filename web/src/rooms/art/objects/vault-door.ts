import type { Drawing } from "../types";

const GRID = `
......KKKK.........................
....KKiiiiKK.......................
..KKiiiiiiiiKK.....................
.KiiiiiiiiiiiiKK...................
KiiiiiiiiiiiiiiiKK.................
KiiiiiiiiiiiiiiiiiKK...............
KijjiiiiiiiiiiiiiiiiKK.............
KijjjjiiiiiiiiiiiiiiiiKK...........
KijTjjjjiiiiiiiiiiiiiiiiKK.........
KijjjjjjjjiiiiiiiiiiiiiiiiKK.......
KijjjjjjjjjjiiiiiiiiiiiiiiiiKK.....
KijjjjjjjjjjjjiiiiiiiiiiiiiiiiKK...
KijjjjjjjjjjjjjjiiiiiiiiiiiiiiiiKK.
KijjjjjjjjjjjjjjjjiiiiiiiiiiiiiiiiK
KijTjKKTTTTTTjjjjjjjiiiiiiiiiiiikkK
KijKKCCCTTTTTTTjjjjjjjiiiiiiiikkkkK
KiKCCCCCCCCTTTTTjjjjjjjjiiiikkkkkkK
KKCCCCkkkCCCCTTTTTjjjjjjjjikkkkkkkK
KCCCkkkttkkCCCTTTTTjjjjjjjikkkkkkkK
KCCkktttttHkkCCTTTTTjjjjTjikkkkkkkK
KCCktttHHHHHtkCCTTTTjjjjjjikkkkkkkK
KCkkttHHHHHHttkCCTTTTjjjjjikkkkkkkK
KCkttHHkkkHHHttkCTTTTTCCjjikkkkkkkK
KCktHHHkkkHHHHttkTTTCCCCCCikkkkkkkK
KCktHHHHkkHHkHHttkTKTCCCCCtkkkkkkkK
KCCktHHHHCCHkkHHtkTTTTTCtttkkkkkkkK
KCCktHHkHCCCkkkHttkTTTTttttkkkkkkkK
KKTkttHkkkCCCHkhhtkTTTTttttkkkkkkkK
KKTTktHHkkHCCHHHhtkTKTTtttKkkkkkkkK
KiKTkttHHkHHkkHHHHtkTKKtKKikkkkkkkK
KijKTktthhHHkkkhHHtkTttKjjikkkkkkkK
KijKTTktthHHkkkhhttkTtttTjikkkkkkkK
KijTKTTkttHHhhhhttkkTtttjjikkkkkkkK
KijjjKTTktHHhhhtttkTTtttjjikkkkkkkK
.KjjjjKTTkkHtttttkkTTttKjjikkkkkkkK
..KKjjjKTTTkkttkkkTTTKCCCCikkkkkkkK
....KKjjKTTTTkkkTTTTTCCCCCtkkkkkkkK
......KKjKKTTTTTTTTKTTTCtttkkkkkkkK
........KKjKKKTTTKKKTTTttttkkkkkkkK
..........KKjjKKKjjKTTTttttkkkkkkkK
............KKjjjjjjKTTtttKkkkkkkkK
..............KKjjjjjKKtKKikkkkkkkK
................KKjjjjjKjjikkkkkkkK
..................KKjjjjTjikkkkkkkK
....................KKjjjjikkkkkKK.
......................KKjjikkkKK...
........................KKikKK.....
..........................KK.......
`
  .trim()
  .split("\n");

const BUSY = `
kHHttttkkCCTTT
ttHHHHtttkCCTT
ttHHHHHHttkCCT
tHHHHkkHHttkCT
tHHkHHkkHHtHkT
tHHkHHkkkHHHtk
tHHkkCCkHHHHHk
tHHkkCCCHHHHtt
ttHHHHCCCkkhht
kHHHHHkCCkkhht
ktHHHkkkHHkhht
TkHthhkkHHkhht
TTktthhkkHHhht
KTTktthhhhHHtt
jKTTkttthhHHtt
jjKTTkkttttHHk
`
  .trim()
  .split("\n");

/** wzd_auth's object: a vault door in its frame. */
export const VAULT_DOOR: Drawing = { grid: GRID, anchor: [19, 39], busy: { grid: BUSY, at: [4, 19] } };
