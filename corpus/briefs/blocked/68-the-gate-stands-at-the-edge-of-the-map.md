# Brief 68: The gate stands at the edge of the map, with its two halls

**Blocked by:** the owner's yes to its drawing on the design board

**Depends on:** briefs 60 and 62. It is drawn only when brief 60 has its answer, because a hall is drawn the way that
brief draws the ground between rooms. If the answer there is wall to wall, this brief is corrected before it is drawn.

**Builder:** Opus: one room gets a place outside the rows, and every walk still finds its way.

**Before you start:** run `brief-board guide`, and read [rooms.md](../../wiki/rooms.md), "The page", and
[room-themes.md](../../wiki/room-themes.md), "Which sites are open".

Filed 2026-12-30. Line numbers are from that day, and the numbers marked "worked out" were computed with the repo's own
layout in memory, not built.

## Context

The owner, 2026-12-30: "gatehouse can be a room at the margin of the rooms meaning the gate with two halls for public
and log in sites".

gatehouse is the front page of the domain. Its page sorts what it lists by "Open to anyone" and "Needs sign-in". So its
room is where a visitor comes in, and two ways lead on from there. Brief 62 gives the room its gate look, with the open
doorway that every room has in the right wall and a second one, barred, in the left wall. The room still stands among
the others, ninth in the alphabet.

This brief moves it to the front edge of the map and lays a hall behind each doorway. It is a brief of its own, and not
part of 60 or 62: a hall's look hangs on brief 60's answer, and the owner should judge the three sample rooms without
waiting for it.

How the map is made today: `layOut` (`web/src/rooms/layout.ts:101`) sorts the projects by name and gives them the places
of `placesFor` (`:58`), rows that fit into each other around the lounge. `streetsBetween` (`:83`) lays the streets, and
`groundOf` (`web/src/rooms/ways.ts:132`) joins each room to its street by the door in the right wall. A wall is 40 px
high and hides two and a half tiles of what is behind it.

## Decisions

All settled. None of them is open. The two questions of taste are under "The drawing".

- **The gate stands alone at the front,** on the map's middle line, with its back corner toward the village. The front
  is the one edge where nothing hides it. The other rooms are laid out as if gatehouse weren't on the board, and keep
  the alphabet. The rooms after it move up by one place, once.
- **How far out:** the nearest place on the middle line where no wall hides another room, from there on, and where both
  halls are at least six tiles long. With today's 29 projects that is tile 30, 30. The map gets 1219 art pixels high
  in place of 1163 (worked out).
- **The halls.** One leaves by the doorway in the right wall and runs up to the right. The other leaves by the barred
  doorway in the left wall and runs up to the left. Each goes straight back until it is level with the street in front
  of the room furthest to the front on its side, then turns toward the middle and ends beside the first street tile.
  Straight halls alone aren't enough: with 1, 2 or 29 other rooms the right one meets no street. With the turn both
  halls arrive and cross no room for each of 1, 2, 4, 5, 6, 11, 19, 28, 29, 30, 44 and 59 other rooms, between 6 and 22
  tiles long (worked out).
- **The right hall is the open one,** for the sites that anyone can open. Figures come and go by that doorway in every
  room, so it can't be the barred one. The left hall stands for the sites that ask for a sign-in.
- **Only the open hall is walked through.** The barred doorway joins no tiles, so no walk goes through it. A figure
  that works in gatehouse comes down the open hall. If brief 60 let figures leave a room by its open front, the gate
  is the one room that keeps the door in its wall.
- **How they look:** a floor of the gate's flagstones, as wide as brief 60's corridors and with the same edge. The open
  hall has two braziers along it, lit at night. The shut one has none, and a second barred gate where it ends. No new
  colour, and nothing moves.
- **The halls say nothing about a project.** The board doesn't know which site is open, and the page's first rule is
  that only labels claim facts. The rooms aren't sorted by it.
- **With no ticket of gatehouse on the board** there is no gate and no hall, and the map is today's.
- **The gate's label, its line in the list and "Show on map" stay as they are.**
- **To go live:** the web build, `brief-board deploy`.

## Files you OWN

