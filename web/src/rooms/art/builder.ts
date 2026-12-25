import type { Look } from "./types";

const HEAD_TOWARD = `
...KKKKKKK...
..KdddddddK..
.KdddddddddK.
.KdddddddddK.
.KdddaaaaaaK.
.KddaaaaaaaK.
.KdbaaKaaKaK.
.KbbaaKaaKaK.
..KbaaaaaaaK.
..KbbaaaaaK..
...KKKKKKK...
`
  .trim()
  .split("\n");

const HEAD_AWAY = `
...KKKKKKK...
..KdddddddK..
.KdddddddddK.
.KdddddddddK.
.KdddddddddK.
.KdddddddddK.
.KddddddddaK.
.KddddddddaK.
..KddddddbK..
..KKddddbKK..
....KKKKK....
`
  .trim()
  .split("\n");

const HEAD_ASLEEP = `
...KKKKKKK...
..KdddddddK..
.KdddddddddK.
.KdddddddddK.
.KdddaaaaaaK.
.KddaaaaaaaK.
.KdbaaaaaaaK.
.KbbaKKaKKaK.
..KbaaaaaaaK.
..KbbaaaaaK..
...KKKKKKK...
`
  .trim()
  .split("\n");

const HAT_TOWARD = `
.....KKKKK.....
...KKHHHHHKK...
..KHHHhHHHHhK..
.KHHHHhHHHHhhK.
.KHHHHhHHHHhhK.
.KHHHhhHHHhhhhK
.KhhhhhhhhhhhhK
..KKKKKKKKKKKK.
`
  .trim()
  .split("\n");

const HAT_AWAY = `
.....KKKKK.....
...KKHHHHHKK...
..KHHHHhHHhhK..
.KHHHHHhHHhhhK.
.KHHHHHhHHhhhK.
.KHHHHHhhhhhhK.
.KhhhhhhhhhhhhK
..KKKKKKKKKKKK.
`
  .trim()
  .split("\n");

const HAMMER_RAISED = `
KKKKKKKKK
KTTTTTttK
KTTTTTttK
KKKKKnKKK
....KnK..
....KnK..
....KnK..
....KnK..
....KnK..
`
  .trim()
  .split("\n");

const HAMMER_STRUCK = `
KKKKKKKKK
KTTTTTttK
KTTTTTttK
KKKnKKKKK
..KnK....
..KnK....
..KnK....
`
  .trim()
  .split("\n");

/** A hard hat, a work vest with grey bands and a hammer. */
export const BUILDER: Look = {
  name: "brief-builder",
  slots: { 1: "H", 2: "h", 3: "t", 4: "i", 5: "j", 6: "j", 7: "k", 8: "d", 9: "a" },
  head: { toward: HEAD_TOWARD, away: HEAD_AWAY, down: HEAD_ASLEEP },
  hat: {
    toward: { grid: HAT_TOWARD, at: [-1, -2] },
    away: { grid: HAT_AWAY, at: [-1, -2] },
    // Asleep, the hat has slipped a pixel over the eyes.
    down: { grid: HAT_TOWARD, at: [0, -1] },
  },
  hand: { raised: HAMMER_RAISED, struck: HAMMER_STRUCK },
};
