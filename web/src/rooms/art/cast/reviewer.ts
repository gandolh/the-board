import { headOf } from "../heads";
import type { Look } from "../types";

const HAT_TOWARD = `
....KKKKKKK..
..KKtTTttttK.
.KtTttttKKttK
.KTttttKaaKK.
.KttttKaaa...
.KttKK.......
.............
.............
......ttttt..
.............
...KKKKKKKK..
....KRRKRRK..
.....KKCKK...
.....KCCCK...
......KCK....
`
  .trim()
  .split("\n");

const HAT_AWAY = `
....KKKKKKK..
..KKttttTTKK.
.KttttttttTtK
.KtttttttttTK
`
  .trim()
  .split("\n");

const THING = `
...KK.KKK.....
.KKrrKrrrKK...
KrrCrrrCrrrK..
.KrrrrCrrrrK..
KrrCrrrrrCrrK.
KrrrrCrrrrrK..
.KRrrrrrCrrrK.
KRrrCrrrrrRK..
.KKRRrrrRRKK..
...KKKRRKnK...
......KKKnnK..
.........KCCK.
.........KCCCK
.........KCCCK
..........KKK.
`
  .trim()
  .split("\n");

/** A tailcoat with a bow tie, white gloves and a feather duster. */
export const REVIEWER: Look = {
  name: "impeccable-finish-reviewer",
  slots: { 1: "K", 2: "K", 3: "C", 4: "k", 5: "K", 6: "t", 7: "K", 8: "K", 9: "C", D: "k" },
  head: headOf("a", "b", "t"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [0, -1] },
    away: { grid: HAT_AWAY, at: [0, -1] },
  },
  carries: { grid: THING, at: [-11, -12] },
};
