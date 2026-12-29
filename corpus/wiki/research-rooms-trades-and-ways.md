---
summary: Research of 2026-12-29 behind briefs 57 to 61 - what a figure on the Rooms page does at work today (one gesture of two or three pictures) and what the owner asked for (the typical gestures of each trade, with thinking, asking and a cheer for everybody), a table of 19 characters with each one's job, its own thing and its small scenes, which of those states the board can know (asking, done) and which are for show (thinking, working), what the new pictures weigh, why a figure never walks from room to room today (the same answer sends the old one home and a new one out of the lounge's door; a poll is 10 s and a walk 8 s), and the two ways to join the rooms with what a 40 px wall hides. Read before drawing a trade, changing who walks where or joining the rooms. The page as built is rooms.md, the field research is research-agent-rooms.md, and the shared sprite library is researched in my-personal-skills' sprites-library-2026-12.md.
updated: 2026-12-29
---

# Trades, ways and joined rooms, researched 2026-12-29

**We learned** that a figure has one short gesture and no state but asleep, that a figure never walks from one room
to the next, and that a 40 px wall hides two and a half tiles of whatever stands behind it. **You should** give each
character a few small scenes of its trade from a shared sprite library, hand a figure over to the next work of its
kind before it goes home, and have the two ways of joining the rooms drawn before either is built.

The owner asked on 2026-12-29 for three things:

- rooms "connected by hallways or direct wall to wall", so that agents walk from one to another;
- a designer who stops in one project and starts in another should "move from one room to another";
- "each of them should have the stereotypical gestures for their role", with a generic agent that has "some basic
  transitions like thinking, working on it's stuff, waitting for something".

The owner also wants the sprites in a shared library, used by the session-panel mod and by Oriel too. That part is
researched in my-personal-skills, `corpus/wiki/sprites-library-2026-12.md`. Each claim below is marked **[R]** read
in the code, **[M]** measured by an earlier brief, or **[W]** worked out from those.

## What a figure does today

- **One gesture each.** `WORK` in [poses.ts](../../web/src/rooms/poses.ts) holds one loop for each of 15 characters:
  two or three pictures, under two seconds, then a rest **[R]**.
- **Three other states.** A figure sits at its desk with a mug and a page, walks, or sleeps beside the object when its
  run is stale **[R]**. Nobody thinks, asks or is glad.
- **The cast is two short.** The lounge has 14 desks, `LOUNGE_PLACES.desks` in
  [places.ts](../../web/src/rooms/art/places.ts) **[R]**. The skills library has since gained `brief-writer` and
  `code-finder`. A visit of either is drawn as the plain helper, and so is every research helper.

## What the board knows

| State | Does the board know it? | Where |
|---|---|---|
| At work | yes: the run or the visit is open | `run` on a ticket, `GET /api/visits` |
| Asking | yes: the ticket has an open question | `openQuestions` in [api.ts](../../shared/src/api.ts) |
| Done | yes: the run ended by a move | `ended` is `moved`, `released` or `stale` |
| Asleep | yes: the run is stale | `stale` |
| Thinking, reading, typing, testing | no | nothing reports it |

So asking and done can be shown as facts. Thinking and the scenes of a trade are for show, which the page's first rule
already allows: "What a character does with its hands is for show."

## The trades

One row for each character. The job is from the agent's own definition in the skills library. "Today" is its gesture
as built. Every scene is two or three pictures. No scene shows a result, so cards stay blank and nobody ticks or
crosses.

