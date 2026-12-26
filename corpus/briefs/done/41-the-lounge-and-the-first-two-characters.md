# Brief 41: The lounge and the first two characters

**Depends on:** brief 40.
**Builder:** Opus for the looks and the walking.
**Before you start:** run `brief-board guide`, and read [rooms.md](../../wiki/rooms.md).

Filed 2026-12-22. With this brief the Rooms page goes live.

## Context

brief-builder and the main session sign nearly every run on the board (336 of 344 since 2026-12-07), so they are enough
to make the page move. The other 12 characters take their seats in the lounge now and start to work with briefs 42
and 43.

The owner's words on movement: "They should be animated and move through the rooms, not just teleport and have small
interactions in each of their rooms or activities."

## Decisions

All settled. None of them is open.

- **The lounge** is a room of 12x8 tiles on the plot in the middle of the map, with 14 desks, a sofa and a cat. Each
  character has its own desk. The cat sleeps on the sofa and never claims anything.
- **The cast** is the shared body with these layers. The label is always the agent's own name.

  | Agent | Look | Carries |
  |---|---|---|
  | brief-builder | hard hat, work vest | hammer |
  | main session (`controller`) | headset, rolled sleeves | baton |
  | brief-auditor | green-grey visor | clipboard |
  | owner-steps | postal cap | long list |
  | screen-capturer | cap worn backwards | camera |
  | design-director | beret, scarf | rolled plan |
  | design-sketcher | bun with a pencil in it | sketch pad |
  | design-judge | robe | score card |
  | design-critic | round glasses | magnifying glass |
  | comment-sicko | wild hair | big eraser |
  | impeccable-asset-producer | paint apron | palette |
  | impeccable-documenter | cardigan | thick book |
  | impeccable-finish-reviewer | white gloves | feather duster |
  | impeccable-manual-edit-applier | sleeve garters | fountain pen |

  Skin and hair vary across the cast. A helper with no hat stands for a run signed with any other name.
- **The name decides the character**: `builder`, `builder-*`, `build-*` and `redesign-*` are brief-builder; `controller` is
  the main session; anything else is the helper, with the author's name as stored on its label.
- **One figure per open run**, in the room of the run's project. An agent with no open run sits at its desk. When a
  second run opens, the second figure comes out of the lounge's door.
- **A walk** starts when a poll brings a change: a run opened, a run ended, or a run passed to another author. The figure
  goes along the streets from door to door by the shortest way, found with a breadth-first search over the street tiles.
  It moves at three tiles a second, faster on long ways so that no walk takes over 8 s. A run that ends mid-walk turns
  the figure round.
- **No walk** on the first load, when the tab becomes visible again, under reduced motion, or while motion is paused.
  Figures are then where they belong.
- **Each room has four places to work** around its object. From the fifth figure on, the label carries "+1".
- **Work:** the builder hammers at the object. The main session conducts it with the baton. The helper looks it over.
  Every other character has the walk but no gesture until brief 43.
- **A stale run's figure sleeps** beside the object, and its label keeps the board's words, "stale run, heard 5h ago".
- **In the lounge** a character sits, and now and then drinks from a mug or turns a page. The builder's and the main
  session's labels give their last run. The other 12 say "Doesn't report yet" until brief 42.
- **"Pause motion"** is a button above the map, kept on the device under `brief-board.rooms-motion`. Paused, everything
  stands still and changes are placed without a walk. Hidden tabs run no animation.
- **Animation** uses `transform` and `opacity`, through CSS or the Web Animations API. No timer runs per frame.
- **The way in:** a "Rooms" tab after "Blocked by" in the header. On a phone an icon link sits in the header's first row,
  because the bottom bar's five items already fill 360 px.
- **The list gains "Lounge"**, with every agent and what its label says.

## Files you OWN

