---
summary: The Rooms page as agreed in the grill of 2026-12-22 (briefs 39 to 44); the page is built with its map, its list, the lounge, the walks and the way in (briefs 39 to 41, 2026-12-26), and waits for its deploy; visits, the other gestures and the objects are not built - a fun page of angled pixel-art rooms, one per project in the active sprint plus a lounge, where agents are characters that walk to the project they work in. What a room, the lounge, the cast and a visit are, the rules every brief follows (only labels claim facts, one figure per open run, a list beside the map, motion that pauses), the seven owner decisions with what was rejected and why, how the art is made (the sizes, the palette, the grids, the looks, the lounge's places and the bake), how the page is built (where the rooms and the streets are, the zoom's steps, the labels, what the library does), and who stands where, how a walk finds its way, its layers and what it costs. Read before changing anything about the page. The research behind it is research-agent-rooms.md.
updated: 2026-12-26
---

# The Rooms page

Agreed with the owner on 2026-12-22. The owner approved the sample room
([39](../briefs/done/39-one-finished-room-day-and-night.md)) on 2026-12-26. The same day the page with its map and its
list was built ([40](../briefs/done/40-the-rooms-page-a-map-of-every-project.md)), then the lounge, the walks and the way in
([41](../briefs/done/41-the-lounge-and-the-first-two-characters.md)). The other briefs are
[42](../briefs/todo/42-visits-an-agent-on-a-ticket-without-a-run.md),
[43](../briefs/todo/43-the-other-agents-get-their-gestures.md) and
[44](../briefs/todo/44-each-project-gets-its-own-object.md), plus brief 81 in my-personal-skills, which makes the
skills report visits. The page goes live with the next web-only deploy. The measurements are in
[research-agent-rooms.md](research-agent-rooms.md).

## What it is

A page of the board, "Rooms", that shows a small village of angled pixel-art rooms you drag and zoom. Each project with
a ticket in the active sprint has a room. Idle agents sit in the lounge. When an agent starts a brief, its character
walks from the lounge to that project's room, works on the room's object, and walks back when the run ends.

The cast is the skills library's 13 agents and the main session, which signs its runs `controller`. An agent whose run
has any other name is drawn as a plain helper.

## Rules every brief follows

- **Only labels claim facts.** A label says what the board knows: the author, the ticket, how long, when it was last
  heard from. What a character does with its hands is for show, because the board doesn't know whether an agent is
  reading or testing.
- **One figure per open run.** An agent with no open run is drawn once, at its desk in the lounge. An agent with three
  open runs is drawn three times, in the rooms of those projects.
- **Walking follows a change the page saw.** On the first load, after the tab was hidden, under reduced motion and
  while motion is paused, figures are placed where they belong without a walk.
- **An agent that never reported is never called idle.** It says "Doesn't report yet", and from
  brief 42 on "Never reported".
- **An empty room shows its last run**: the ticket, how it ended and how long ago.
- **The page reads, and that is all.** A click opens the detail panel the board already has.
- **The map is never the only way.** A plain list of agents and projects sits beside it and says the same things.
- **Motion can be paused**, stops under reduced motion and stops while the tab is hidden.

## Decisions

All 2026-12-22, by the owner in the grill, unless a line says otherwise.

- **It is for fun, and everything on it is true.** Rejected: a status tool, since Needs you and the terminal's agent
  panel cover most of that; a showpiece, which would need made-up data.
- **Rooms are projects, with a lounge for idle agents.** Rejected: a room per agent, the first idea. The same kind of
  agent works in two or more projects in 58% of the minutes when any agent runs, and one room can't show that; it would
  also leave 12 of 14 rooms empty. Rejected too: projects alone, which leaves the agents no home.
- **Angled pixel rooms** (2:1, drawn, not 3D). Rejected: front-view rooms, which look flat; true 3D, which loads the
  most and needs models, or flat figures that look like cardboard.
- **The main session reports the agents it sends out**, as a visit (brief 42). Rejected: a Claude Code hook, because it
  carries the agent's type but no ticket, so the page couldn't pick a room; showing only the builder and the main
  session, because the design team would never be seen working.
- **An activity is the agent's job done on the project's own object** ("agent job, but specific to the project"). The
  gesture and the object are separate drawings that combine, so 14 gestures and 29 objects cover every pair. A crate
  stands in until a project's object is drawn. Rejected: one shared set of activities; activities per project only.
- **Day and night follow the board's theme.** Rejected: the real clock, which can put a bright scene in a dark board;
  always night, a dark block in the light theme.
- **The whole map goes live with a small cast.** The builder and the main session move first; reporting, gestures and
  objects follow. Rejected: waiting for the whole cast or for every object, which would show last whether the page is
  fun.

