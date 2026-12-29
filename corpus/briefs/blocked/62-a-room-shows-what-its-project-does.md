# Brief 62: A room shows what its project does

**Blocked by:** the owner's yes to its drawing on the design board

**Depends on:** none. Brief 61 is better built first, because both bake the sheets. Briefs 59, 60 and 61 change some
of the same files, so this one is never built beside them.

**Builder:** Opus: a second pair of sheets, a table that the walks read too, and today's rooms the same to the pixel.

**Before you start:** run `brief-board guide`, and read [room-themes.md](../../wiki/room-themes.md) and
[rooms-art.md](../../wiki/rooms-art.md).

Filed 2026-12-30. Line numbers are from that day, and the numbers marked "worked out" were computed from the repo's own
art in memory, not built.

## Context

The owner, 2026-12-30: "for each project we should read what it does and customize each room in brief board on the
project theme". The examples were gatehouse as the gate, prism-rust as a room of square blocks, and scoala-ramna-theme
as "a classroom".

Today all 29 rooms are one room. The shell is one picture for all of them (`web/src/rooms/art/room.ts:50`): planks, two
walls, a window, a doorway and the light. `thingsIn` (`web/src/rooms/furnish.ts:46`) puts a shelf, a rug, a plant, a
lamp and the project's object into it. The project's name picks one of a few places for the shelf, the plant and the
rug. Only the object and the label tell two rooms apart.

This brief gives a room a **decor**: a floor, a piece on a wall, two things that stand and a light, taken from what the
project does. It builds the way to do it and the three rooms of the owner's examples. The owner judges the look on
these three. Briefs 63 to 67 draw the other 26 the same way, and brief 68 moves the gate to the edge of the map.

What was read and holds here:

- **The walks read the same list as the picture.** `takenIn` (`web/src/rooms/ways.ts:124`) takes the tiles of whatever
  `thingsIn` returns. So a thing that comes from `thingsIn` is walked around without a change in `ways.ts`.
- **A figure's places are fixed.** Four around the object (`WORK_PLACES`, `web/src/rooms/art/places.ts:20`), the door
  (`:14`), and a stale run's figure sleeps at its place by the object. They are the same in every room.
- **The first sheet has no room for this.** `day.png` and `night.png` are 39.4 KB each, a test stops at 45
  (`web/src/rooms/art/sheets.test.ts:84`), and brief 61 needs about 5. The page may load 80 KB, and its script is 31.3.
- **The palette is full,** 32 of 32 (`MAX_COLOURS`, `web/vendor/sprites/sprites.js:2386`), and belongs to a library.

## Decisions

All settled. None of them is open. The two questions of taste are under "The drawing".

- **A decor is these parts, and no more:** a floor (or the planks), one wall piece, two standing things at most, a light
  (or today's lamp), and whether the rug stays. The project's object stays in the middle in every room: the owner has
  it since brief 44, and every gesture is tested against it. The shelf and the plant go when a room has a decor.
- **The word is "decor".** "Theme" is Light or Dark on this board, and `Look` is what a character wears.
- **Two halves, as today.** The grids are art and stay out of the page's script. What stands where is a table without a
  grid, which the page and the walks read:
  - `web/src/rooms/art/decor/<project>.ts` (new) holds the grids of one room, each with its anchor. Pictures are named
    `decor/<project>/<thing>`.
  - `web/src/rooms/art/floors.ts` (new) holds the floors. A floor is a whole shell made by `shellOf`
    (`web/src/rooms/art/shell.ts:343`), which gets the tiles of floor and walls as a last argument, today's when none
    are given. A floor is shared by its rooms and named `decor/floor/<name>`. One shell for each room would weigh 59 KB,
    five shared ones weigh 6.7 (worked out).
  - `web/src/rooms/decor.ts` (new) says for each project, spelled as the board spells it: the floor, the rug, the wall
    piece with its place, the things with their places, the light. It is looked up with `Object.hasOwn`, as `isFrame`
    does, so a project called `constructor` has none.
- **A project without a decor shows today's room, unchanged to the pixel.** `thingsIn` returns for it what it returns
  now.
- **Where things may stand.** These are the places that hold today's plant and lamp (`PLANTS`,
  `web/src/rooms/furnish.ts:25`, and `PLACES.lamp`, `web/src/rooms/art/places.ts:9`). No figure's place moves. The
  sizes keep a plain block of that size, standing in the middle of its place, off everybody at work and off every
  object (worked out against all 15 figures at rest and in their gestures):

  | Place | Tiles from the back corner | At most, in art pixels |
  |---|---|---|
  | under the window | 0.5, 3.75 | 24 wide, 34 high |
  | front left | 2.6, 5.4 | 30 wide, 34 high |
  | front right | 5.4, 4.6 | 32 wide, 30 high |
  | by the door | 5.4, 1.6 | 24 wide, 34 high, so the doorway stays in sight |
  | the light | 0.75, 5 | 20 wide, 42 high, as today's lamp |

  A thing stands on one tile. Two never stand on the same place.