| Character | Its job | Its own thing | Today | New scenes |
|---|---|---|---|---|
| brief-builder | builds one brief and runs its checks | folding rule | hammers | measures the object with the rule; reads a sheet and nods |
| controller | sends agents out, takes work back | pocket watch | conducts | a hand at the headset, talking; looks at the watch |
| brief-auditor | holds a built brief against its acceptance list | clipboard | goes down the list | looks from the list to the object and back; taps the pen on the board |
| brief-writer (new) | writes one brief from a todo or a finding | small typewriter on a stand | none | types; pulls the sheet out and reads it; crumples a sheet |
| code-finder (new) | finds where a piece of code lives | torch, ball of string | none | sweeps the torch along the object; follows the string hand over hand; plants a small flag |
| owner-steps | compiles the owner's list of steps | long list | reads the list | counts on its fingers; rolls the list up |
| screen-capturer | takes screenshots of an app | camera on a tripod | takes a picture | bends to the viewfinder; turns the lens |
| design-director | writes the directions of a redesign | two swatch cards | unrolls the plan and points | holds two cards side by side; steps back with a hand on the chin |
| design-sketcher | draws one direction as a sketch | easel with a canvas | draws, then measures with the pencil | paints at the easel; holds a fan of colours against the canvas |
| design-judge | picks the better of two screens, blind | two small frames | looks, then holds up a blank card | lifts one frame, then the other; turns both face down |
| design-critic | reviews a build against today's screens | two photographs | leans in with the glass | holds two photographs side by side; writes in a notebook |
| comment-sicko | deletes comments | dustpan | rubs and grins | blows the crumbs away; sweeps them into the pan |
| impeccable-asset-producer | makes clean pictures from a mock | scissors | paints a corner | mixes a colour on the palette; cuts a shape out and holds it up |
| impeccable-documenter | writes the design system down | tape measure | writes in the book | measures the object and notes it; blots the page |
| impeccable-finish-reviewer | reviews a finished build | white gloves | runs a glove along, then dusts | holds a finger up to the light; nudges the object straight |
| impeccable-manual-edit-applier | applies small edits to the source | ink bottle | makes one mark | dips the pen; blots the mark and blows on it |
| researcher (new) | reads sources and reports facts | whiteboard on a stand | none | draws boxes and arrows; rubs a part out; steps back with the pen at the chin |
| helper | any other name | tablet | looks it over | taps on the tablet; scratches its head |
| everybody | | | | thinks, a hand at the chin; asks, a raised hand; cheers once |

The owner's two examples are in it: the designer "working on a canvas", "painting, choosing colors", and the
researcher who should "draw on whiteboard, erase, think". The scenes are the controller's picks, as the twelve
gestures of brief 43 were. The owner may swap any.

**A thing of its own stands inside the character's own picture.** A picture is 32x32 and the body stands in its
middle 16 columns, measured on the `stand` pose, so 8 columns are free on each side. An easel seen from the side fits
there. A whiteboard seen from the front doesn't, so it is drawn at an angle or the picture of that scene gets wider.
The sample of three trades (my-personal-skills, task 160) shows which. Either way the owner's decision of 2026-12-22
holds: the object belongs to the project, and the tests that hold every body against 29 objects need no new places.
A thing as large as an object was weighed and left: four of the objects are boards themselves (the blackboard, the
flip chart, the cork board, the pegboard), and a second board beside them reads as furniture of the room.

## What the pictures weigh

- Each sheet is 39.4 KB against a limit of 45, and the page may load 80 KB with its script of 31.3 **[M, brief 43]**.
- A picture of a gesture is about 0.1 KB on a sheet **[M, brief 43]**.
- About ten new pictures for each of 18 characters are 18 KB, and the 17 pictures of three new characters 5 KB **[W]**.
  One sheet would be about 63 KB and the first load about 96.
- **So the scenes go on a second sheet** that the page asks for after its first paint. The first load stays under
  80 KB. Until the second sheet is there, a figure at work stands. A run is open 17% of the time
  ([research-agent-rooms.md](research-agent-rooms.md)), so most visits need it late or never.
- Weighed and left: putting the characters together in the browser from the body and the looks, as Oriel paints its
  avatars. It would send less, but the page would carry the grids as text and the bake's pixel test would have nothing
  to compare. Keep it as the way out if the second sheet grows past 30 KB.

## Why nobody walks from room to room

