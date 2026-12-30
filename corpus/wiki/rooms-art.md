---
summary: How the art of the Rooms page is made, as drawn on 2026-12-26 (briefs 39, 41, 43 and 44), with the scenes of the people at work on a second pair of sheets (brief 59). Which grids are the vendored `sprites` library's (the people, the palette, the checks, since 2026-12-29) and which the board's (the rooms, the objects). The text grids and `npm run bake:rooms`, the sizes of a tile, a room, a figure and an object, which things are baked together, the lounge's seats and desks, the two pairs of sheets, the full palette of 32 colours, a look over a body, the 15 frames everybody has and the two or three more for work, what tells two characters apart, what the bake refuses, the weight, and how to add a project's object (where its width comes from, two that must not be mixed up, paper at night, the plant, the second look that moves) and a gesture or a scene (whose bodies, what may go behind an object, what was drawn again). Read before drawing a gesture, an object or a character. What the page is and how it moves is rooms.md.
updated: 2026-12-30
---

# The art of the Rooms page

Moved out of [rooms.md](rooms.md) word for word on 2026-12-26.

The source is text grids, one character per art pixel. Since 2026-12-29 they come from two places:

- **The people are the `sprites` library's**, vendored in [web/vendor/sprites/](../../web/vendor/sprites/README.md): the
  shared body and its poses, the heads, the looks (`CAST`), the functions that lay a look over the body, the palette, which
  the rooms use too, and the checks that the bake runs. Nobody edits the copy. A new look, pose or colour is drawn in the
  library and gets a version there. Then `npm run vendor -- sprites brief-board/web`, in the libraries checkout, writes it
  here.
- **The rooms are the board's**, in [web/src/rooms/art/](../../web/src/rooms/art/): the shells of a room and of the lounge
  with their windows and doors, the furniture, the objects, and where everything stands. `allFrames` in `compose.ts` lists
  the people and the rooms for one sheet.

`npm run bake:rooms` writes `day.png`, `night.png`, `work-day.png`, `work-night.png` and `frames.ts` from both; commit all
five, with the copy if it is new.
A test compares the sheets with the grids pixel by pixel, so it fails when somebody changes a grid, or vendors one, and
doesn't bake. The page's script holds no grid: only the art, its tests and the scripts import the copy, and the page takes
nothing but its types.

- **Sizes.** A floor tile is 32x16. A room is 6x6 tiles and its picture 200x145, with the floor's back corner at
  100,43. The walls are 40 high, with a cut edge of 3 on top. A figure stands 28 high in a 32x32 frame, on row 29. An
  object is at most 48 high; the cabinet is 32x47 on one tile. A head may reach four pixels above the shared one: that is
  the top of the frame.
- **One picture for the shell.** Floor, walls, window, doorway and the two patches of light are baked together. Rug,
  shelf, plant, lamp, crate and each project's object are pictures of their own. `PLACES` in `places.ts` says where they stand, in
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
- **Who is on the sheets** is `LOOKS` in `looks.ts`: everybody with a desk in the lounge, and the helper. The library may draw
  more people than the board knows. A desk for one of them is all it takes, and the next bake draws it.
- **The second pair, `work-day.png` and `work-night.png`,** holds what somebody at work plays: a row for each character with
  `stand`, the scenes and the gesture. The first pair doesn't change with a scene. Each picture of a row has as much room as the
  row's widest one: the figure's frame can't change its width with the picture, and the library's researcher draws on a
  whiteboard 44 pixels wide. The page reads their places from `WORK_FRAMES` and their times from `REPERTOIRES`.
- **Two sheets with the same pixels.** Only the colours differ. A colour can look like the floor by day and like
  lamplight at night (`o`, `O`, `e`), so the lamp's light needs no picture of its own.
- **The palette is full**: 32 of 32 colours. The cast has four skins and nine kinds of hair from the skin, wood, steel,
  straw, plum and ink that were there; no colour was added or changed.
- **A look over a body.** The body's digits and the letters A, B and D are slots for clothes, and head, hat, skirt and the
  thing in the hand are layers (`Look` in the copy's `sprites.d.ts` says what each is, `characterFrames` puts them
  together). All figures look to the right, and the page turns them round for the left. A new character is one look, one
  file in the library, added to its `CAST`. The hat layer takes everything about the head: hair, a scarf, a headset.
- **Frames.** `<agent>/<pose>`. Everybody has the same 15 in one row of the sheet: `stand`, `toward1` to `toward4`,
  `away1` to `away4`, `asleep`, `sit`, `mug1`, `mug2`, `page1`, `page2`. Everybody adds `work1` and `work2` for the
  gesture at an object, and some a `work3` (`work` in the look). The thing hangs from the hand while a character stands and walks, and is put away when it sits,
  sleeps or works with something else.
- **Told apart at the opening zoom**, three pixels to an art pixel, by the outline of head and thing before the colours.
  What failed there: a visor over a full head of hair is a cap, a bun on top of the head is a hat, a pencil that sticks
  out on both sides is a pair of horns, and a white baton two pixels thick is a sword. What failed at work is under "How to add a gesture or a scene".
- **What the bake refuses**: more than 32 colours, a strong red, amber or green outside a lamp, a window or a screen, an
  unknown colour, a pixel that stands alone and isn't marked, and a character's frame on another floor row or of
  another height. A step may be one pixel lower, and a pose marked `low` sits.