- **A wall piece** hangs on the right wall between tile 1.5 and the doorway, 44 pixels along the wall, or on the left
  wall between the corner and the window, 30 along. It ends below the wall's cut edge and doesn't cover the window or
  the doorway, except a second doorway, which stands on the floor line as `DOOR` does
  (`web/src/rooms/art/openings.ts:132`).
- **Colours: none is added.** Everything uses the palette's 32. A floor that isn't planks gets no sunlight and no
  lamplight on it: `o` and `O` are the planks' own colour by day (`web/vendor/sprites/sprites.js:2480`), so on stone
  they are brown stains. The lamplight on the left wall stays, because `e` is that wall's own colour by day. `T` and `C`
  are no floor: at night they are twice as light as the walls.
- **Day and night come from one drawing,** as for everything here: a colour has two values. Each decor holds one thing
  in a lit colour (`Y`, `P`, `Q`, `S` or `s`), so the night doesn't swallow it. Today's lamp counts as one.
- **Nothing in a decor moves.** The count of running animations stays what it is.
- **The decor has a pair of sheets of its own,** `decor-day.png` and `decor-night.png`, with a frame table of their own,
  `web/src/rooms/art/decor-frames.ts` (new, written by the bake). The page asks for the one of its theme after its first
  paint, in an effect. Until it is there, a room with a decor shows today's planks, its object and its figures, and the
  decor's floor and things come in over them. So nothing that was there goes away. If brief 59 is built by then, its
  second sheet already works like this, and this one is one more entry in the same code.
- **Limits:**

  | What | Today | Limit |
  |---|---|---|
  | `day.png`, `night.png`, `frames.ts` | 39.4 KB a sheet | not one byte changes here |
  | a decor sheet, three rooms | none | 7 KB (worked out: 5) |
  | a decor sheet, all 29 rooms | none | 36 KB (worked out: 33) |
  | the page's first load, script and first sheet, gzipped | 71 KB | 80 KB, as today. All 29 decors add about 2 to the script (worked out) |
  | frames a second, 29 rooms, ten figures walking | 60, and 53 while the map is dragged | within five of both |

- **The art is ours.** The block-built room is square blocks, a workbench, a chest and a torch as we draw them. No
  picture, figure, mark or name of any game or product is copied, in this room or another. No letter and no digit.
- **The label stays where it is and as it is.** No decor reaches over the walls.
- **To go live:** the web build, `brief-board deploy`.

## The three rooms

| Room | Floor | Wall | Things | Light | Rug |
|---|---|---|---|---|---|
| gatehouse | flagstones: `V`, single stones in `W`, joints in `t` | left wall, by the corner: a second doorway of the door's size, shut by bars with a keyhole plate | a sentry box by the door; two bollards with a chain, front left | a brazier | no |
| prism-rust | blocks: squares of half a tile in `f` and `n`, joints in `g`. Both walls are squares too, `W` and `V` with joints in `t` | right wall: a torch in a bracket | a workbench made of one block with tools on its top, front left; a chest with a lid by the door | a torch on a post | no |
| scoala-ramna-theme | planks | right wall: a row of hooks with two school bags | one drawing, twice: a pupils' desk with its bench, front left and front right, facing the blackboard. 30 wide and 30 high at most | today's lamp | no |

The object of each stays: the stone arch with its gate up, the glass prism, the blackboard.

## Files you OWN

- New: `web/src/rooms/decor.ts`, `web/src/rooms/decor.test.ts`, `web/src/rooms/art/floors.ts`,
  `web/src/rooms/art/decor/`, `web/src/rooms/art/decor-frames.ts` (by the bake),
  `web/src/assets/rooms/decor-day.png` and `decor-night.png` (by the bake)
- `web/src/rooms/art/shell.ts`, `web/src/rooms/art/sheets.test.ts`, `scripts/bake-rooms.mjs`
- `web/src/rooms/furnish.ts`, `furnish.test.ts`, `RoomPicture.tsx`, `RoomsMap.tsx`, `ways.test.ts`
- `web/e2e/rooms.spec.ts`, `web/e2e/walks.spec.ts`
- `web/DESIGN.md`, `corpus/wiki/room-themes.md`, `rooms.md`, `rooms-art.md`, `glossary.md`, `status.md`,
  `corpus/log.md`

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, `web/vendor/`
- `web/src/rooms/layout.ts`, `ways.ts`, `stage.ts`, `figures.ts`, `poses.ts`, `RoomLabel.tsx`
- `web/src/rooms/art/places.ts`, `web/src/rooms/art/lounge.ts`, `web/src/rooms/art/objects/`
- `web/src/assets/rooms/day.png`, `night.png` and `web/src/rooms/art/frames.ts`: the bake writes them, and they come out
  the same

## What to do

1. Wait for the yes. Take the grids that the drawing left in its folder under `design/`. They are what the owner
   approved, so don't draw them again.
2. Note the sha256 of `day.png`, `night.png` and `frames.ts`. Take a picture of a room that gets no decor, wicket, by
   day and by night, at the opening zoom.
3. Give `shellOf` its last argument. Bake: the three files keep their sha256.
4. Make the packing, the PNG and the frame table in `scripts/bake-rooms.mjs` (from `:54` on) one function that takes a
   list of frames and the names of the files. Call it for the first sheets and for the decor.