The controller's calls, reported to the owner the same day:

- **The art is our own, stored as text grids.** Rejected: LimeZu's office packs, the closest to the look, because their
  licence says "You CAN'T resell or distribute the asset to others" and the files would sit in this repo.
- **The map is ordinary HTML moved by `react-zoom-pan-pinch`** (16 KB gzipped). Rejected: PixiJS (up to 198 KB) and
  three.js (139 KB), which draw to a canvas and need a second page for the keyboard and screen readers; React Flow
  (86 KB), whose extra is a minimap this page doesn't need.
- **The tab is on the desktop header; the phone gets an icon in the header**, because the bottom bar holds five items
  at 360 px.

## The art

The source is text grids in [web/src/rooms/art/](../../web/src/rooms/art/), one character per art pixel.
`npm run bake:rooms` writes `day.png`, `night.png` and `frames.ts` from them; commit all three. A test compares the
sheets with the grids pixel by pixel, so it fails when somebody changes a grid and doesn't bake.

- **Sizes.** A floor tile is 32x16. A room is 6x6 tiles and its picture 200x145, with the floor's back corner at
  100,43. The walls are 40 high, with a cut edge of 3 on top. A figure stands 28 high in a 32x32 frame, on row 29. An
  object is at most 48 high; the cabinet is 32x47 on one tile. A head may reach four pixels above the shared one: that is
  the top of the frame.
- **One picture for the shell.** Floor, walls, window, doorway and the two patches of light are baked together. Rug,
  shelf, plant, lamp, crate and object are pictures of their own. `PLACES` in `places.ts` says where they stand, in
  tiles. That file holds no grid, so the page can read it without carrying the art's text. `shellOf` in `shell.ts` lays
  floor and walls for any number of tiles; `room.ts` and `lounge.ts` add the windows, the doorway and the light.
- **The lounge** is one shell of 12x8 tiles, with a desk, a stool, a sofa and a cat of its own. Their frames begin with
  "lounge/".
  `LOUNGE_PLACES` in `places.ts` gives each agent a `seat` and a `desk`; `turned` ones look to the lower left. The seat is
  the point under the figure, as for one that stands, and the stool has the same point. Drawn from the back: at one
  point the stool comes before its figure, and a desk is always further to the front than its seat. Tests hold that every
  seat can be reached from the door over free tiles, and that no desk hides another figure above the shoes.
- **No light on the right wall at night.** The palette has a lamplit colour for the left wall alone, and by day it would
  show on the right one. The lamp beside the sofa lights only the floor.
- **Two sheets with the same pixels.** Only the colours differ. A colour can look like the floor by day and like
  lamplight at night (`o`, `O`, `e`), so the lamp's light needs no picture of its own.
- **The palette is full**: 32 of 32 colours. The cast has four skins and nine kinds of hair from the skin, wood, steel,
  straw, plum and ink that were there; no colour was added or changed.
- **A look over a body.** The body's digits and the letters A, B and D are slots for clothes, and head, hat, skirt and the
  thing in the hand are layers (`types.ts` says what each is, `compose.ts` puts them together). All figures look to the
  right, and the page turns them round for the left. A new character is one look in `cast/`, one file each, added to
  `CAST`. The hat layer takes everything about the head: hair, a scarf, a headset.
- **Frames.** `<agent>/<pose>`. Everybody has the same 15 in one row of the sheet: `stand`, `toward1` to `toward4`,
  `away1` to `away4`, `asleep`, `sit`, `mug1`, `mug2`, `page1`, `page2`. Who works at an object adds `work1` and `work2`
  (`work` in the look). The thing hangs from the hand while a character stands and walks, and is put away when it sits,
  sleeps or works with something else.
- **Told apart at the opening zoom**, three pixels to an art pixel, by the outline of head and thing before the colours.
  What failed there: a visor over a full head of hair is a cap, a bun on top of the head is a hat, a pencil that sticks
  out on both sides is a pair of horns, and a white baton two pixels thick is a sword.
- **What the bake refuses**: more than 32 colours, a strong red, amber or green outside a lamp, a window or a screen, an
  unknown colour, a pixel that stands alone and isn't marked, and a character's frame on another floor row or of
  another height. A step may be one pixel lower, and a pose marked `low` sits.
- **Weight.** Each sheet is 24.8 KB, 8.2 KB for the two together before the cast. A theme loads one, so with the page's
  own chunk (29.0 KB gzipped) 54 KB travel. A test stops at 30 KB a sheet.
- **On the page** an art pixel is a whole number of device pixels, and things stand on whole art pixels. The sample,
  [design/rooms/](../../design/rooms/README.md), shows how to do both, the walk and the hammering.

