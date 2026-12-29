# Brief 57: A figure walks straight to its next room

**Depends on:** none.

**Builder:** Opus: one rule in the function that decides who walks, and every rule it already has must hold.

**Before you start:** run `brief-board guide`, and read [rooms.md](../../wiki/rooms.md), "Who is on it, and how they
walk".

Filed 2026-12-29. Line numbers are from that day.

## Context

The owner, 2026-12-29: a designer "works on something, and when it stops and we start another designer for another
project, we should make him move from one room to another."

Today that never happens. `follow` in `web/src/rooms/stage.ts:29` gives a new figure a body through `take` (`:41`).
`take` hands over a free figure of the same character only when that figure is at its desk, or when the new place is a
desk. So when the board says in one answer that the work in A has ended and work of the same kind in B has begun, the
figure in A walks to the lounge's door and is gone there, and another one comes out of that door and walks to B. The
research is in [research-rooms-trades-and-ways.md](../../wiki/research-rooms-trades-and-ways.md), "Why nobody walks
from room to room".

## Decisions

All settled. None of them is open.

- **A figure whose work has ended takes the work of its character that begins in another room in the same answer.** It
  keeps its key, takes the new figure with its name, and walks from where it stands to its new place. Nobody comes out
  of the lounge's door for that work, and nobody goes home.
- **The character decides, not the author's name.** `builder-a` ends in A and `builder-b` begins in B: one builder
  walks from A to B, and its name tag says `builder-b` from the first step. The owner's words are "another designer",
  and "make him move".
- **A figure on its way out is taken too.** One that walks to the lounge's door, or home to its desk, turns to the new
  room where it is seen. `take` does this today for a figure on its way to a desk, and the rule now holds for both.
- **The helper is never handed over.** It stands for every name that is no agent's, so two helpers are two different
  somebodies.
- **With several, the order of the lists decides.** The new figures in the order `figuresOf` gives them, the free ones
  in the order they stand in `actors`. The first free one of the same character is taken. No distances are compared.
- **What stays as it is:**
  - Work that begins in B while A is still open is two figures (owner, 2026-12-22).
  - A run that passes to another author on the same ticket: the first goes home and the second comes (brief 41, held
    by a test).
  - New work in the room where the old one ended: the old figure goes and the new one comes. The page can't tell this
    from a pass without the ticket, and a figure that only changes its name tag shows nothing.
  - The first answer, a hidden tab, reduced motion and paused motion place everybody without a walk.
- **A figure that waits in its room for later work is not part of this brief.** How long it may wait is the owner's
  call, asked on 2026-12-29.
- **To go live:** the web build, `brief-board deploy`.

## Files you OWN

- `web/src/rooms/stage.ts`, `web/src/rooms/stage.test.ts`
- `web/e2e/walks.spec.ts` and its fixtures
- `corpus/wiki/rooms.md`, `corpus/wiki/status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, `web/src/rooms/art/`, `web/src/rooms/figures.ts` and the rest of `web/src/`.

## What to do

1. Write the failing cases first in `stage.test.ts`, beside "a second run opens":
   - an end in A and a start in B in one answer, same character: one actor, the same key, a walk from A's place to
     B's, no leaver and nobody from the lounge's door;
   - the same with two authors' names, and the actor's figure carries the new name;
   - two ends and one start: one is handed over and the other goes home;
   - a figure on its way to the lounge's door when the start comes: it turns;
   - two helpers, one ending and one beginning: no hand-over;
   - a pass on one ticket and new work in the same room behave as the tests above them say today.
2. Change `take` so that the cases pass. Keep it one function, and keep the comment above it true.
3. Add one case to `walks.spec.ts`: two answers of the board, and the figure's element is the same one before and
   after, moved from room A to room B.
4. In [rooms.md](../../wiki/rooms.md), "Who is on it, and how they walk", say the rule in one entry, and correct the
   sentence about the second figure that "comes out of the lounge's door". Add the log entry and the status line.

## Acceptance

- [x] With the page open on a scratch board, `brief-board move` on a builder's ticket in one project and
      `brief-board start` on a ticket in another, both inside one poll, show one builder walking from the first room to
      the second.
- [x] No figure appears at the lounge's door and none vanishes there in that case.
- [x] Every test that was in `stage.test.ts` before passes unchanged.
- [ ] `npm run check` exits 0, the e2e specs pass and `bash corpus/lint.sh` passes.

## Outcome (2026-12-29)

Built in the commit whose subject ends in "(brief 57)". `take` got one more search, after the two it had: a free figure of
the same character whose place is in another room than the new one, and never for a helper. The two older searches are
unchanged and come first, so an agent still gets up from its desk, and a figure whose own run is open again still turns
round itself.

- **Tests.** Five new cases in `stage.test.ts`. Four were red before the change: the walk from room to room with one name
  and with two, two ends and one start, the figure that turns on its way out, and new work in the old room beside work in
  another. The case of the helpers was green before and guards the new rule. The 14 cases from before pass unchanged.
- **On a scratch board** with three invented projects, `move` on a builder's ticket and `start` on one in another project,
  0.2 seconds apart and between two polls: `builder-a` at work, `builder-b` walking from the same pixel, `builder-b` at
  work in the other room. One builder was on the map in all 174 changes of the picture, and it never came near the
  lounge's door.
- **The element is not the same one.** Step 3 asks the browser case to find the same element before and after. A figure
  that begins a walk has always got a new element, because somebody at rest and somebody walking are two components. So
  the case holds what is seen: one builder all the time, its first step where the old one stood, its last in the new room.
- **A figure on its way out turns to any room**, also to the one it just left: the stage doesn't keep which room that was.
  A figure on its way to its desk did so already.
- **The sentence to correct was not there.** The section of [rooms.md](../../wiki/rooms.md) had no line about a second
  figure and the lounge's door. The new entry says when a figure comes out of it.
- **Not run in this step:** the full `npm run check` and the e2e specs other than `walks.spec.ts`. The fast check,
  `stage.test.ts`, `walks.spec.ts` (21 cases) and the corpus lint passed.
- **To go live:** the web build, `brief-board deploy`. The same web build holds the header of brief 56, which asks the
  server for a new route, so that brief's `brief-board all` comes first or carries both.
