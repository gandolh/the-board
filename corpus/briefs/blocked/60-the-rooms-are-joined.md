# Brief 60: The rooms are joined

**Blocked by:** the owner's yes to its drawing on the design board

**Depends on:** none. Brief 57 is better built first, so a walk from room to room exists to be seen.

**Builder:** Opus: the map's places, its streets and new art, with every walk still found.

**Before you start:** run `brief-board guide`, and read [rooms.md](../../wiki/rooms.md), "The page", and
[research-rooms-trades-and-ways.md](../../wiki/research-rooms-trades-and-ways.md), "Two ways to join the rooms".

Filed 2026-12-29.

## Context

The owner, 2026-12-29: "make the rooms to be connected by hallways or direct wall to wall and the agents could walk
from one room to another".

Today each room stands alone. Four tiles of ground lie between two rooms, the street is one pale tile wide, and the
door is in the back wall (`web/src/rooms/layout.ts:27`). A wall is 40 px high and hides 2.5 tiles of what is behind
it, so most of a walk passes out of sight, with only the name tag to follow.

The owner named two answers and they differ, so both are drawn and the owner picks one. This brief is then rewritten
for the one that was picked, before it moves to `todo/`.

## To draw

The map with the lounge and six rooms, two figures at work and one on its way from one room to another. Each answer
by day at 1280 and by night at 390, at the opening zoom.

- **A. Hallways.** The rooms and the lounge stay where they are, with their walls, windows and shelves. The street
  becomes a corridor two tiles wide with a floor of its own and a low edge, along the open front of every row and up
  to the next row. A room is left by its open front, over a doormat, so a figure is in sight from its first step. The
  door in the back wall stays as a picture and nobody uses it.
- **B. Wall to wall.** One floor. The rooms stand side by side and share their walls, and a doorway leads from each
  room to the next and to the lounge. Full walls of 40 px run only along the two back sides of the whole floor. Inside,
  the walls are low, about 8 px, so that no room hides the one behind it. The inner rooms have no window and no shelf.

Both use the palette as it is. It is full, 32 of 32 colours.

**Since briefs 62 and 68 (2026-12-30):** gatehouse's room moves to the front edge of the map with two halls in
[brief 68](68-the-gate-stands-at-the-edge-of-the-map.md), so it isn't drawn here. With rooms wall to wall, an inner
room loses the wall that [brief 62](62-a-room-shows-what-its-project-does.md) hangs a piece on: that speaks for
hallways, and the drawing says so beside the wall-to-wall picture.

## Decisions

Settled, whichever answer wins:

- **The rooms, the objects, the figures and the labels' words stay.** This brief changes where rooms stand and how a
  figure gets from one to another.
- **A walk stays a search over tiles** from door to door, three tiles a second and eight seconds at most, cut into
  acts by layer as today.
- **The test that walks from the lounge's door to every other door, for 1 to 60 rooms, holds.**
- **The page's rules hold:** the list says all that the map says, motion can be paused, and the frame rate of brief
  41's measurement is kept within five frames a second.
- **The controller's pick is A,** because it keeps the room the owner approved on 2026-12-26 and changes only the way
  out. B is a new picture of the whole page.

Open until the drawing has its yes: which answer, and with it the files, the steps and the acceptance.

## Files you OWN

To be listed when the answer is picked. Either way: `web/src/rooms/layout.ts`, `ways.ts`, `RoomsMap.tsx`, their
tests, `web/src/rooms/art/` for the new floor and walls, the e2e specs, [rooms.md](../../wiki/rooms.md),
[rooms-art.md](../../wiki/rooms-art.md), `corpus/wiki/status.md` and `corpus/log.md`.

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, `web/vendor/`.

## Acceptance

To be written with the picked answer. It will hold at least:

- [ ] The builder's screenshots stand beside the drawing, by day and by night.
- [ ] A figure that walks from one room to another is in sight the whole way.
- [ ] `npm run check` exits 0, the e2e specs pass and `bash corpus/lint.sh` passes.
