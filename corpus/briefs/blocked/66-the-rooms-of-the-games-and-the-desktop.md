# Brief 66: The rooms of the games and the desktop

**Blocked by:** the owner's yes to its drawing on the design board

**Depends on:** brief 62. Briefs 63 to 67 change the same table and the same sheets, so they are built one after
another.

**Builder:** Sonnet: the grids come from the approved drawing, and tests hold the places.

**Before you start:** run `brief-board guide`, and read [room-themes.md](../../wiki/room-themes.md) and
[rooms-art.md](../../wiki/rooms-art.md), "How to add a decor".

Filed 2026-12-30.

## Context

Brief 62 built the way a room gets a decor (a floor, a piece on a wall, two things that stand, a light) and drew the
three rooms that the owner judged first, prism-rust among them. This brief gives four more rooms theirs: 3D-sandbox and
game-engine, the other two games, and imbatranimOS with imbatranim-apps, the desktop and its apps.

The themes are from each project's README. The reasons are in [room-themes.md](../../wiki/room-themes.md).

## Decisions

All settled. None of them is open. The questions of taste are under "The drawing".

- **The rules are brief 62's:** the places and their sizes, no new colour, no letter or digit, nothing that moves, no
  light on a floor that isn't planks, our own drawings only. Nothing of the way it works changes here.
- **The four rooms.** Sizes are in art pixels, width by height, and they are limits.

  | Room | Floor, rug | Wall | First thing | Second thing | Light |
  |---|---|---|---|---|---|
  | 3D-sandbox | planks | right: a floor plan, lines in `C` on a sheet in `j`, 42x28 | a tilted drawing table, front left, 30x30 | a sundial on a foot, under the window, 18x28 | lamp |
  | game-engine | checks | right: a shelf with three prizes, 42x20 | a pinball table, front left, 30x30, its top lit in `S` | a tall stool, by the door, 14x20 | lamp |
  | imbatranim-apps | checks | right: a hatch with a row of cups, 32x24 | a round table with cards laid out, front left, 30x22 | a water cooler, by the door, 16x34, the water in `Q` | lamp |
  | imbatranimOS | planks, rug | right: three framed pictures of different sizes, 40x28 | a rocking chair, front left, 28x32 | an old radio on a chest, by the door, 24x30 | lamp |

- **The rug stays or goes as the table says.** Where it says nothing, there is none.
- **One new floor, checks:** `W` and `V`, a tile each, without joints, in `web/src/rooms/art/floors.ts`. Brief 67 uses
  it too.
- **The prizes are plain shapes,** a ball, a bear and a boat. They are no character of these games or of any other. The
  cards are blank and the pictures in the frames show hills.
- **The decor sheet stays under 30 KB** with briefs 62 to 65 and these four (worked out: about 27).
- **To go live:** the web build, `brief-board deploy`.

## Files you OWN

- New: `web/src/rooms/art/decor/3D-sandbox.ts`, `game-engine.ts`, `imbatranim-apps.ts`, `imbatranimOS.ts`
- `web/src/rooms/art/floors.ts`, `web/src/rooms/decor.ts`, `web/src/rooms/decor.test.ts`
- `web/src/rooms/art/decor-frames.ts`, `web/src/assets/rooms/decor-day.png` and `decor-night.png` (by the bake)
- `corpus/wiki/room-themes.md`, `rooms-art.md`, `status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, `web/vendor/`, `scripts/`, the rest of `web/src/`. If a rule of brief 62 has to change
  for one of these rooms, stop and say so.

## What to do

1. Wait for the yes. Take the grids from the drawing's folder under `design/`.
2. Add the floor, the four files and the four rows of `decor.ts`, with the projects spelled as the board spells them:
   `3D-sandbox` and `imbatranimOS` have capitals.
3. Bake, and run `decor.test.ts` and `ways.test.ts`: every rule runs over every decor. A thing that covers somebody at
   work or touches the object moves to another free place of the table in brief 62. It never pushes a figure.
4. Look at the four beside each other at the opening zoom, by day and by night, with their labels covered.
5. In [room-themes.md](../../wiki/room-themes.md) say that these four are drawn. Write into
   [rooms-art.md](../../wiki/rooms-art.md) only what the next room needs to know. Then the log and the status line.

## Acceptance

- [ ] Screenshots of the four rooms beside the drawing, by day and by night, at 1280x800 and 390x844. The outcome names
      every difference.
- [ ] `day.png`, `night.png` and `frames.ts` have the sha256 they had before.
- [ ] On a scratch board four runs in game-engine show four whole figures between the cabinet and the pinball table.
- [ ] Each decor sheet is under 30 KB, and the page's first load under 80 KB gzipped.
- [ ] `npm run check` exits 0, the e2e specs pass and `bash corpus/lint.sh` passes.

## The drawing

After the yes to brief 62's, whose strength these four follow. Draw them as text grids through the bake in a scratch
copy, on the page itself. On the yes the grids go into the repo beside the pictures, for the builder.

**Who is in them,** with made-up briefs: a builder at work in imbatranimOS, four figures in game-engine, a critic and
the main session in 3D-sandbox, one asleep in imbatranim-apps.

**Pictures:**

- each of the four rooms alone at the opening zoom, today beside the proposal, at 1280x800 and at 390x844, by day and by
  night
- the map with the four, prism-rust and the lounge at 1280x800, one step further out, by day and by night

**The owner answers, with the yes:**

1. imbatranimOS is the grandparents' sitting room, after its name, with the old computer in the middle. Is that the
   joke you want, or is it a computer room? The drawing shows the sitting room.
2. Is there a theme among the four you would swap?