- `web/src/rooms/` and its tests, `web/src/assets/rooms/`, `web/src/TopBar.tsx` and its test
- `web/e2e/` (the page's specs and fixtures), `web/DESIGN.md`
- `README.md` and `docs/images/` (one shot of the page, from demo data)
- `corpus/wiki/rooms.md`, `corpus/wiki/board-ui.md`, `corpus/wiki/status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, the vendored copies.

## Steps

1. Draw the 14 looks and the helper as layers over brief 39's body, plus the seated frames, the mug and the page turn.
   Put all 15 on one sheet in both themes and check that you can tell them apart at the map's opening zoom.
2. Draw the lounge, its desks, the sofa and the cat.
3. Work out who stands where in one pure function: the board's response in, figures with a place, a character and a label
   out. Test no runs, one, three by the same agent in three projects, two in one project, five in one project, a stale
   run, and a name nobody knows.
4. Work out the walks from the difference between two of those results. Test a start, an end, an end mid-walk, a pass to
   another author, and that the first result walks nobody.
5. Animate, add the pause button, and add the tab and the phone's icon.
6. Extend the specs: no animation runs under reduced motion or while paused, and the header fits at 360 px.
7. Watch it for real: seed a scratch board as `docs/images/shots.md` says, then start and end runs with the CLI in three
   projects while the page is open.

## Acceptance

- [ ] Starting a run with the CLI sends the right character walking to the right room within one poll, and ending the run
      brings it back.
- [ ] Three open builder runs in three projects show three builders; with none, one builder sits in the lounge.
- [ ] Every fact on a label matches `brief-board show` for that ticket.
- [ ] "Pause motion" stops everything and survives a reload; under reduced motion nothing animates.
- [ ] The tab and the phone's icon open the page, and nothing in the header clips at 360 px.
- [ ] `npm run check` exits 0, the e2e specs pass and `bash corpus/lint.sh` passes.

## Owner steps

- `node cli.ts brief-board deploy` from vps-deploy (the web build only; no server restart). Then open Rooms on the phone.

## Owner decisions

- Settled 2026-12-22 (owner): characters walk and have small activities; an agent in two projects is drawn in both; at
  least one of each agent is always drawn; the first live version is the whole map with the builder and the main session
  moving. The looks, the speeds and the place of the links are the controller's calls.

## Part 1, built (2026-12-26)

Steps 1 and 2, the drawings, are built in the commit whose subject ends in "(brief 41, part 1)". The page doesn't show them
yet. Steps 3 to 7 are part 2. How the art is made is in [rooms.md](../../wiki/rooms.md), "The art". What part 2 needs:

- **Frames** in `FRAMES`: `<agent>/<pose>`, with the agent's own name as the first half, and `helper` for any other name.
  Everybody has `stand`, `toward1` to `toward4`, `away1` to `away4`, `asleep`, `sit`, `mug1`, `mug2`, `page1` and `page2`,
  side by side in that order. `brief-builder`, `controller` and `helper` have `work1` and `work2` after them: the hammer up
  and down, the baton up and down, and the helper with a hand on its chin, then bent closer.
- **Gestures at the desk:** `mug1` lifts the mug and `mug2` drinks; `page1` reads the paper and `page2` turns its page.
  `sit` is the rest between them.
- **Layers:** body, skirt, head, hat, then the thing in the hand. They are baked into one picture per frame, so the page
  puts one sprite on a figure.
- **The lounge** in `FRAMES`: `lounge/shell`, `lounge/desk`, `lounge/stool`, `lounge/sofa`, `lounge/cat`, with the shared
  `prop/shelf`, `prop/rug`, `prop/plant` and `prop/lamp`.
- **Places:** `LOUNGE_PLACES` in `web/src/rooms/art/places.ts`, in tiles from the lounge's back corner. `door` is where every
  room has its door, so `DOORSTEP` holds for the lounge too. `desks[agent]` has `seat`, `desk` and `turned`. The `PLACES` of a
  room moved into the same file, because it holds no grids.
- **The feet:** `seat` is the middle of its tile and the anchor of every frame, 16,29. A figure that walks to `seat` and
  changes from `stand` to `sit` stays on its point. The stool goes on the same point, under the figure.
- **`turned`** turns figure, stool and desk round as one, with `scaleX(-1)` about their anchors, as `RoomPicture.tsx` does.
- **The order of drawing** is by column plus row, and at one point the stool before the figure and the sofa before the cat.
- **The way in:** `test("lets a figure walk ...")` in `places.test.ts` lists what takes a tile. A seat is taken for everybody
  but its owner. Row 0 to 2 between the door and the rug is open floor.

| Agent | Seat (column, row) | Looks to |
|---|---|---|
| `brief-builder` | 3, 3 | lower right |
| `controller` | 6, 4 | lower left |
| `brief-auditor` | 3, 7 | lower right |
| `owner-steps` | 3, 5 | lower right |
| `screen-capturer` | 11, 1 | lower left |
| `design-director` | 8, 4 | lower left |
| `design-sketcher` | 10, 4 | lower left |
| `design-judge` | 8, 6 | lower left |
| `design-critic` | 10, 6 | lower left |
| `comment-sicko` | 6, 6 | lower left |
| `impeccable-asset-producer` | 0, 1 | lower right |
| `impeccable-documenter` | 0, 3 | lower right |
| `impeccable-finish-reviewer` | 0, 5 | lower right |
| `impeccable-manual-edit-applier` | 0, 7 | lower right |

## Outcome (2026-12-26)

Part 2 is built in the commit whose subject ends in "(brief 41)", without "part 1". Start a run with the CLI and within one
poll its author gets up, walks to the project's room and works there; end it and the figure goes home. How it is built:
[rooms.md](../../wiki/rooms.md), "Who is on it, and how they walk".

- **Watched for real** on a scratch board with made-up projects, the page open: walks began 0.1 to 9.2 s after the CLI's
  call. One run, three in three projects, their ends, and a run passed from `builder-a` to `helga` went as the brief says,
  and the labels matched `brief-board show`.
- **Smoothness**, 29 rooms and ten figures walking at once, 390x844, CPU slowed four times, headless Chromium: 60 frames a
  second, 95% within 22 ms, the slowest 179 ms, when all ten get up. Dragged at the same time: 53, 37 ms and 159 ms. The
  first build had 41 to 45 at the furthest zoom: each straight piece of a walk was an animation of its own, and the empty
  boxes of the hidden names were animated on the page's own thread. Not measured on a phone.
- **Size:** the page's chunk is 29.0 KB gzipped, 6.5 more than before, and one sheet of 24.8 KB comes with it, the one of
  the theme.
- **The header:** the fifth tab did not fit its row. At 1280 px two tabs had broken into two lines before, and the new one
  pushed the board's name into two as well. So below 1400 px the tabs stand 16 px apart instead of 32. At 1280 px each is on
  one line again, and everything but the tabs is where it was. At 1240 px the name and two tabs still break, as before. At
  360 and 390 px nothing moved, and the icon is new.
- **The lounge has one sign**, not fourteen: the last runs of the builder and the main session, then "12 agents don't report
  yet." The list has every agent.
- **Names** hang over the figures, above the walls, so somebody who walks behind a wall can be followed. The brief didn't ask
  for them; without them two builders in one room looked the same.
- **The fifth figure** walks to the room's door and is not drawn there. The label counts it.
- **Paused**, a zoom doesn't glide either, and somebody on the way is put where they were going. Under reduced motion a
  sentence stands in the button's place, because there is nothing to pause.
- **The last run** in the lounge comes from the board's own answer, which holds one run for each ticket. A run that somebody
  else took over later is not in it.
- **Tests:** 75 new unit cases and 18 browser cases, 13 of them in the new `web/e2e/walks.spec.ts`. Each rule was broken once and a
  test failed; three tests had to be made stricter for that. The old case "a zoom that a click stops halfway" failed now and
  then because an installed clock still runs with the real one. It stands still now, and holds with a forced delay of 400 ms.
- **To go live:** the web-only deploy under Owner steps, then open Rooms on the phone.
