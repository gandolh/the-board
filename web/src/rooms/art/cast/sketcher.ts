import { headOf } from "../heads";
import type { Look } from "../types";

const HAT_TOWARD = `
..........K.
.........KRK
....KKK.KRK.
...KmmmKHK..
..KnnnKHK...
.KmnnKHKmd..
.KmmKHKmmd..
.KmKHKmmdd..
..KHKmmdd...
.KnKmmdK....
KdK.KKK.....
.K..........
`
  .trim()
  .split("\n");

const HAT_AWAY = `
..........K.
.........KRK
....KKK.KRK.
...KmmmKHK..
..KnnnKHK...
.KmnnKHKmd..
.KmmKHKmmd..
.KmKHKmmdd..
..KHKmmdd...
.KnKmmdd....
KdK.ddd.....
.K..........
`
  .trim()
  .split("\n");

const THING = `
.KtKtKtKtKK.
KCCCCCCCCCK.
KCCCCrrCCCK.
KCCCrCCrCCK.
KCCCrCCrCCK.
KCllCrrCjC9.
KCCllCCjjC99
KCCCllljjC99
KCCCCCCCCCK.
KKKKKKKKKKK.
`
  .trim()
  .split("\n");

/** A bun with a pencil through it and a sketch pad. */
export const SKETCHER: Look = {
  name: "design-sketcher",
  slots: { 1: "L", 2: "l", 3: "L", 4: "L", 5: "l", 6: "R", 7: "K", 8: "d", 9: "a", D: "l" },
  head: headOf("a", "b", "m"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-6, -4] },
    away: { grid: HAT_AWAY, at: [0, -4] },
  },
  carries: { grid: THING, at: [-10, -5] },
};
