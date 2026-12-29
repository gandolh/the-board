# Brief 63: The rooms of books and papers

**Blocked by:** the owner's yes to its drawing on the design board

**Depends on:** brief 62. Briefs 63 to 67 change the same table and the same sheets, so they are built one after
another.

**Builder:** Sonnet: the grids come from the approved drawing, and tests hold the places.

**Before you start:** run `brief-board guide`, and read [room-themes.md](../../wiki/room-themes.md) and
[rooms-art.md](../../wiki/rooms-art.md), "How to add a decor".

Filed 2026-12-30.

## Context

Brief 62 built the way a room gets a decor (a floor, a piece on a wall, two things that stand, a light) and drew the
three rooms that the owner judged first. This brief gives six more rooms theirs: atrium, gazette, newspapper, Readarr,
satchel and shelfmark. They come together because they are the ones that look alike: four hold books or letters. Drawn
in one go, they can be told apart in one look.

The themes are from each project's README. The reasons are in [room-themes.md](../../wiki/room-themes.md).

## Decisions

All settled. None of them is open. The questions of taste are under "The drawing".

- **The rules are brief 62's:** the places and their sizes, no new colour, no letter or digit, nothing that moves, no
  light on a floor that isn't planks, our own drawings only. Nothing of the way it works changes here.
- **The six rooms.** Sizes are in art pixels, width by height, and they are limits.

  | Room | Floor, rug | Wall | First thing | Second thing | Light |
  |---|---|---|---|---|---|
  | atrium | flagstones, rug | right: rows of books between two flat pillars, 44x30 | a stone column, by the door, 16x34 | a low basin of water, front left, 30x18, the water in `P` and `Q` | lamp |
  | gazette | planks | right: a plain paper backdrop on its roll, 40x30, in `r` | a camera on a tripod, front left, 22x34 | a stool with a pile of prints, by the door, 16x24 | a ring lamp on a stand, 20x42 |
  | newspapper | planks | right: a line with three sheets hung to dry, 44x18 | a type case with a slanted top, by the door, 24x30 | a tied bundle of papers, front left, 28x16 | lamp |
  | Readarr | planks | right: a hatch with one book on its sill, 30x24 | a stack of parcels, front left, 30x28 | headphones on a stand, under the window, 16x26 | lamp |
  | satchel | planks, rug | right: pigeonholes with letters, 40x28 | a letter box on a foot, by the door, 18x32, in plum (`r`, `R`) | a coat stand with a bag, under the window, 16x34 | lamp |
  | shelfmark | planks, rug | right: two long shelves full of books with one gap, 44x30 | library steps, by the door, 24x32 | a pile of books with a hand scanner on it, front left, 24x20 | lamp |

- **The rug stays or goes as the table says.** Where it says nothing, there is none.
- **No new floor.** Flagstones are there since brief 62.
- **What tells the three book rooms apart is the outline,** before the colours: pillars in atrium, parcels in Readarr,
  steps in shelfmark. Today's wall shelf is not used again in any of them.
- **The decor sheet stays under 13 KB** with these six (worked out: about 10.5).
- **To go live:** the web build, `brief-board deploy`.

## Files you OWN

- New: `web/src/rooms/art/decor/atrium.ts`, `gazette.ts`, `newspapper.ts`, `Readarr.ts`, `satchel.ts`, `shelfmark.ts`
- `web/src/rooms/decor.ts`, `web/src/rooms/decor.test.ts`
- `web/src/rooms/art/decor-frames.ts`, `web/src/assets/rooms/decor-day.png` and `decor-night.png` (by the bake)
- `corpus/wiki/room-themes.md`, `rooms-art.md`, `status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, `web/vendor/`, `scripts/`, the rest of `web/src/`. If a rule of brief 62 has to change
  for one of these rooms, stop and say so.

## What to do

1. Wait for the yes. Take the grids from the drawing's folder under `design/`.
2. Add the six files and the six rows of `decor.ts`, with the projects spelled as the board spells them. `Readarr` has
   a capital.
3. Bake, and run `decor.test.ts` and `ways.test.ts`: every rule runs over every decor. A thing that covers somebody at
   work or touches the object moves to another free place of the table in brief 62. It never pushes a figure.
4. Look at the six beside each other at the opening zoom, by day and by night, with their labels covered.
5. In [room-themes.md](../../wiki/room-themes.md) say that these six are drawn. Write into
   [rooms-art.md](../../wiki/rooms-art.md) only what the next room needs to know. Then the log and the status line.

## Acceptance

- [ ] Screenshots of the six rooms beside the drawing, by day and by night, at 1280x800 and 390x844. The outcome names
      every difference.
- [ ] `day.png`, `night.png` and `frames.ts` have the sha256 they had before.
- [ ] On a scratch board four runs in Readarr show four whole figures, and a builder that `brief-board start` sends to
      atrium walks around the column and the basin.
- [ ] Each decor sheet is under 13 KB, and the page's first load under 80 KB gzipped.
- [ ] `npm run check` exits 0, the e2e specs pass and `bash corpus/lint.sh` passes.

## The drawing

After the yes to brief 62's, whose strength these six follow. Draw them as text grids through the bake in a scratch
copy, on the page itself. On the yes the grids go into the repo beside the pictures, for the builder.

**Who is in them,** with made-up briefs: a builder at work in atrium and in newspapper, a sketcher and a critic in
gazette, four figures in Readarr, one asleep in satchel, nobody in shelfmark.

**Pictures:**

- each of the six rooms alone at the opening zoom, today beside the proposal, at 1280x800 and at 390x844, by day and by
  night
- the map with the six and the lounge at 1280x800, one step further out, by day and by night
- atrium, Readarr and shelfmark side by side without their labels, by day and by night

**The owner answers, with the yes:**

1. Without their names, can you tell atrium, Readarr and shelfmark apart?
2. gazette is a photo studio here, because each slide is a picture and its numbers. Is that right, or is it a meeting
   room with a table and a wall screen? The drawing shows the studio.
