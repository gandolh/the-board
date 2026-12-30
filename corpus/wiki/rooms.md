---
summary: The Rooms page as agreed in the grill of 2026-12-22 (briefs 39 to 44); the page is built with its map, its list, the lounge, the walks, the way in, the visits, a gesture for each of the 17 characters with a desk and an object for each of 29 projects (briefs 39 to 44, 2026-12-26), and a loop of small scenes at work, a raised hand and a cheer (brief 59, 2026-12-30), and 17 desks in the lounge (brief 61, 2026-12-30), and waits for its deploy - a fun page of angled pixel-art rooms, one per project in the active sprint plus a lounge, where agents are characters that walk to the project they work in. What a room, the lounge, the cast and a visit are, the rules every brief follows (only labels claim facts, one figure per open run, a list beside the map, motion that pauses), the seven owner decisions with what was rejected and why, how the page is built (where the rooms and the streets are, the zoom's steps, the labels, what the library does), and who stands where, how a walk finds its way, its layers, how a visit is drawn, what a repertoire is and which two of its scenes are facts, the second sheet that comes after the first paint, how the names keep clear of each other, and what it costs. Read before changing anything about the page. How the art is made is rooms-art.md, and the research behind it all is research-agent-rooms.md.
updated: 2026-12-30
---

# The Rooms page

Agreed with the owner on 2026-12-22. The owner approved the sample room
([39](../briefs/done/39-one-finished-room-day-and-night.md)) on 2026-12-26. The same day the page with its map and its
list was built ([40](../briefs/done/40-the-rooms-page-a-map-of-every-project.md)), then the lounge, the walks and the way in
([41](../briefs/done/41-the-lounge-and-the-first-two-characters.md)), then visits
([42](../briefs/done/42-visits-an-agent-on-a-ticket-without-a-run.md)), the projects' objects
([44](../briefs/done/44-each-project-gets-its-own-object.md)) and the gestures
([43](../briefs/done/43-the-other-agents-get-their-gestures.md)). Left is brief 81 in my-personal-skills, which makes the
skills report visits. The page goes live with the next full deploy of the board, because visits need the new server. The measurements are in
[research-agent-rooms.md](research-agent-rooms.md).

## What it is

A page of the board, "Rooms", that shows a small village of angled pixel-art rooms you drag and zoom. Each project with
a ticket in the active sprint has a room. Idle agents sit in the lounge. When an agent starts a brief, its character
walks from the lounge to that project's room, works on the room's object, and walks back when the run ends.

The cast is 16 agents and the main session, which signs its runs `controller`: the skills library's agents and
`researcher`, the name for a research helper, which no skill reports yet. An agent whose run
has any other name is drawn as a plain helper, and so is a visitor whose type the page doesn't know.

## Rules every brief follows

- **Only labels claim facts.** A label says what the board knows: the author, the ticket, how long, when it was last
  heard from. What a character does with its hands is for show, because the board doesn't know whether an agent is
  reading or testing. Two things it does are facts: a raised hand and a cheer (below, "At work").
- **One figure per open run or visit.** An agent with neither is drawn once, at its desk in the lounge. An agent with three
  open runs is drawn three times, in the rooms of those projects.
- **Walking follows a change the page saw.** On the first load, after the tab was hidden, under reduced motion and
  while motion is paused, figures are placed where they belong without a walk.
- **An agent that never reported is never called idle.** It says "Never reported".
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
  gesture and the object are separate drawings that combine, so 17 gestures and 29 objects cover every pair. A crate
  stands in until a project's object is drawn. Rejected: one shared set of activities; activities per project only.
- **Day and night follow the board's theme.** Rejected: the real clock, which can put a bright scene in a dark board;
  always night, a dark block in the light theme.
- **Each agent also has small scenes of its own trade, with a thing of its own** (owner, 2026-12-29: "each of them
  should have the stereotypical gestures for their role"). The thing is drawn inside the character's own picture, so
  the object stays the project's. Thinking is for show; asking and a cheer are facts the board knows. Built by
  [59](../briefs/done/59-a-figure-at-work-plays-its-trade.md) with the pictures of the `sprites` library
  ([research-rooms-trades-and-ways.md](research-rooms-trades-and-ways.md)). Rejected: a thing as large as an object,
  because four objects are boards themselves.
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

How the pictures are drawn, the palette, the cast's looks and frames, the lounge's places and the bake:
[rooms-art.md](rooms-art.md).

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
  the rug. The object is what tells rooms apart, and the label names them.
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
  `controller` is the main session, anybody else is the helper. A run signed `design-critic` is a helper's too: only a
  visit names an agent's type, and it picks the character as it is written (`visitorOf`).
- **A visit is drawn as a run is**, from `GET /api/visits`, which the page asks for with the board. `roomsOf` puts runs and
  visits in one list, by when each began, so a room's four places go to whoever came first. A visit in a project without a
  lane, whose tickets are all Done and past their 14 days, gives that project a room. A stale visit has no figure.
- **Places.** `WORK_PLACES` in `places.ts` are the four around a room's object. A figure keeps its place while its run is
  open. The fifth run's figure walks to the door and is not drawn there; the room's label counts it, "+1".
- **What it does there** is under "At work" below.
- **What the lounge says.** On the map one sign: the two agents heard from last ("Last: atrium-50, 2d ago", or "Left atrium-50
  without a word, 3h ago", counted from when it came), then "+3 · 12 agents never reported." The list has a line for each of
  the 17 in the lounge, from its last run or its last visit, whichever is later. The last run is the newest that the board's answer holds, and the answer
  holds one run for each ticket: a run that somebody else took over later is not in it.
- **A name tag** hangs over each figure with a run, above all walls, so somebody behind a wall can be followed. Those at a
  desk have theirs only from 4.5 CSS pixels to an art pixel, where two neighbours' names fit. The furthest zoom has none.
- **No name covers another** (`names.ts`). Where two would touch, the one further back hangs a line higher. A name that
  would come under the room's label is not shown, because the label has it. A name is one line, 200 px at most.
- **Who takes new work** (`take` in `stage.ts`). An agent gets up from its desk when its work begins, and comes back when it
  ends. When the board says in one answer that work has ended in one room and that work of the same character has begun in
  another, one figure walks straight there, under the new run's name. A figure that is still on its way out turns to the new
  room too. With several, the first one goes, in the order the stage keeps them. A figure comes out of the lounge's door for
  a second run beside an open one, for new work in the room where the old work ended, and for a helper, because two helpers
  are two people.
- **A walk** is a breadth-first search over tiles, from door to door and never over a desk, the object or another's place.
  Three tiles a second, eight seconds at most.
- **Layers.** Each room has 100 layers of its own (`LAYERS`), and a figure takes the highest one that is right where it
  walks. A walk is cut into **acts**, one for each layer, and an act is one animation that the browser plays without the
  page. One animation for each straight piece made ten walkers cost a new layout of the page 57 times a second, and
  acts make it 12.
- **An empty box can't be animated for free.** Chromium runs an animation on an element that draws nothing on the page's own
  thread, every frame. So the box of a name tag is there only while the name is.
- **The walk's own animation is its only clock.** A figure whose run ends on the way turns round where it is seen.
- **Placed, not walked, and nobody cheers:** the first answer, whatever changed while the tab was hidden, under reduced motion and while
  paused. Paused, a zoom doesn't glide either. The pause is kept under `brief-board.rooms-motion`.
- **What it costs**, with 29 rooms and ten figures walking at once, in headless Chromium at 390x844 with the CPU slowed four
  times: 60 frames a second, 53 while the map is dragged too. The slowest frame, 179 ms, is the one in
  which all ten get up. With ten at work, on another machine on 2026-12-30: 62 at every zoom, as before they had scenes. Not
  measured on a phone.

## At work

`poses.ts` says what a figure plays (`playOf`), `cheers.ts` who cheers, and `useLateSheet.ts` brings the pictures.

- **A repertoire** is all that a character can play: its gesture, the scenes of its trade, and `think`, `ask` and `cheer`, which
  everybody has. A scene is a name and a few pictures with their times. The library has them, and the bake writes them into
  `REPERTOIRES` in `frames.ts`, because the page doesn't load the library.
- **The loop** (`loopOf`) is put together once for each character: think, then each scene of its trade with the gesture after
  it, and a rest on `stand` after every one. The rests are as long as it takes to fill 22 seconds, a second at least. It is
  still one animation that the browser plays without the page. A character without a scene of its trade has its gesture alone.
- **No scene moves for more than two seconds.** A picture that is held for a second counts as a rest. The loop ends a scene that
  is longer: only the controller's gesture is, 2.1 seconds, and it loses its last swing.
- **Two of a kind aren't in step:** a figure begins at a point of its loop that its id gives (`phaseOf`), and two ids that follow
  each other are seconds apart.
- **Asking is a fact.** While the ticket of a run has an open question (`openQuestions`), its figure holds a hand up and waves it
  now and then. The label and the list say "asked a question" after the author. The board doesn't say on the ticket who asked, so
  it is the run's author by the brief's rule. A visit asks nothing. Asleep wins over asking, and asking over the loop.
- **A cheer is a fact too.** When the page sees a run end by a move, its figure cheers for 0.9 seconds where it stands. The stage
  gets that answer only then, so everybody else's walk of the same answer waits too. Nobody cheers on the way, at the door,
  or for a run that was released or taken by a sync.
- **Still pictures.** Under reduced motion, while paused and on the furthest zoom, a figure at work holds the first picture of
  the first scene of its trade, so that one has to show the job alone. One that asks holds the raised hand.
- **The second sheet** of the theme is asked for after the first paint. Until its picture can be drawn, whoever works stands,
  and after a change of the theme too. It has `stand` and the gesture as well, so that one strip plays the whole loop.
- **Nothing in a scene is a result:** the judge's card is blank. The camera's flash is one picture of 130 ms, in the lamp's
  colour, and never comes twice within four seconds.

## What it changes elsewhere

- "Nothing on the board scrolls sideways" ([decisions.md](decisions.md)) has one exception: the map pans inside its own
  box. The page around it doesn't scroll sideways.
- `web/DESIGN.md` allows almost no motion. The Rooms page is the exception, inside the map only.
- A visit is a new record beside the run. It isn't a run, and it never moves a ticket.
