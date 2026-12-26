import { headOf } from "../heads";
import type { Look } from "../types";

const HAT_TOWARD = `
....KKKKK........
..KKaCCaaKK......
.KaaCaaaaaaK.....
KllllllllllllK...
KlllllllllllllKK.
KKKLLLLLLLLLLLLLK
KTTKKLLLLLLLLLLLK
KTtTKKKKKKKKKKKK.
KTTtK............
KtTTK............
.KtK.............
..K..............
`
  .trim()
  .split("\n");

const HAT_AWAY = `
....KKKKK........
..KKaCCaaKK......
.KaaCaaaaaaK.....
KllllllllllllK...
KlllllllllllLLKK.
KTTTtTTTtTKKLLLLK
KTtTTTtTTTTKKLLLK
KTTTtTTTtTKKKKKK.
KtTTTTtTTTK......
.KTtTTTTtK.......
..KKtTTtKK.......
....KKKK.........
`
  .trim()
  .split("\n");

const THING = `
...KKKK...
.KKKTtKKK.
KnnKttKnnK
KnCCCCCCnK
KnCtttCCnK
KnCCCCCCnK
KnCttttC99
KnCCCCCC99
KnCtttCCnK
KnCCCCCCnK
KnnnnnnnnK
KKKKKKKKKK
`
  .trim()
  .split("\n");

/** A green-grey visor and a clipboard. */
export const AUDITOR: Look = {
  name: "brief-auditor",
  slots: { 1: "l", 2: "l", 3: "H", 4: "C", 5: "T", 6: "d", 7: "K", 8: "K", 9: "a", D: "d" },
  head: headOf("a", "b", "T"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [0, -2] },
    away: { grid: HAT_AWAY, at: [0, -2] },
  },
  carries: { grid: THING, at: [-8, -6] },
};
