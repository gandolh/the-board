# Brief 61: Three more characters in the lounge

**Depends on:** brief 58, and my-personal-skills tasks 160 (the researcher's look) and 161 (the looks of
`brief-writer` and `code-finder`).

**Builder:** Opus for the lounge's places, which tests hold tightly.

**Before you start:** run `brief-board guide`, and read [rooms.md](../../wiki/rooms.md) and
[rooms-art.md](../../wiki/rooms-art.md), "The lounge".

Filed 2026-12-29.

## Context

The cast of the Rooms page is the skills library's agents and the main session. The lounge has 14 desks
(`LOUNGE_PLACES.desks` in `web/src/rooms/art/places.ts:58`). Since the page was built the library gained two agents,
`brief-writer` and `code-finder`. A visit of either is drawn as the plain helper today. The owner also asked on
2026-12-29 for a researcher who should "draw on whiteboard, erase, think", and no character stands for research
helpers.

The `sprites` library draws the three looks. This brief gives them a desk and a name on the page.

## Decisions

All settled. None of them is open.

- **Three more desks, 17 in all,** in the lounge's 12x8 tiles. The sofa, the cat and the door stay where they are. If
  17 desks leave no free way to every seat, stop and say so in the hand-back. A larger lounge moves the map, and that
  is drawn first.
- **The names are the agents' own:** `brief-writer`, `code-finder` and `researcher`. A visit with one of these names
  is drawn as that character (`visitorOf`), and a run's author never is, as today.
- **`researcher` is nobody's agent type yet.** It is the name a session reports for a research helper. Until some
  skill does, its desk says "Never reported", which is true.
- **The list's "Lounge" has 17 lines,** and the sign on the map counts from the data as today.
- **Nothing else changes:** no new gesture is drawn here, and a character works with whatever scenes the vendored
  library gives it.
- **To go live:** the web build, `brief-board deploy`.

## Files you OWN

- `web/src/rooms/art/places.ts`, `lounge.ts`, `furniture.ts` and their tests, `scripts/bake-rooms.mjs`,
  `web/src/assets/rooms/`
- `web/vendor/sprites/` (written by the vendor script only)
- `web/src/rooms/figures.ts`, `poses.ts`, `RoomsList.tsx` and their tests, `web/e2e/rooms.spec.ts`
- `README.md` and `docs/images/rooms.webp`, if the lounge in the picture changed
- `corpus/wiki/rooms.md`, `corpus/wiki/rooms-art.md`, `corpus/wiki/status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, `web/src/rooms/stage.ts`, the rest of `web/src/`.

## What to do

1. Vendor the library at the version that has the three looks, and bake.
2. Place three desks with their seats. The tests of `places.test.ts` hold that every seat is reached from the door
   over free tiles and that no desk hides another figure above the shoes. Keep both.
3. Add the three names wherever the 14 are listed by hand. `AGENTS` comes from the desks, so most places follow.
4. Look at the lounge at the opening zoom by day and by night: 17 figures told apart by the outline of head and thing.
5. Retake the README's picture from demo data if the lounge moved, as `docs/images/shots.md` says.
6. Update the wiki pages (the cast is 16 agents and the main session), the log and the status line.

## Acceptance

- [ ] `brief-board visit <ticket> brief-writer` on a scratch board sends the writer, not a helper, from its own desk.
      The same for `code-finder` and `researcher`.
- [ ] The lounge shows 17 seated figures, and the list 17 lines.
- [ ] The first sheets stay under 45 KB each and the page's first load under 80 KB gzipped.
- [ ] `npm run check` exits 0, the e2e specs pass and `bash corpus/lint.sh` passes.

## Outcome (2026-12-30)

Built as `(brief 61)`, not deployed.

- **The desks:** `brief-writer` at `lowerRight(3, 1)`, at the head of the builder's column, `code-finder` and `researcher`
  at `lowerLeft(6, 2)` and `lowerLeft(8, 2)`, a row above the controller and the design director. The lounge stays 12x8,
  and the tests of `places.test.ts` hold as they were: every seat is reached, and nobody is hidden.
- **Looked at** by day and by night at the opening zoom on a scratch board: 17 figures, each told apart. On a 390 px
  phone the lounge is wider than the screen at the opening zoom.
- **Visits** made with `brief-board visit` under the three names each walked from that agent's own desk to the ticket's
  room, under that character. The list had 17 lines.
- **Weight:** first sheets 43.7 KB (limit 45), second sheets 23.2 KB (limit 30), first load 77.7 KB (limit 80).
- **Tests:** the counts and hand-written lists of the cast grew by three. The spec of the still pictures got a fifth room,
  because a room draws four figures and 17 need five.
- **README picture** taken again; it is 95 KB, from 78. The recipe now takes it three seconds after the second zoom, so
  that the three walkers are not behind a wall.
- **Files beyond the list:** `web/e2e/walks.spec.ts`, which holds the cast by hand, and `docs/images/shots.md`.
- **Not checked here:** the page on a phone and with a real graphics card.
- **To go live:** `brief-board deploy`, then open Rooms and look at the lounge.