Since brief 57 (2026-12-29) the first case below is mended: a figure whose work has ended takes work of its character
that begins in another room in the same answer, and walks there. The section stays as the record of why.

`follow` in [stage.ts](../../web/src/rooms/stage.ts) decides who becomes a new figure. A start takes a free figure of
the same character only when that figure is at its desk, or when the new place is a desk **[R]**. Three cases follow:

| What the board says | What the page shows today |
|---|---|
| The work in A ends, and work of the same kind in B begins in the same answer | The figure in A walks to the lounge's door and is gone. Another one comes out of that door and walks to B. |
| The work in A ends, and the work in B begins one answer later or more | The figure walks home and sits. Then it gets up and walks to B from its desk. |
| The work in B begins while A is still open | Two figures, as the owner chose on 2026-12-22. |

The page asks the board every 10 seconds (`POLL_MS`) and a walk takes 8 at most **[R]**. So the test "a new run while
the agent walks home: it turns to the new room" describes something that hardly happens on the real page: by the next
answer the figure sits.

- **The first case is a fault** and has a brief of its own (57): the figure in A takes the work in B.
- **The second case is a choice.** For a walk from room to room the figure has to stay where it finished for some
  time. A wait of one answer catches starts within 10 to 20 seconds. Real gaps are longer: a run takes 7 minutes in
  the middle ([research-agent-rooms.md](research-agent-rooms.md)), and the session that sends the agents reads the
  work between two of them. The owner was asked on 2026-12-29 how long a figure may wait. No brief covers it until
  the answer is in.

## Two ways to join the rooms

Today's map, from [layout.ts](../../web/src/rooms/layout.ts): a room is 6x6 tiles, four tiles of ground lie between
two rooms, a street is one tile wide, and the door is in the back wall. A wall is 40 px high and a tile 16 px deep, so
a wall hides 2.5 tiles of what is behind it **[R]**. That is why three of the four tiles are out of sight, and why
most of a walk passes behind walls.

| | A. Hallways | B. Wall to wall |
|---|---|---|
| What it is | The rooms stay where they are. The street becomes a drawn corridor, two tiles wide, with a floor of its own, and a figure leaves a room by its open front | One floor. The rooms share their walls and a doorway leads from each to the next |
| Walls | as approved, 40 px | full height only along the two back sides of the whole floor; inside, low walls of about 8 px, or each room loses 2.5 of its 6 tiles behind the next room's wall |
| What it keeps | the rooms, the window, the shelf, the labels, the zoom | the objects and the figures |
| What it loses | nothing that is there | the window and the shelf of every inner room, and the gap that keeps a label over its own room |
| A walk | in sight from the first step, along the corridor | in sight, straight through the doorways of the rooms between |
| What changes in the code | the streets' tiles, a doorway in the front, the art of the corridor | the places, the shell's art, the ways, the labels, the opening zoom |

A third way, rooms on both sides of a corridor, was left: the rooms on the near side turn their back wall to the
corridor and hide it.

My pick is A. It keeps the room the owner approved on 2026-12-26 and changes the one thing that is wrong, the way out.
B is a new picture of the whole page. The owner named both, and they differ, so both are drawn (brief 60) and the
owner picks on the design board.

## How it was read

- brief-board at commit `0ab435a`: `web/src/rooms/` (stage, figures, ways, poses, layout, the art's types, compose and
  one look), `shared/src/api.ts`, `web/src/usePolling.ts`, briefs 41 and 43, [rooms.md](rooms.md) and
  [rooms-art.md](rooms-art.md).
- The agents' jobs are from their definitions in the skills library, version 0.107.1.
- Nothing was run and nothing was fetched from the web. The field research is the page of 2026-12-22. The weights are
  brief 43's own figures, and the new totals are sums, not measurements.
- Not read: how the page behaves on the owner's phone, and how long the gap between two jobs of one kind is on the
  real board. The board's command line lists open runs only.
