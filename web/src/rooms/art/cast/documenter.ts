import { headOf } from "../heads";
import type { Look } from "../types";

const HAT_TOWARD = `
....KKKKKKK....
..KKHHHHHhHKK..
.KHHHhHHHHhHHK.
.KHHhHHHHHHhHK.
KHHhHHHHHHHHhHK
KHHhHHhHHhHHhHK
KHhHHKKhKKhKHHK
KHhHhK..K..KhHK
KHHhHK.....KHhK
KHHhHK.....KHK.
KHhHHK......K..
KHHhHK.........
KKHHhK.........
..KKK..........
`
  .trim()
  .split("\n");

const HAT_AWAY = `
....KKKKKKK....
..KKHhHHHHHKK..
.KHHhHHHhHHHHK.
.KHhHHHHHhHHHK.
KHHhHHHHHHhHHHK
KHhHHHhHHHhHHhK
KHhHHHhHHHHhHhK
KHhHHhHHhHHhHhK
KHHhHhHHhHHhHHK
KHHhHHhHHhHhHHK
KHHhHHhHHhHHhHK
KHhHHhHHhHHhHHK
KKHHhHHhHHhHHKK
..KKKKKKKKKKK..
`
  .trim()
  .split("\n");

const THING = `
KKKKKKKKKKK.
KkRRRRRRRCK.
KkRRHHHRRCTK
KkRRHHHRRCTK
KkRRRRRRRCTK
KkRHHHHHRC9K
KkRRRRRRRC99
KkRRRRRRRC99
KkRRRRRRRCTK
KkkkkkkkkCTK
KKCCCCCCCCTK
.KKKKKKKKKKK
`
  .trim()
  .split("\n");

/** A straw bob, a cardigan and a thick book. */
export const DOCUMENTER: Look = {
  name: "impeccable-documenter",
  slots: { 1: "l", 2: "l", 3: "C", 4: "L", 5: "l", 6: "k", 7: "K", 8: "d", 9: "b", D: "l" },
  head: headOf("b", "n", "H"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-1, -2] },
    away: { grid: HAT_AWAY, at: [-1, -2] },
  },
  carries: { grid: THING, at: [-10, -7] },
};