- `web/src/rooms/layout.ts`, `layout.test.ts`, `ways.ts`, `ways.test.ts`, `RoomsMap.tsx`
- `web/src/rooms/art/decor/gatehouse.ts`, `web/src/rooms/decor.ts`, `web/src/rooms/decor.test.ts`, and what the bake
  writes for the decor
- `web/e2e/rooms.spec.ts`, `web/e2e/walks.spec.ts`
- `corpus/wiki/room-themes.md`, `rooms.md`, `rooms-art.md`, `status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, `web/vendor/`
- `web/src/rooms/stage.ts`, `figures.ts`, `RoomLabel.tsx`, `RoomsList.tsx`, `web/src/rooms/art/places.ts`
- `web/src/assets/rooms/day.png`, `night.png` and `web/src/rooms/art/frames.ts`: the bake writes them, and they come out
  the same

## What to do

1. Wait for the yes. Read what brief 60 built: the width of its corridors, their edge, and how a figure leaves a room.
   Where it differs from the lines cited above, the code is right.
2. Write the failing cases in `layout.test.ts`, for all the counts it has (`:5`), with gatehouse among the projects: the
   gate stands on the middle line, in front of every other room; no wall hides another room (`:60` does it for the
   rooms, the gate joins it); both halls are six tiles or longer, end beside a street and cross no room; the other rooms
   have the places they have without gatehouse.
3. In `layOut`, take gatehouse out before the places are given, then place it and its halls. Give `Village` the two
   halls as blocks of their own, so the map can draw them in their own floor.
4. In `groundOf`, add the halls' tiles to the streets', and join the gate's right doorway to its hall. The left one is
   joined to nothing.
5. Draw the halls on the ground, under every room and figure, with one picture of a flagstone tile from the decor's
   sheet. The braziers and the second gate are things of the decor with a place on the map in place of a room.
6. Walk from the lounge to gatehouse's four places and back in `ways.test.ts`, and from there to the room furthest
   away.
7. Update [rooms.md](../../wiki/rooms.md), "Places" and "Streets", with the gate's rule, and say in
   [room-themes.md](../../wiki/room-themes.md) that it is built.

## Acceptance

- [ ] The builder's screenshots stand beside the drawing, by day and by night, at 1280x800 and 390x844. The outcome
      names every difference.
- [ ] On a scratch board with twelve projects, `brief-board start` on a ticket of gatehouse sends the builder down the
      open hall and through the right doorway, in sight for all of the hall but the part behind the gate's own wall.
- [ ] On the same board without a ticket of gatehouse, the map is the same picture as before this brief.
- [ ] "Show on map" for gatehouse brings the gate and its label into the box at 390x844.
- [ ] The existing layout and walk tests pass. Only the ones that name a place of a room after gatehouse in the alphabet
      may change, and the outcome lists them.
- [ ] The frame rate with 29 rooms and ten figures walking is within five of the 60 and the 53 that brief 41 measured.
- [ ] `npm run check` exits 0, the e2e specs pass and `bash corpus/lint.sh` passes.

## The drawing

After brief 60 has its answer and brief 62 its yes. Draw it on the page itself, in a scratch copy with both built or
drawn in.

**What is on it:** the lounge and eleven rooms, gatehouse among them, with their real names and made-up briefs. The
gate has a builder at work. The main session is halfway down the open hall. Nobody is in the shut one.

**Pictures:**

- the front half of the map with the gate and both halls at 1280x800, by day and by night, today beside the proposal
- the gate with the beginning of both halls at the opening zoom, at 1280x800 and at 390x844, by day and by night
- the whole map with 29 projects at the furthest zoom, at 1280x800, by day

**The owner answers, with the yes:**

1. Do the halls only stand for the two kinds of sites, or do they lead to them? The drawing has the first. One more
   picture of the whole map shows the second: the rooms on the left of the middle line are the 12 that need a sign-in,
   the ones on the right are the 8 that anyone can open, and the 8 projects without a page fill what is left, each
   group by name. The list is in room-themes.md. It costs a list that is kept by hand, every room moves once, and a
   site that changes its kind moves again.
2. Do the halls carry words? The drawing has none, only the open arch and the bars. One more picture by day has two
   small signs in gatehouse's own words, "Open to anyone" and "Needs sign-in".
