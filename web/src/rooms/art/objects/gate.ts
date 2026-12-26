import type { Drawing } from "../types";

const GRID = `
.......KKKK........................
.....KKCCCCKK......................
...KKCCCCCCCCK.....................
.KKCCCCCCCCttK..K..................
KCCCCCCCCtkttKKKCKK................
KTTCCCCtttktKKCCCCCK...............
KTTTTtttttKKCCCCCCCCK..............
KTTTTtttKKCCCCCCCCttKKKKK..........
KttTTttKTCCCCCCCtktKKCCCCKK........
KTTttkkKTTTCCCtttKKCCCCCCCCK.......
KTTTTCCKTTTTtttKKCCCCCCCCttK.KK....
KTTTTTTCtTTTttKCCCCCCCCtkttKKCCKK..
KttTTTTTTttTttKTTCCCCtttkKKCCCCCCK.
KTTttTTTTTTtkkKTTTTttttKKCCCCCCCCtK
KTTtTttTTTTtTCKTTTTtttKCCCCCCCCkttK
KTTtTTTttTTtTTTttTTttKTCCCCCCttkttK
KtttTTTTTtttTTTTTttkkKTTTCCttttktkK
KTTttTTTTTKttTTTTtTCCKTTTTtttttkktK
KTTTTtTTttTKKttTTtTTTCtTTTtttkkkttK
KTTTTTtTtKTKKKKtttTTTTTttTtkkttkttK
KttTKTtttKTKKTKKKttTTTTTTtkttttktkK
KTTKYKtkktTKKTKKTTTttTTTTTtttttkktK
KTKYYYKtkKTttTKKTKTTTttTTTtttkktttK
KTKYHYKtkKTKKTtKTKKTTTTttTtkktttttK
KttKKKttkKTKKTKtTKKTTTTtTtktkttttkK
KTTKmKtkktTKKTKKTttTTTTtTTttkttkktK
KTTTKtktttTttTKKTKKTKtttTTttkkkkttK
KTTTTTttttTkkTtKTKKTKTTttTtkkttkttK
KttTTTtttkkttTKtTKKTKTTTTtkttttktkK
KTTttTtkkttttTKKTttTKTTTTTtttttkktK
KTTtTtktkttttkKKTKKTKttTTKtttkktttK
KTTtTTttkttkktK.K.KTKTTtKYKkktttttK
KtttTTttkkkkttK...KTKTTKYYYKkttttkK
KTTttTtkkttktK.....KKTTKYHYKkttkktK
KTTTTtkttttKK.......KtttKKKtkkkkttK
.KKTTTtttKK.........KTTtKmKkkttkttK
...KKTtKK...........KTTTTKkttttktkK
.....KK.............KTTTTTtttttkktK
....................KttTTTtttkktttK
....................KTTttTtkktttttK
....................KTTtTtktkttttkK
....................KTTtTTttkttkktK
....................KtttTTttkkkkttK
....................KTTttTtkkttktK.
....................KTTTTtkttttKK..
.....................KKTTTtttKK....
.......................KKTtKK......
.........................KK........
`
  .trim()
  .split("\n");

const BUSY = `
TKtttKTKKTKKKttTTTTTTtkt
KYKkktTKKTKKTTTttTTTTTtt
YYKtkKTttTKKTKTTTttTTTtt
HYKtkKTKKTtKTKKTTTTttTtk
KKttkKTKKTKtTKKTTTTtTtkt
mKtkktTKKTKKTttTTTTtTTtt
KtktttTttTKKTKKTKtttTTtt
TTttttTkkTtKTKKTKTTttTtk
TTtttkkttTKtTKKTKTTTTtkt
tTtkkttttTKKTttTKTTTTTtt
TtktkttttkKKTKKTKttTTTKt
TTttkttkktK.K.KTKTTtKKYK
`
  .trim()
  .split("\n");

/** gatehouse's object: a stone arch with its gate up. */
export const GATE: Drawing = { grid: GRID, anchor: [19, 38], busy: { grid: BUSY, at: [4, 20] } };
