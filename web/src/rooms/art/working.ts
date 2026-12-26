import { STAND } from "./body";
import { stack } from "./compose";
import type { Grid, Placement } from "./types";
import { TOWARD_1 } from "./walk";

/*
 * Bodies for the work at a project's object. One trunk, and arms that are laid over it: the near arm is the left one,
 * and the far arm reaches to the object. The hands that hold something are drawn with it, in the character's own file.
 */

const TRUNK = `
...........KKKKKKKKKK...........
..........K1111311112K..........
..........K1111311112K..........
..........KK111311112K..........
...........K111311122K..........
...........KDDDDDDDDDK..........
...........K111311122K..........
...........KK1131122KK..........
`
  .trim()
  .split("\n");

const NEAR_HANGS: Placement = {
  grid: [".K44.", "K444.", "K005K", "KAABK", "KAABK", "K99K.", ".KK.."],
  at: [9, 15],
};
const NEAR_HOLDS: Placement = {
  grid: [".K44.....", "K444.....", "K005K....", "KAABKKK..", "KBAAAAAK.", ".KBBBBBK.", "..KKKKK.."],
  at: [9, 15],
};
const FAR_HOLDS: Placement = {
  grid: ["..444K.", "..4445K", "..K005K", "KKKAABK", "KAAABK.", "KBBBK..", ".KKK..."],
  at: [17, 15],
};
const FAR_REACHES: Placement = {
  grid: ["444KKKK...", "4440AAAKK.", "455BBAAAAK", "2KKKKKBBBK", ".....KKKKK"],
  at: [19, 15],
};
const FAR_LIFTS: Placement = {
  grid: ["......KAAK", ".....KAABK", "....KAABK.", ".44K000K..", "2444445K..", "124455K...", ".2KKKK...."],
  at: [18, 12],
};

const NEAR_AT_EYE: Placement = {
  grid: [".....KAAK", "...KAABK.", ".440BBK..", "K445KK...", "K55K.....", ".KK......"],
  at: [9, 14],
};
const FAR_AT_EYE: Placement = {
  grid: ["..KAAK", "44KABK", "4400K.", "455K..", ".KK..."],
  at: [19, 14],
};

const FAR_BENT: Placement = { grid: ["444K.", "4445K", "4555K", "2KKK."], at: [19, 15] };

const LEGS_AT = 22;

/** The trunk with these arms, on the legs that stand. */
function bodyWith(...arms: readonly Placement[]): Grid {
  const legs = STAND.slice(LEGS_AT);
  return stack(32, 32, [{ grid: TRUNK, at: [0, 14] }, { grid: legs, at: [0, LEGS_AT] }, ...arms]);
}

/** Both hands before the chest, for what is written on or read. */
export const HOLDS = bodyWith(NEAR_HOLDS, FAR_HOLDS);
/** The near hand before the chest and the far arm out. */
export const HOLDS_AND_REACHES = bodyWith(NEAR_HOLDS, FAR_REACHES);
/** The far arm out to the object, a little below the shoulder. */
export const REACHES = bodyWith(NEAR_HANGS, FAR_REACHES);
/** The far elbow bent, for what is pressed against the object. */
export const RUBS = bodyWith(NEAR_HANGS, FAR_BENT);
/** Both hands before the face. */
export const LOOKS_THROUGH = bodyWith(NEAR_AT_EYE, FAR_AT_EYE);
/** The far arm up. */
export const LIFTS = bodyWith(NEAR_HANGS, FAR_LIFTS);
/** A step to the side, three pixels away from the object. */
export const STEPS_ASIDE = stack(32, 32, [{ grid: TOWARD_1, at: [-3, 0] }]);

/** The far hand with the pencil, whose point is at the lower left. */
export const PENCIL_AT_WORK = `
.......KKK
......KRRK
.....KHhRK
....KHhKK.
...KHhK...
.K99hK....
.K9999K...
KK9999K...
K.KKKK....
`
  .trim()
  .split("\n");
