# Brief 65: The rooms of the websites and the thesis

**Blocked by:** the owner's yes to its drawing on the design board

**Depends on:** brief 62. Briefs 63 to 67 change the same table and the same sheets, so they are built one after
another.

**Builder:** Sonnet: the grids come from the approved drawing, and tests hold the places.

**Before you start:** run `brief-board guide`, and read [room-themes.md](../../wiki/room-themes.md) and
[rooms-art.md](../../wiki/rooms-art.md), "How to add a decor".

Filed 2026-12-30.

## Context

Brief 62 built the way a room gets a decor (a floor, a piece on a wall, two things that stand, a light) and drew the
three rooms that the owner judged first. This brief gives five more rooms theirs: churchix, comercial-website,
presentation-sites and trips, which are websites, and master-thesis-research.

The themes are from each project's README. The reasons are in [room-themes.md](../../wiki/room-themes.md).

## Decisions

All settled. None of them is open. The questions of taste are under "The drawing".

- **The rules are brief 62's:** the places and their sizes, no new colour, no letter or digit, nothing that moves, no
  light on a floor that isn't planks, our own drawings only. Nothing of the way it works changes here.
- **The five rooms.** Sizes are in art pixels, width by height, and they are limits.

  | Room | Floor, rug | Wall | First thing | Second thing | Light |
  |---|---|---|---|---|---|
  | churchix | flagstones, rug | right: two narrow arched windows of coloured glass, 36x30, in `i`, `r`, `H` and `P` | a wooden pew with a high back, front left, 30x26 | a small table with slips of paper, by the door, 22x22 | a tray of sand on legs with thin candles, 20x34 |
  | comercial-website | flagstones | right: a rack of rolled sheets, 44x26 | a pair of scales on a post, by the door, 22x34 | a basket of rolls, front left, 22x26 | lamp |
  | master-thesis-research | moon dust | right: a wide pane in `k` with stars and the Earth as a disc, 44x28 | a small lander on four legs, front left, 30x34 | a blank flag on a pole, by the door, 16x34 | a work lamp on a stand, 20x40 |
  | presentation-sites | flagstones | right: two blank shop signs on brackets, one round and one square, 40x24 | a bench with slats, front left, 30x22 | a blank pavement board, by the door, 16x26 | a street lamp, 18x42 |
  | trips | planks, rug | right: a large map with a dotted route and three pins, 44x28 | a signpost with three blank arms, by the door, 24x34 | a backpack with a rolled mat, front left, 20x28 | lamp |

- **The rug stays or goes as the table says.** Where it says nothing, there is none.
- **One new floor, moon dust:** `V` with a few craters in `t` and `W`, in `web/src/rooms/art/floors.ts`. Its walls,
  window and doorway are today's. A star is two pixels, because the bake refuses a pixel that stands alone.
- **No sacred picture in churchix:** no icon, no cross and no face. At this size a face becomes a caricature, and
  churchix is a starting point that each parish fills with its own.
- **The decor sheet stays under 25 KB** with briefs 62 to 64 and these five (worked out: about 22).
- **To go live:** the web build, `brief-board deploy`.

## Files you OWN

- New: `web/src/rooms/art/decor/churchix.ts`, `comercial-website.ts`, `master-thesis-research.ts`,
  `presentation-sites.ts`, `trips.ts`
- `web/src/rooms/art/floors.ts`, `web/src/rooms/decor.ts`, `web/src/rooms/decor.test.ts`
- `web/src/rooms/art/decor-frames.ts`, `web/src/assets/rooms/decor-day.png` and `decor-night.png` (by the bake)
- `corpus/wiki/room-themes.md`, `rooms-art.md`, `status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, `web/vendor/`, `scripts/`, the rest of `web/src/`. If a rule of brief 62 has to change
  for one of these rooms, stop and say so.

## What to do

1. Wait for the yes. Take the grids from the drawing's folder under `design/`.
2. Add the floor, the five files and the five rows of `decor.ts`, with the projects spelled as the board spells them.
   `comercial-website` has one "m".
3. Bake, and run `decor.test.ts` and `ways.test.ts`: every rule runs over every decor. A thing that covers somebody at
   work or touches the object moves to another free place of the table in brief 62. It never pushes a figure.
4. Look at the five beside each other at the opening zoom, by day and by night, with their labels covered. Then the pew
   beside the bench.
5. In [room-themes.md](../../wiki/room-themes.md) say that these five are drawn. Write into
   [rooms-art.md](../../wiki/rooms-art.md) only what the next room needs to know. Then the log and the status line.

## Acceptance

- [ ] Screenshots of the five rooms beside the drawing, by day and by night, at 1280x800 and 390x844. The outcome names
      every difference.
- [ ] `day.png`, `night.png` and `frames.ts` have the sha256 they had before.
- [ ] On a scratch board four runs in master-thesis-research show four whole figures between the lander and the rover.
- [ ] Each decor sheet is under 25 KB, and the page's first load under 80 KB gzipped.
- [ ] `npm run check` exits 0, the e2e specs pass and `bash corpus/lint.sh` passes.

## The drawing

After the yes to brief 62's, whose strength these five follow. Draw them as text grids through the bake in a scratch
copy, on the page itself. On the yes the grids go into the repo beside the pictures, for the builder.

**Who is in them,** with made-up briefs: a builder at work in trips and in churchix, a sketcher and a judge in
presentation-sites, four figures in master-thesis-research, one asleep in comercial-website.

**Pictures:**

- each of the five rooms alone at the opening zoom, today beside the proposal, at 1280x800 and at 390x844, by day and
  by night
- the map with the five and the lounge at 1280x800, one step further out, by day and by night

**The owner answers, with the yes:**

1. churchix is a church porch with candles and coloured glass, and has no icon and no cross. Is that right?
2. master-thesis-research stands on the Moon and still has the room's own window, with its hills and its sun. Does the
   window stay, or does it show stars too? The drawing keeps the window. One more picture, by night, has the stars.
