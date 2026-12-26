---
summary: How the art of the Rooms page is made, as drawn on 2026-12-26 (briefs 39 and 41). The text grids and `npm run bake:rooms`, the sizes of a tile, a room, a figure and an object, which things are baked together, the lounge's seats and desks, the two sheets, the full palette of 32 colours, a look over a body, the 15 frames everybody has and the two more for work, what tells two characters apart, what the bake refuses, and the weight. Read before drawing a gesture, an object or a character. What the page is and how it moves is rooms.md.
updated: 2026-12-26
---

# The art of the Rooms page

Moved out of [rooms.md](rooms.md) word for word on 2026-12-26.

The source is text grids in [web/src/rooms/art/](../../web/src/rooms/art/), one character per art pixel.
`npm run bake:rooms` writes `day.png`, `night.png` and `frames.ts` from them; commit all three. A test compares the
sheets with the grids pixel by pixel, so it fails when somebody changes a grid and doesn't bake.

- **Sizes.** A floor tile is 32x16. A room is 6x6 tiles and its picture 200x145, with the floor's back corner at
  100,43. The walls are 40 high, with a cut edge of 3 on top. A figure stands 28 high in a 32x32 frame, on row 29. An
  object is at most 48 high; the cabinet is 32x47 on one tile. A head may reach four pixels above the shared one: that is
  the top of the frame.
- **One picture for the shell.** Floor, walls, window, doorway and the two patches of light are baked together. Rug,
  shelf, plant, lamp, crate and object are pictures of their own. `PLACES` in `places.ts` says where they stand, in
  tiles. That file holds no grid, so the page can read it without carrying the art's text. `shellOf` in `shell.ts` lays
  floor and walls for any number of tiles; `room.ts` and `lounge.ts` add the windows, the doorway and the light.
- **The lounge** is one shell of 12x8 tiles, with a desk, a stool, a sofa and a cat of its own. Their frames begin with
  "lounge/".
  `LOUNGE_PLACES` in `places.ts` gives each agent a `seat` and a `desk`; `turned` ones look to the lower left. The seat is
  the point under the figure, as for one that stands, and the stool has the same point. Drawn from the back: at one
  point the stool comes before its figure, and a desk is always further to the front than its seat. Tests hold that every
  seat can be reached from the door over free tiles, and that no desk hides another figure above the shoes.
- **No light on the right wall at night.** The palette has a lamplit colour for the left wall alone, and by day it would
  show on the right one. The lamp beside the sofa lights only the floor.
- **Two sheets with the same pixels.** Only the colours differ. A colour can look like the floor by day and like
  lamplight at night (`o`, `O`, `e`), so the lamp's light needs no picture of its own.
- **The palette is full**: 32 of 32 colours. The cast has four skins and nine kinds of hair from the skin, wood, steel,
  straw, plum and ink that were there; no colour was added or changed.
- **A look over a body.** The body's digits and the letters A, B and D are slots for clothes, and head, hat, skirt and the
  thing in the hand are layers (`types.ts` says what each is, `compose.ts` puts them together). All figures look to the
  right, and the page turns them round for the left. A new character is one look in `cast/`, one file each, added to
  `CAST`. The hat layer takes everything about the head: hair, a scarf, a headset.
- **Frames.** `<agent>/<pose>`. Everybody has the same 15 in one row of the sheet: `stand`, `toward1` to `toward4`,
  `away1` to `away4`, `asleep`, `sit`, `mug1`, `mug2`, `page1`, `page2`. Who works at an object adds `work1` and `work2`
  (`work` in the look). The thing hangs from the hand while a character stands and walks, and is put away when it sits,
  sleeps or works with something else.
- **Told apart at the opening zoom**, three pixels to an art pixel, by the outline of head and thing before the colours.
  What failed there: a visor over a full head of hair is a cap, a bun on top of the head is a hat, a pencil that sticks
  out on both sides is a pair of horns, and a white baton two pixels thick is a sword.
- **What the bake refuses**: more than 32 colours, a strong red, amber or green outside a lamp, a window or a screen, an
  unknown colour, a pixel that stands alone and isn't marked, and a character's frame on another floor row or of
  another height. A step may be one pixel lower, and a pose marked `low` sits.
- **Weight.** Each sheet is 24.8 KB, 8.2 KB for the two together before the cast. A theme loads one, so with the page's
  own chunk (29.0 KB gzipped) 54 KB travel. A test stops at 30 KB a sheet.
- **On the page** an art pixel is a whole number of device pixels, and things stand on whole art pixels. The sample,
  [design/rooms/](../../design/rooms/README.md), shows how to do both, the walk and the hammering.