5. Write `decor.ts` and let `thingsIn` read it: the floor first, then the wall piece and the rug, all three `flat`, then
   what stands, sorted from the back as today. `busyIn` stays as it is.
6. Let `Sprite` (`web/src/rooms/RoomPicture.tsx:8`) take a decor picture from the decor's table and sheet. `RoomPicture`
   keeps drawing today's shell under a decor's floor.
7. In `RoomsMap.tsx` add the decor's two addresses beside `SHEETS` (`:33`) and its variable beside `--sheet` (`:131`),
   set in an effect after the first paint. Widen the test that a theme loads one sheet (`web/e2e/walks.spec.ts:495`) to
   one of each pair.
8. Write `decor.test.ts`, one case for each rule: the parts and their places, one thing to a place, the sizes, every
   drawn picture used and every used one drawn, no `o`, `O` or `p` on a floor that isn't planks, one lit colour, and a
   wall piece that covers neither window nor doorway. Then the pixel rules that `objects.test.ts` has for the plant
   (`:98` and `:110`), for each decor with its own object: nothing covers anybody at the four places, and nothing grows
   out of the object. Break each rule once and see its test fail.
9. In `ways.test.ts` walk from the builder's desk to all four places of each room with a decor and back.
10. Measure as brief 41 did: 29 rooms, ten figures walking at once, headless Chromium at 390x844 with the CPU slowed
    four times, with and without a drag. Do it for the end state too: in a scratch copy, give each of the 29 names one
    of the three decors. Write both into the outcome.
11. In [rooms-art.md](../../wiki/rooms-art.md) add "How to add a decor": the row in the wiki's table first, the places
    and sizes, the floors, the light, the table, the bake, and the look at it. In [rooms.md](../../wiki/rooms.md) say
    what a decor is and that the first two sheets stay as they are. Add "Decor" to the glossary. It has room for five
    lines before the page is full. Correct `web/DESIGN.md`, "Rooms".

**When another brief came first:**

- **61:** the three new characters are in the tests' list by themselves.
- **59:** its scenes may reach further than today's gestures. The same test holds the decor against them, and a thing
  gives way, never a figure.
- **60 with hallways:** a figure leaves by the open front, so what stands front left and front right must leave the
  doormat's tile free. `ways.test.ts` shows it.
- **60 with rooms wall to wall:** the inner rooms have only low walls and no window, so a wall piece has nowhere to
  hang. This brief is corrected before anybody builds it.

## Acceptance

- [ ] `day.png`, `night.png` and `frames.ts` have the sha256 they had before.
- [ ] The two pictures of wicket's room, before and after, differ in no pixel.
- [ ] The builder's screenshots of the three rooms stand beside the drawing, by day and by night, at 1280x800 and
      390x844. The outcome names every difference.
- [ ] On a scratch board, `brief-board start` on a ticket of prism-rust sends the builder around the workbench and the
      chest to the glass prism, and four runs there show four whole figures.
- [ ] With the decor sheet blocked in the browser's network panel, all rooms stand, with their objects, labels and
      figures.
- [ ] A theme of the board loads one first sheet and one decor sheet, not both pairs. The test at
      `web/e2e/walks.spec.ts:495` says so.
- [ ] Every number of the "Limits" table is in the outcome, and each is under its limit.
- [ ] `npm run check` exits 0, the e2e specs pass and `bash corpus/lint.sh` passes.

## The drawing

The sample for all 29 rooms, so it is drawn with care, and first. Draw it as the real thing: in a scratch copy, as text
grids in the palette's colours, through the bake and on the page. Capture the page. On the yes the grids go into the
repo beside the pictures, in the brief's folder under `design/`, and the builder takes them from there.

**Which rooms:** gatehouse, prism-rust and scoala-ramna-theme as in the table above. In every picture wicket stands
among them as it is today, because for a while rooms with and without a decor stand side by side.

**Who is in them,** with made-up briefs and names:

- gatehouse: a builder at work and the main session, "builder-a" and "controller"
- prism-rust: four at work, a builder, a sketcher, a critic and a helper, to show that nobody is hidden
- scoala-ramna-theme: a builder asleep, from a stale run
- wicket: nobody, with its last run on the label

**Pictures:**

- each room alone at the opening zoom, today beside the proposal, at 1280x800 by day and by night
- each room alone at the opening zoom at 390x844, by day and by night
- the map one step further out at 1280x800, with all four rooms and the lounge, by day and by night
- the map at the furthest zoom at 390x844 by day, where only floors and names are left

**Look for,** before the owner sees it: can each room be named with its label covered? Is any floor louder than the
figures on it? Does the name still catch the eye first?

**The owner answers, with the yes:**

1. Is this the right strength for all 29 rooms, or too much, or too little? A room gets one floor, one piece on the
   wall, two things and a light.
2. prism-rust: does the glass prism stay in the middle of the block room, or does the workbench take its place? The
   drawing and this brief have the prism. One more picture, by day at 1280x800, shows the workbench there. If it wins,
   the workbench becomes the project's object, the prism's file goes, and front left stays empty.
