import { headOf } from "../heads";
import type { Look } from "../types";

const HAT_TOWARD = `
....KKKKKKKK....
..KKjjjjjjjjKK..
.KjjjjjjHHjjjjK.
.KjjjjjHHHHjjjK.
.KkjjjjHHHHjjkK.
..KkkkkkHHkkkK..
..KkkkkkkkkkkKK.
..KKKKKKKKKKKKKK
......KKKKKKKKKK
`
  .trim()
  .split("\n");

const HAT_AWAY = `
....KKKKKKKK....
..KKjjjjjjjjKK..
.KjjjjjjjjjjjjK.
.KjjjjjjjjjjjjK.
.KkjjjjjjjjjjkK.
..KkkkkkkkkkkK..
..KkkkkkkkkkkKK.
..KKKKKKKKKKKKKK
`
  .trim()
  .split("\n");

const THING = `
..KKKKKK.
..KCCCCCK
..KCtttCK
..KCCCC99
..KCttC99
..KCCCCCK
..KCtttCK
..KCCCCCK
..KCttCCK
..KCCCCCK
.KKCtttCK
KCCCCCCK.
KKKKKKK..
`
  .trim()
  .split("\n");

/** A postal cap with a badge, a uniform and a list that reaches the floor. */
export const OWNER_STEPS: Look = {
  name: "owner-steps",
  slots: { 1: "j", 2: "k", 3: "H", 4: "j", 5: "k", 6: "k", 7: "K", 8: "K", 9: "n", D: "k" },
  head: headOf("n", "m", "K"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-1, -4] },
    away: { grid: HAT_AWAY, at: [-1, -4] },
  },
  carries: { grid: THING, at: [-7, -3] },
};
