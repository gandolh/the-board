# Brief 67: The rooms of the platform

**Blocked by:** the owner's yes to its drawing on the design board

**Depends on:** briefs 62 and 66, which draws the checked floor. Briefs 63 to 67 change the same table and the same
sheets, so they are built one after another. This one is last, because it takes the README's picture.

**Builder:** Sonnet: the grids come from the approved drawing, and tests hold the places.

**Before you start:** run `brief-board guide`, and read [room-themes.md](../../wiki/room-themes.md) and
[rooms-art.md](../../wiki/rooms-art.md), "How to add a decor".

Filed 2026-12-30.

## Context

Brief 62 built the way a room gets a decor (a floor, a piece on a wall, two things that stand, a light) and drew the
three rooms that the owner judged first. This brief gives the last five rooms theirs: just-a-bot, my-personal-skills,
vps-deploy, wicket and wzd_auth, the projects that the others run on.

The themes are from each project's README. The reasons are in [room-themes.md](../../wiki/room-themes.md).

## Decisions

All settled. None of them is open. The question of taste is under "The drawing".

- **The rules are brief 62's:** the places and their sizes, no new colour, no letter or digit, nothing that moves, no
  light on a floor that isn't planks, our own drawings only. Nothing of the way it works changes here.
- **The five rooms.** Sizes are in art pixels, width by height, and they are limits.

  | Room | Floor, rug | Wall | First thing | Second thing | Light |
  |---|---|---|---|---|---|
  | just-a-bot | checks | right: a dartboard under a string of small lamps, 40x28, the lamps in `Y` | a slot machine with three blank reels, by the door, 18x34 | a table with a cloth in `j`, two dice and counters, front left, 30x22 | lamp |
  | my-personal-skills | planks | right: a shelf with tins and a plane, 44x18 | a bench with a vice, front left, 30x28 | an open toolbox, by the door, 24x18 | lamp |
  | vps-deploy | steel plates | right: a tray of thick cables, two of them hanging down, 44x26 | a pallet with two strapped crates, front left, 30x30 | a floor fan, by the door, 22x28 | lamp |
  | wicket | checks | right: a hatch with its shutter down, 32x26 | a rope between two posts, front left, 30x26 | a bench without a back, front right, 30x22 | lamp |
  | wzd_auth | steel plates | right: a block of locker doors, four by three, one of them open, 44x30 | a stand with keys on hooks, by the door, 22x32 | a guard's desk with an open book, front left, 30x28 | lamp |

- **There is no rug in any of the five.**
- **One new floor, steel plates:** `t` with joints in `j`, a tile each, in `web/src/rooms/art/floors.ts`.
- **Nothing here is data.** Reels, dice and shutters show no number. The dice have blots in place of a count.
- **The decor sheet stays under 36 KB** with all 29 rooms (worked out: about 33).
- **The README's picture is taken again,** once, from demo data. It shows churchix, lantern, orangery, trips and wicket,
  and with this brief all five have their decor.
- **To go live:** the web build, `brief-board deploy`.

## Files you OWN

- New: `web/src/rooms/art/decor/just-a-bot.ts`, `my-personal-skills.ts`, `vps-deploy.ts`, `wicket.ts`, `wzd_auth.ts`
- `web/src/rooms/art/floors.ts`, `web/src/rooms/decor.ts`, `web/src/rooms/decor.test.ts`
- `web/src/rooms/art/decor-frames.ts`, `web/src/assets/rooms/decor-day.png` and `decor-night.png` (by the bake)
- `docs/images/rooms.webp`, `docs/images/shots.md`
- `corpus/wiki/room-themes.md`, `rooms.md`, `rooms-art.md`, `status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, `web/vendor/`, `scripts/`, the rest of `web/src/`. If a rule of brief 62 has to change
  for one of these rooms, stop and say so.

## What to do

1. Wait for the yes. Take the grids from the drawing's folder under `design/`.
2. Add the floor, the five files and the five rows of `decor.ts`, with the projects spelled as the board spells them:
   `wzd_auth` has an underscore.
3. Bake, and run `decor.test.ts` and `ways.test.ts`: every rule runs over every decor. A thing that covers somebody at
   work or touches the object moves to another free place of the table in brief 62. It never pushes a figure.
4. Look at the five beside each other at the opening zoom, by day and by night, with their labels covered. Then the
   table of just-a-bot beside the one of imbatranim-apps.
5. Measure the finished page as brief 62 did, with the 29 real names: frames a second while ten figures walk, with and
   without a drag, the weight of each sheet and of the script.
6. Take `docs/images/rooms.webp` again as `docs/images/shots.md` says under "Rooms", and correct its date and its line.
7. In [room-themes.md](../../wiki/room-themes.md) say that all 29 are drawn. The measured numbers go into
   [rooms.md](../../wiki/rooms.md), "What it costs". Then the log and the status line.

## Acceptance

- [ ] Screenshots of the five rooms beside the drawing, by day and by night, at 1280x800 and 390x844. The outcome names
      every difference.
- [ ] `day.png`, `night.png` and `frames.ts` have the sha256 they had before.
- [ ] A screenshot of the whole map with the 29 projects that have an object, at the furthest zoom, by day and by night.
- [ ] Each decor sheet is under 36 KB, the page's first load under 80 KB gzipped, and the frame rate within five of the
      60 and the 53 that brief 41 measured.
- [ ] `npm run check` exits 0, the e2e specs pass and `bash corpus/lint.sh` passes.

## The drawing

After the yes to brief 62's, whose strength these five follow. Draw them as text grids through the bake in a scratch
copy, on the page itself. On the yes the grids go into the repo beside the pictures, for the builder.

**Who is in them,** with made-up briefs: a builder at work in vps-deploy and in my-personal-skills, four figures in
just-a-bot, the owner-steps character in wzd_auth, one asleep in wicket.

**Pictures:**

- each of the five rooms alone at the opening zoom, today beside the proposal, at 1280x800 and at 390x844, by day and
  by night
- the map with the five and the lounge at 1280x800, one step further out, by day and by night
- the whole map with all 29 rooms at 1280x800, at the furthest zoom, by day and by night: the first time that the owner
  sees every room in its decor

**The owner answers, with the yes:**

1. With all 29 on one map, is there a room you would change, or a floor that is too loud beside its neighbours?
