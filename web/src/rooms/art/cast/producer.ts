import { headOf } from "../heads";
import type { Look } from "../types";

const HAT_TOWARD = `
....KKKKKKKK....
..KKkkKKkkKKKK..
.KkkKKkkKKkkKKK.
KKkKKKKKKKKkKKKK
KkkKKkkKKkkKKkkK
KkKKkkKKkkKKkkKK
KKKkkKKKKKKKKKKK
KkkKKKK....KKkKK
KkKKK........KK.
KKKkK...........
KkkKK...........
.KKK............
`
  .trim()
  .split("\n");

const HAT_AWAY = `
....KKKKKKKK....
..KKKKkkKKkkKK..
.KKKkkKKkkKKkkK.
KKKKkKKKKKKKKkKK
KkkKKkkKKkkKKkkK
KKkkKKkkKKkkKKkK
KKKKKKKKKkkKKKKK
KKkKKkkKKKKKkkKK
.KKkkKKkkKKkkKK.
.KKKKKkkKKkKKKK.
..KKkKKKKkkKKK..
....KKKKKKKK....
`
  .trim()
  .split("\n");

const THING = `
...KKKKKK...
.KKnnnnnnKK.
KnRRnnjjnnnK
KnRRnnjjnHHK
KnnnnnnnnHH9
KnLLnnKKnn99
KnLLnnKKnn99
.KnnCCnnnnK.
..KKKKKKKK..
`
  .trim()
  .split("\n");

const SKIRT = `
..CCCCCCT.
.KCRRCCCTK
.KCRCCjjTK
.KCCHHCjTK
.KCCHCCCTK
..KKKKKKK.
`
  .trim()
  .split("\n");

/** Round curls, a paint apron and a palette. */
export const PRODUCER: Look = {
  name: "impeccable-asset-producer",
  slots: { 1: "C", 2: "T", 3: "C", 4: "i", 5: "j", 6: "j", 7: "k", 8: "d", 9: "m", D: "T" },
  head: headOf("m", "d", "K"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-1, -4] },
    away: { grid: HAT_AWAY, at: [-2, -4] },
  },
  skirt: { grid: SKIRT, at: [2, 17] },
  carries: { grid: THING, at: [-10, -5] },
};
