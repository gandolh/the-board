import { headOf } from "../heads";
import type { Look } from "../types";

const HAT_TOWARD = `
...KKKKKKKKK...
..KCCTCCTCCTK..
.KCTCCTCCTCCCK.
.KCCTCCTCCTCCK.
.KTCCTKKKKKCTK.
.KCCTK.....KCK.
.KCTCK.....KTK.
.KCCTK......K..
.KTCCK.........
.KCCTK.........
.KCTCK.........
.KCCTKKKKKK....
..KKKKCCKCCK...
.....KCCKCCK...
......KKKKK....
`
  .trim()
  .split("\n");

const HAT_AWAY = `
...KKKKKKKKK...
..KTCCTCCTCCK..
.KCCTCCTCCTCTK.
.KCTCCTCCTCCCK.
.KCCTCCTCCTCTK.
.KTCCTCCTCCTCK.
.KCCTCCTCCTCCK.
.KCTCCTCCTCCTK.
.KCCTCCTCCTCCK.
.KTCCTCCTCCTCK.
.KCCTCCTCCTCCK.
.KTCCTCCTCCTCK.
..KKKKKKKKKKK..
`
  .trim()
  .split("\n");

const THING = `
.KKKKKKKK....
KCCCCCCCCK...
KCCKKKKCCK...
KCCKCCKCCK...
KCCCKKCCCK...
KCCKCCKCCK...
KCCKKKKCCK...
KCCCCCCCCK...
.KKKKKKKK....
....KnmK.....
.....KnmK....
......KnmK...
.......KnmK..
........Kn99.
.........K99.
`
  .trim()
  .split("\n");

const SKIRT = `
..KK6666666K.
..K666666667K
..K666666667K
.K6666666677K
.K6666666677K
.K6666666677K
.KKKKKKKKKKKK
`
  .trim()
  .split("\n");

/** A long wig, a black robe with a white collar and a score card. */
export const JUDGE: Look = {
  name: "design-judge",
  slots: { 1: "k", 2: "K", 3: "K", 4: "k", 5: "K", 6: "k", 7: "K", 8: "K", 9: "b", D: "k" },
  head: headOf("b", "n", "T"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-1, -1] },
    away: { grid: HAT_AWAY, at: [-1, -1] },
  },
  skirt: { grid: SKIRT, at: [1, 18] },
  carries: { grid: THING, at: [-10, -14] },
};
