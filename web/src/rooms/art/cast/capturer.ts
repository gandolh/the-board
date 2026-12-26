import { headOf } from "../heads";
import type { Look } from "../types";

const HAT_TOWARD = `
.........KKKKK....
.......KKiijiiKK..
......KiiiijiiiiK.
.....KiiiiijiiiiiK
.....KiiiijjiiijjK
.KKKKKjjjjjjjjjjjK
KiiiiijjjjKKKKKjjK
KKjjjjjjKKnnnnnKKK
..KKKKKKKnnn......
`
  .trim()
  .split("\n");

const HAT_AWAY = `
.....KKKKK.....
...KKiijiiKK...
..KiiiijiiiiK..
.KiiiiijiiiiiK.
.KiiiijjiiiijK.
.KjjjjjjjjjjjK.
.KiiiiiiijjjK..
.KKjjjjjjjjKK..
...KKKKKKKK....
`
  .trim()
  .split("\n");

const THING = `
..KKKK.....
KKKTTKKKKK.
KTTTTTTTHK.
KKKKKKKKKKK
KttKPPKttt9
KtKPCQQKt99
KtKPQQQKt99
KttKQQKtttK
KKKKKKKKKKK
`
  .trim()
  .split("\n");

/** A cap worn backwards and a camera. */
export const CAPTURER: Look = {
  name: "screen-capturer",
  slots: { 1: "r", 2: "R", 3: "r", 4: "r", 5: "R", 6: "t", 7: "K", 8: "C", 9: "a", A: "a", B: "b", D: "R" },
  head: headOf("a", "b", "n"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-5, -2] },
    away: { grid: HAT_AWAY, at: [-1, -2] },
  },
  carries: { grid: THING, at: [-9, -5] },
};
