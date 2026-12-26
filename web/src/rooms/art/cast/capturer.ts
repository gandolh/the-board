import { headOf } from "../heads";
import type { Look } from "../types";
import { LOOKS_THROUGH } from "../working";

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

const CAMERA_UP = `
...KKKK......
KKKKTTKKKK...
KTTTTTTTHKKK.
KtttttttKTPPK
KttttttKTPCPK
KttttttKTPQQK
K99tttttKTQQK
.99KKK99KKKK.
...KKK99K....
`
  .trim()
  .split("\n");

/** One soft burst over the camera, in the colour of the lamp and a darker edge. */
const FLASH = `
.....h......
.....Y......
..h.hYh.h...
...YYYYY....
..hYYYYYh...
hYYYYYYYYYh.
..hYYYYYh...
...YYYYY....
..h.hYh.h...
.....Y......
.....h......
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
  // Takes a picture.
  work: [
    { name: "work1", grid: LOOKS_THROUGH, facing: "toward", head: [9, 4], hand: { item: "camera", at: [15, 7] } },
    {
      name: "work2",
      grid: LOOKS_THROUGH,
      facing: "toward",
      head: [9, 4],
      hand: { item: "camera", at: [15, 7] },
      holds: { grid: FLASH, at: [20, 0] },
    },
  ],
  hand: { camera: CAMERA_UP },
};