- **Weight.** Each first sheet is 39.4 KB with 29 objects and 14 gestures, and may be 45. A theme loads one, so with the page's
  own chunk (33.7 KB gzipped) 73.1 KB travel first; the page may load 80. Each second sheet is 18.2 KB, may be 30, and comes
  after the first paint. An object is about 0.4 KB and a picture of a gesture 0.1. With all 18 characters of the library, tried
  in a copy, the first sheet is 43.7 KB, the second 23.2 and the first load 77.7, so there is room for some three more objects
  then. A test holds all three limits, the first load's on a build of its own.
- **On the page** an art pixel is a whole number of device pixels, and things stand on whole art pixels. The sample,
  [design/rooms/](../../design/rooms/README.md), shows how to do both, the walk and the hammering.

## How to add an object

A project whose name isn't in the table shows the crate, and nothing fails. To give it an object:

1. **Draw it** as one file in [art/objects/](../../web/src/rooms/art/objects/): a grid and its `anchor`, the pixel on the
   floor in the middle of the object. The arcade cabinet (`cabinet.ts`) is the model. An outline of ink (`K`) goes round
   the whole and where a nearer part ends over a further one. The light comes from the upper left: tops are the lightest,
   what looks to the lower left is lighter than what looks to the lower right, and an edge may catch a line of light.
2. **Take the colours that are there.** The palette is full. What should glow at night takes a lit colour (`Y`, `P`, `Q`,
   `S`, `s`); a big dark thing needs one, or the night swallows it. No brand, logo, letter or digit: lines and blots.
3. **Add one line** to `OBJECTS` in [objects.ts](../../web/src/rooms/art/objects.ts), with the project's name as the board
   spells it, capitals too, and the name to `DRAWN` in `furnish.test.ts`.
4. **Bake** (`npm run bake:rooms`) and commit the grid, `frames.ts` and both sheets. The page needs no other change.
5. **Look at it** in its room, by day and by night, at the opening zoom. What can't be named without the label is drawn
   again.

- **How wide.** Two figures work behind the object and two in front, and the places are the same for every object. So what
  is higher than the shoes of the two behind fits between them: about 36 pixels, from 20 left of the anchor to 15 right of
  it, which is why most anchors are a little right of the middle. Below that it may take its whole 2x2 tiles. No object
  needed other places so far. `objects.test.ts` holds it for every figure at every place: a body behind the object is seen
  whole, only a hand or a tool may go behind it, and nobody in front stands on it.
- **Two that are alike** get different outlines, not only different colours, and are looked at side by side. The market stall
  has a pointed roof on posts and the shop window a flat one on a wall; the cork board is two leaves that stand at an angle
  and the pegboard one flat board on feet; the flip chart is upright on thin legs and the calendar wide on two thick ones.
- **What looks like writing.** A slanted face turns small strokes into letters: a chalk triangle read as "1C". Filled shapes
  don't. A row of thin upright bars is a number, so the ticket counter shows square blocks.
- **Paper at night** is cream (`C`), and lines of `V` darken it to a wall. `e` has the same colour as `V` by day and stays
  light at night, so the calendar's lines are `e`.
- **The plant** stands beside the object in each of its four places (`PLANTS` in `furnish.ts`). Behind it, it seemed to grow
  out of it, and by the right wall it covered whoever worked at the fourth place. The same test file holds every object, and
  everybody at the four places, against all four.
- **What moves.** An object may have a `busy` picture: a part of it as it looks at the other moment, laid over the object
  for one half of 0.9 s, over and over, while somebody awake works there. It only changes pixels inside the object's
  outline, because a picture on top can't take the outline away. It isn't there at all under reduced motion, while motion
  is paused and while the tab is hidden, so the grid alone has to look finished.

## How to add a gesture or a scene

A character on the sheets without a gesture or with fewer than two scenes fails a test. To give it one:

1. **Draw it in the library**, on a body from its `working.ts`: one trunk, with arms laid over it that hold, reach, lift, rub
   or look through something. The hands that hold a thing are drawn with the thing, in the character's own file. Vendor the
   new version.
2. **Name the pictures** `work1`, `work2` and `work3`. By those names the tests find them and hold them against every object
   and every plant, at all four places. The pictures of a scene are not held against them yet.
3. **Give them their times** in the library too, in the look's `scenes`: `gesture`, with one rest on `stand`, and the scenes of its
   trade under names of their own. The first picture of the first scene stays when nothing moves. Bake, and look at the sheet
   at three pixels to an art pixel, by day and at night, before anything larger. The page needs no other change.

- **What may go behind an object** is a hand or a tool more than 8 pixels from the middle. The head and all that is nearer
  must be seen whole. The armchair with the gramophone leaves the least room: at the left place it takes column 23 of the
  frame from row 19 down, so what hangs below the hand starts at column 24.
- **One thing keeps one shape** in the hand and at work. The duster was a round ball, and held up it looked like a sweet, so
  it is a fan of feathers in both.
- **What was drawn again:** a pen held across the face is a trumpet, a pencil two pixels thick held upright is a candle, one
  that ends inside the hand isn't seen at all, and teeth two rows high are a face mask. A big eye in the magnifying glass
  says "critic" at once.
