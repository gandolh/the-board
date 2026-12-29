# Brief 64: The rooms of the other apps

**Blocked by:** the owner's yes to its drawing on the design board

**Depends on:** brief 62. Briefs 63 to 67 change the same table and the same sheets, so they are built one after
another.

**Builder:** Sonnet: the grids come from the approved drawing, and tests hold the places.

**Before you start:** run `brief-board guide`, and read [room-themes.md](../../wiki/room-themes.md) and
[rooms-art.md](../../wiki/rooms-art.md), "How to add a decor".

Filed 2026-12-30.

## Context

Brief 62 built the way a room gets a decor (a floor, a piece on a wall, two things that stand, a light) and drew the
three rooms that the owner judged first. This brief gives six more rooms theirs: almanac, brief-board,
educational-platform, lantern, orangery and oriel. They are the apps that brief 63 leaves.

The themes are from each project's README. The reasons are in [room-themes.md](../../wiki/room-themes.md).

## Decisions

All settled. None of them is open. The questions of taste are under "The drawing".

- **The rules are brief 62's:** the places and their sizes, no new colour, no letter or digit, nothing that moves, no
  light on a floor that isn't planks, our own drawings only. Nothing of the way it works changes here.
- **The six rooms.** Sizes are in art pixels, width by height, and they are limits.

  | Room | Floor, rug | Wall | First thing | Second thing | Light |
  |---|---|---|---|---|---|
  | almanac | planks, rug | right: a round clock with two hands and four ticks, 24x26 | a tall clock with a pendulum, by the door, 16x34 | an hourglass on a small table, front left, 20x28 | lamp |
  | brief-board | planks | right: a departures board with rows of blank flaps, 44x22 | a table with a small model of a room on it, front left, 30x26 | a frame with three levers, front right, 24x24 | lamp |
  | educational-platform | planks | right: a pulled-down screen with bars for lines of code, 40x28, in `s` and `S` | two raised rows of benches, front left, 30x30 | a small desk with a laptop, by the door, 24x26 | lamp |
  | lantern | planks, rug | right: a white screen between two curtains, 44x30, the screen in `P`, the curtains in `R` | a pair of folding seats, front left, 30x26 | a stand with a bag of popcorn, by the door, 16x28 | lamp |
  | orangery | flagstones | right: a trellis with a climbing plant, 44x30, in `L` and `l` | a crate with four bottles, front left, 24x22 | a rack with three pots of seedlings, by the door, 24x28 | lamp |
  | oriel | planks | right: four small screens, two over two, 36x28, in `s` with lines in `S` | a telescope on a stand, under the window and turned to it, 24x34 | a switchboard with plugged cords, by the door, 24x30 | lamp |

- **The rug stays or goes as the table says.** Where it says nothing, there is none.
- **No new floor.** Flagstones are there since brief 62.
- **Nothing here is data.** The clocks show one fixed time. The flaps are blank. The four bottles are always four full
  ones, because the board knows nothing of anybody's day.
- **The pendulum and the levers stand still,** as everything in a decor does.
- **The decor sheet stays under 19 KB** with briefs 62, 63 and these six (worked out: about 16).
- **To go live:** the web build, `brief-board deploy`.

## Files you OWN

- New: `web/src/rooms/art/decor/almanac.ts`, `brief-board.ts`, `educational-platform.ts`, `lantern.ts`, `orangery.ts`,
  `oriel.ts`
- `web/src/rooms/decor.ts`, `web/src/rooms/decor.test.ts`
- `web/src/rooms/art/decor-frames.ts`, `web/src/assets/rooms/decor-day.png` and `decor-night.png` (by the bake)
- `corpus/wiki/room-themes.md`, `rooms-art.md`, `status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, `web/vendor/`, `scripts/`, the rest of `web/src/`. If a rule of brief 62 has to change
  for one of these rooms, stop and say so.

## What to do

1. Wait for the yes. Take the grids from the drawing's folder under `design/`.
2. Add the six files and the six rows of `decor.ts`, with the projects spelled as the board spells them.
3. Bake, and run `decor.test.ts` and `ways.test.ts`: every rule runs over every decor. A thing that covers somebody at
   work or touches the object moves to another free place of the table in brief 62. It never pushes a figure.
4. Look at the six beside each other at the opening zoom, by day and by night, with their labels covered. Then
   educational-platform beside scoala-ramna-theme: raised rows and a screen against low desks and school bags.
5. In [room-themes.md](../../wiki/room-themes.md) say that these six are drawn. Write into
   [rooms-art.md](../../wiki/rooms-art.md) only what the next room needs to know. Then the log and the status line.

## Acceptance

- [ ] Screenshots of the six rooms beside the drawing, by day and by night, at 1280x800 and 390x844. The outcome names
      every difference.
- [ ] `day.png`, `night.png` and `frames.ts` have the sha256 they had before.
- [ ] The existing test "Pause motion stops everything" in `web/e2e/walks.spec.ts` passes unchanged. It counts the
      animations of lantern's room, so a decor that moved would fail it.
- [ ] On a scratch board four runs in oriel show four whole figures.
- [ ] Each decor sheet is under 19 KB, and the page's first load under 80 KB gzipped.
- [ ] `npm run check` exits 0, the e2e specs pass and `bash corpus/lint.sh` passes.

## The drawing

After the yes to brief 62's, whose strength these six follow. Draw them as text grids through the bake in a scratch
copy, on the page itself. On the yes the grids go into the repo beside the pictures, for the builder.

**Who is in them,** with made-up briefs: a builder at work in brief-board and in lantern, the main session in almanac,
four figures in oriel, one asleep in educational-platform, nobody in orangery.

**Pictures:**

- each of the six rooms alone at the opening zoom, today beside the proposal, at 1280x800 and at 390x844, by day and by
  night
- the map with the six and the lounge at 1280x800, one step further out, by day and by night
- educational-platform and scoala-ramna-theme side by side without their labels, by day

**The owner answers, with the yes:**

1. brief-board's own room holds a small model of a room, as a joke about this page. Does it stay, or is it a plain
   table with cards? The drawing shows the model.
2. Is there a theme among the six you would swap?