## The page

Code: [web/src/rooms/](../../web/src/rooms/). Three functions with no screen in them do the work: `rooms.ts` turns the
board's lanes into rooms with their lines, `layout.ts` gives every room its place and lays the streets, `camera.ts` works
out the zoom.

- **Places.** Rows that fit into each other, as in the approved sample, the longest in the middle. Two rooms side by side
  are 14 tiles apart and two rows 13, so four tiles of ground lie between two rooms: a street along the open front of
  each, and three that the next room's 40 px wall hides. The lounge's plot of 12x8 tiles takes four places at the centre.
  The shape is the smallest from corner to corner that holds every project. Only a new or a gone project moves a room, and
  then the map opens again, because its old place may be empty ground by now.
- **Streets** (`streets`, in tiles) are one tile wide. From every door, the lounge's too, a lane runs behind the wall to
  the street of its row and up to the next one. A test walks from the lounge's door to every other, for 1 to 60 rooms.
- **A room** is built from the art's frames: the object is `object/<project>` when the sheet has it, else the crate. So a
  newly drawn object needs no code. The project's name picks one of 4 places for the shelf, 4 for the plant and 3 for
  the rug. They look alike from afar; the label tells them apart.
- **The zoom has steps**, each a whole number of device pixels to an art pixel, from half a CSS pixel to six. The wheel
  and two fingers zoom freely and settle on the nearest step. The map opens at the largest step where a room and its
  label fit the box, by width and by height: by width alone a room is cut off in a wide box.
- **The library** (`react-zoom-pan-pinch`, 4.4.0) moves the map with one CSS transform. Two things to know: its style
  sheet is off, so the board's classes size the box, and each React render writes the place without our rounding, so
  `RoomsMap.tsx` puts it back in a layout effect.
- **Pointer and keyboard.** A room's box overlaps its neighbours' empty corners, so only the drawn part and the label
  take the pointer. The map is hidden from the keyboard and from screen readers, and the list holds all of it.

## Who is on it, and how they walk

`figures.ts` and `ways.ts` are functions without a screen, `stage.ts` keeps who is on the map from one answer to the next,
and `Figures.tsx`, `Walker.tsx` and `Body.tsx` draw them.

- **The name decides the character** (`characterOf`): `builder`, `builder-*`, `build-*` and `redesign-*` are brief-builder,
  `controller` is the main session, anybody else is the helper. So a run signed with another agent's name, `design-critic`
  too, is a helper until brief 42.
- **Places.** `WORK_PLACES` in `places.ts` are the four around a room's object. A figure keeps its place while its run is
  open. The fifth run's figure walks to the door and is not drawn there; the room's label counts it, "+1".
- **What the lounge says.** On the map one sign: the builder's and the main session's last run, then "12 agents don't report
  yet." The list has a line for each of the 14. The last run is the newest that the board's answer holds, and the answer
  holds one run for each ticket: a run that somebody else took over later is not in it.
- **A name tag** hangs over each figure with a run, above all walls, so somebody behind a wall can be followed. Those at a
  desk have theirs only from 4.5 CSS pixels to an art pixel, where two neighbours' names fit. The furthest zoom has none.
- **A walk** is a breadth-first search over tiles, from door to door and never over a desk, the object or another's place.
  Three tiles a second, eight seconds at most.
- **Layers.** Each room has 100 layers of its own (`LAYERS`), and a figure takes the highest one that is right where it
  walks. A walk is cut into **acts**, one for each layer, and an act is one animation that the browser plays without the
  page. One animation for each straight piece made ten walkers cost a new layout of the page 57 times a second, and
  acts make it 12.
- **An empty box can't be animated for free.** Chromium runs an animation on an element that draws nothing on the page's own
  thread, every frame. So the box of a name tag is there only while the name is.
- **The walk's own animation is its only clock.** A figure whose run ends on the way turns round where it is seen.
- **Placed, not walked:** the first answer, whatever changed while the tab was hidden, under reduced motion and while
  paused. Paused, a zoom doesn't glide either. The pause is kept under `brief-board.rooms-motion`.
- **What it costs**, with 29 rooms and ten figures walking at once, in headless Chromium at 390x844 with the CPU slowed four
  times: 60 frames a second, 53 while the map is dragged too. The slowest frame, 179 ms, is the one in
  which all ten get up. Not measured on a phone.

## What it changes elsewhere

- "Nothing on the board scrolls sideways" ([decisions.md](decisions.md)) has one exception: the map pans inside its own
  box. The page around it doesn't scroll sideways.
- `web/DESIGN.md` allows almost no motion. The Rooms page is the exception, inside the map only.
- A visit is a new record beside the run. It isn't a run, and it never moves a ticket.
