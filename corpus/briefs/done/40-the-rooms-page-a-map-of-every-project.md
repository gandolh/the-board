# Brief 40: The Rooms page, a map of every project

**Depends on:** brief 39, approved by the owner.
**Builder:** Sonnet.
**Before you start:** run `brief-board guide`, and read [rooms.md](../../wiki/rooms.md) and
[board-ui.md](../../wiki/board-ui.md).

Filed 2026-12-22. The page and its map, with rooms that tell the truth and nobody in them yet.

## Context

Brief 39 made the shared room parts, the sheets and the scaling rule. This brief puts a room on a map for every project
and gives the page its list, its controls and its labels. Brief 41 adds the characters and the way in, so until then the
page exists at its address and nothing links to it.

`GET /api/board`, which the board polls every 10 s, already sends what the page needs: a lane per project with a ticket
in the active sprint, and on every ticket its latest run, open or ended (`run` in `ticketSchema`).

## Decisions

All settled. None of them is open.

- **The page is `rooms`** in `web/src/route.ts`, at `<base>rooms`. It loads as its own chunk, so the board's script
  doesn't grow. It reads `GET /api/board` through `usePolling`; no new route and no server change.
- **A room per lane in the response,** including a lane that holds only blocked tickets. Rooms stand in alphabetical
  order in rows around the lounge's plot, which is in the middle. The order never depends on activity, so a room stays
  where the owner last saw it. Streets one tile wide run between the rows.
- **Every room is built from the shared parts with the crate as its object,** except game-engine, which has its cabinet.
  The rug, plant and shelf vary by a number worked out from the project's name, so a room always looks the same.
- **A room's label** is real text on the board's own surface: the project's name, then one line.
  - An open run: the line `runLine` in `web/src/runs.ts` already writes, one per run.
  - No open run: "Last: brief-board-37, moved to Done, 21h ago", from the lane's run with the latest end.
  - No run on any ticket in the response (the active sprint, with Done from the last 14 days): "No recent runs."
- **Labels keep their size** while the map zooms (`KeepScale` in react-zoom-pan-pinch). At the furthest zoom they show
  the project's name only.
- **The map is `react-zoom-pan-pinch` 4.4.0**, pinned. Drag, wheel and pinch move it; `+`, `-` and "Center" buttons do
  the same. When a zoom ends it settles on the nearest step where an art pixel is a whole number of device pixels. It
  opens at the largest step where one room fits the width, on a room with an open run if there is one, else on the
  lounge.
- **The map has its own box**: 70% of the screen's height, 640 px at most. It pans inside the box, and the page never
  scrolls sideways. On a phone some page always shows below it, so a thumb can scroll past the map.
- **A list says the same things in text.** Sections "Working now" and "Projects", in a column beside the map from
  1100 px and below it on narrower screens. A project's row has a "Show on map" button and its ticket key opens the
  detail panel. The list is the way in for the keyboard and screen readers, so the map is `aria-hidden` and its buttons
  are out of the tab order.
- **A click on a room opens the detail panel** with its open run's ticket, or its last run's. A room with no run isn't a
  button.
- **Day and night follow `data-theme`** by swapping the sheet, as the tokens do. System follows the device.
- **When the API is down** the page keeps its last picture behind the board's banner.

## Files you OWN

- `web/src/rooms/` (new: the page, the map, the list, the layout, the labels, their tests)
- `web/src/route.ts`, `web/src/App.tsx`, `web/package.json` and the lockfile
- `web/e2e/fixtures.ts`, `web/e2e/floor.spec.ts`, `web/e2e/shots.spec.ts` (the new page)
- `web/DESIGN.md` (the page, and the two exceptions below), `corpus/wiki/decisions.md`, `corpus/wiki/board-ui.md`,
  `corpus/wiki/rooms.md`, `corpus/wiki/status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, the vendored copies, `web/src/TopBar.tsx` (brief 41 adds the way in).

## Steps

1. Work out the rooms from the board's response in one pure function: lanes in, rooms with their label lines out. Test an
   open run, two open runs, a stale run, a last run, no run, and a lane with only blocked tickets.
2. Lay the rooms out in another pure function: the same projects always give the same places, no two rooms overlap, and
   every door touches a street. Brief 41 walks on these streets.
3. Build the page, the map and the list, and lazy-load them from `App.tsx`.
4. Add the page to the overflow specs (390 and 360 px), the theme specs and the reduced-motion spec.
5. Record the two exceptions in `web/DESIGN.md`: the map pans inside its box, and motion is allowed inside it. The
   note of 2026-12-22 under "Nothing on the board scrolls sideways" in `decisions.md` says "not built"; correct it to
   what shipped.

## Acceptance

- [ ] `<base>rooms` shows a room for every lane the API returns, and each label matches that lane's runs.
- [ ] The list alone, with the keyboard only, reaches every project and opens every ticket the map can open.
- [ ] No page-level sideways scroll at 1280, 390 and 360 px.
- [ ] The board's entry script grows by less than 2 KB gzipped, and the page's own chunk is under 60 KB with its art.
- [ ] No link to the page exists yet.
- [ ] `npm run check` exits 0, the e2e specs pass and `bash corpus/lint.sh` passes.

## Owner steps

- None. The page ships with brief 41's deploy.

## Owner decisions

- Settled 2026-12-22 (owner): a room per project plus a lounge, and a place to drag and zoom. The order of the rooms,
  the library, the list beside the map and the box's size are the controller's calls.

## Outcome (2026-12-26)

Built in the commit whose subject ends in "(brief 40)". `<base>rooms` shows a map with a room per lane and a list that
says the same. Nothing links to it, nobody is drawn in the rooms, and the lounge is an empty plot with its name on it.

- **The size:** the board's entry script grew by 0.85 KB gzipped. The page's own chunk is 22.3 KB gzipped and the two
  sheets are 8.2 KB, so 31 KB travel. The acceptance line's 60 KB is read as gzipped: unpacked, the chunk is 77 KB. About
  12 KB of those are the text grids of the room's shell, which come along because `PLACES` sits in the same file as they do.
- **Dragging,** with 29 rooms on the map, in headless Chromium on the laptop: 61 frames a second at 390x844 with the CPU
  slowed four times, 95% of the frames within 22 ms, the slowest 62 ms. At 1280x800, slowed the same, 62 frames, 25 ms and
  37 ms. With other work on the laptop the same walk gave 55 frames, 34 ms and 91 ms at 390x844. Not measured on a phone.
- **One change to a decision above:** the map opens at the largest step where a room and its label fit the box by width
  *and by height*. On a phone that is the same step. In a wide box the width alone gives a room higher than the box, with
  its label cut off.
- **Between two rooms** lie four tiles of ground, not one: a 40 px wall hides almost three tiles behind it. The street is
  the one tile that is seen, and a lane goes from it to each door.
- **`Page` in `route.ts` doesn't hold `rooms`,** because the header has an icon for every `Page` and `TopBar.tsx` was not
  to be touched. Brief 41 moves it in and drops `Address` and `NO_TAB`.
- **When the sprint's projects change under an open map,** the map opens again. Its old place on a map
  of another size could be nothing but empty ground, as the first build of the page showed.
- **The tests:** 73 new unit cases (48 of them are four checks of the layout at 12 sizes) and 20 browser cases in
  `web/e2e/rooms.spec.ts`, which is new, beside the specs that the brief names. Each rule was broken once and a test failed.
- **To go live:** nothing on its own. It goes with brief 41's deploy.
