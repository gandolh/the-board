import { headOf } from "../heads";
import type { Look } from "../types";

const HAT_TOWARD = `
.............
...KKKKKKK...
.KKddKddddKK.
KdddddKdddddK
KddddKKKddddK
KdddK...KKddK
.KKK......KK.
.............
......d....d.
......dddddd.
.......d..d..
`
  .trim()
  .split("\n");

const HAT_AWAY = `
.............
...KKKKKKK...
.KKdddKdddKK.
KdddddKdddddK
KdddddKdddddK
KdddddKdddddK
.KKKKKKKKKKK.
`
  .trim()
  .split("\n");

const THING = `
.KKKK.....
KjkkkK....
KjkkkK....
KjkkkKK...
KjkkkKhK..
KjkkkKhK..
KjkkkKhK..
KjkkkKK...
KHHHhK....
KjkkkK....
KjkkkKK...
KjkkkKb99.
KjkkkKb99.
KkkkkKK...
.KTTK.....
.KTKtK....
..KTK.....
..KKK.....
...K......
`
  .trim()
  .split("\n");

/** A parted head of hair, a moustache, sleeve garters and a fountain pen. */
export const APPLIER: Look = {
  name: "impeccable-manual-edit-applier",
  slots: { 1: "m", 2: "d", 3: "H", 4: "C", 5: "T", 6: "t", 7: "K", 8: "d", 9: "b", 0: "j", D: "d" },
  head: headOf("b", "n", "d"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [0, -2] },
    away: { grid: HAT_AWAY, at: [0, -2] },
  },
  carries: { grid: THING, at: [-7, -11] },
};
