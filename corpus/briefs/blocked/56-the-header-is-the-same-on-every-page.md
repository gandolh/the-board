# Brief 56: The header is the same on every page

**Blocked by:** the owner's yes to its drawing on the design board: order A, order B, or neither

**Depends on:** none.

**Builder:** Opus: one header for six pages at three widths, with a route of the server behind it, and no item may move
by a pixel from one page to the next.

**Before you start:** run `brief-board guide`.

Filed 2026-12-27 on the owner's ask: "when i navigate through pages the topbar layout changes, i would like it to have
the same on every page, even though some items might go hidden because they are irelevant". The code was read that day,
and both orders were sketched and measured on a throwaway board. Line numbers are from that day.

## Context

The tabs in the header move when a person goes from one page to the next, so the pointer that just pressed "Sprints" no
longer rests on it. On a phone the header changes its height. The Account page has no header at all.

The header is one grid with seven named areas in `auto` columns (`web/src/TopBar.tsx:44-49`): the name, the sprint, the
blocked count, the tabs, the clock, the tag filter and the account. Each page hands it what it happens to have:

| Page | Sprint | Blocked count | Tag filter |
|---|---|---|---|
| Board (`web/src/App.tsx:83`) | yes | yes | yes |
| Blocked by (`web/src/BlockedPage.tsx:24`) | yes | no | yes |
| Older Done (`web/src/DonePage.tsx:25`) | no | no | yes |
| Sprints (`web/src/SprintsPage.tsx:31`) | yes | no | no |
| Rooms (`web/src/rooms/RoomsPage.tsx:39`) | yes | no | no |
| Account (`web/src/AccountPage.tsx:27`) | no header, a "Back to the board" link | | |

A cell that gets nothing is empty and takes no room, so everything after it slides. Measured at 1440 px, the first tab
starts at 480 px on Board, at 208 px on Older Done and at 390 px on the other three. At 390 px the header is 105, 101 or
97 px high, and the Rooms icon jumps. At 1000 px the tabs hold and the sprint, the count and the filter move.

## Decisions

All settled but the order, which the owner picks on the drawing.

- **One header on all six signed-in pages,** Account too. Account loses its "Back to the board" link: the tabs do that.
  Its heading stands as far below the header as the heading of Sprints.
- **The sprint and the blocked count show on every page,** with the same values. The count is the board's: the tickets in
  Blocked that the Board counts today (`web/src/App.tsx:50`). It says the same on Blocked by, which lists other tickets.
  No word changes.
- **The tag filter shows on Board, Older Done and Blocked by,** and not on Sprints, Rooms and Account. It stands beside
  the free space, so nothing else moves when it is gone. Its box has a fixed width (120 px, 128 px on a phone), so the
  names of the tags don't change the row; a longer name is cut in the closed box and whole in the list.
- **The order, B (the controller's pick):** the name, the tabs, free space, the tag filter, the sprint, the count, the
  clock, the account. Only the name stands before the tabs, so no sprint number, count or late answer can move them.
  **A** keeps today's order: the name, the sprint, the count, the tabs, free space, the tag filter, the clock, the
  account. Build the one the Drawing line names.
- **One row starts at 1340 px,** and the tabs take their wide padding from 1440 px. Today these are 1240 and 1400, and at
  1240 to 1290 px the full set doesn't fit in one row: the name and two tabs break in two. Between 720 and 1339 px the
  header has two rows on every page: the name and the status in the first, the tabs and the tag filter in the second.
- **On a phone the header has its three lines on every page:** the name with the Rooms icon and the count at the right
  edge, the sprint, the clock, and the tag filter at the right of lines two and three. Where a page has no filter, its
  place is empty and the lines stay. The bottom bar doesn't change.
- **The header is mounted once, above the pages,** and keeps what it shows while a page changes. In the sketch each page
  mounts its own, and the sprint and the count blink out at every change; that is the fault this decision removes.
- **Its two facts come from one small route,** `GET /api/header`, which answers the active sprint (`number`,
  `startedOn`) and the blocked count. The header asks it every 10 seconds, as pages ask today, on every page. It sits
  behind the same sign-in as every other route. The count is worked out in one function in `shared/` that the Board
  uses too, so the header and the Board's page title can't disagree.
- **The clock and the banner "The board's API isn't answering" follow the open page's own data** where the page has some,
  and the header's own on Account. A page tells the header through a small store of the kind `web/src/route.ts` is, with
  `useSyncExternalStore`.
- **A tab keeps the width of its bold label,** so the tab that is open doesn't push its neighbours.
- **`scrollbar-gutter: stable` on the page,** so a long page's scrollbar doesn't move the header by its width. It was
  not tried in the sketch: keep it if the walk shows that it holds, and say so if it doesn't.
- **Stored data isn't touched.** The route reads, and nothing new is kept in the browser.

## Files you OWN

- `web/src/TopBar.tsx`, `web/src/App.tsx`, `web/src/AccountPage.tsx`, and the header's call in `web/src/DonePage.tsx`,
  `web/src/BlockedPage.tsx`, `web/src/SprintsPage.tsx` and `web/src/rooms/RoomsPage.tsx`
- A new store for what a page tells the header, beside `web/src/route.ts`, and `web/src/api.ts`
- `server/src/features/board/` for the route, `shared/` for its answer and the count, their tests, and `web/e2e/`
- `corpus/wiki/board-ui.md` ("Header"), and the README's pictures that show the header, taken again as
  `docs/images/shots.md` says

## Files you must NOT touch

- The rest of `web/src/rooms/`, `vendor/`, and the items of the bottom bar

## What to do

1. The walk first: a browser test that opens the six pages at 1440, 1340, 1000 and 390 px and writes down the left edge
   of every header item and the header's height. It fails on today's code.
2. The route, its answer in `shared/` and the shared count, with their tests: 401 without a sign-in, and the count of
   the Board for a seeded board.
3. The store and the one header above the pages. The drawing's folder holds the sketch as a patch: it has the grid, the
   fixed widths and the phone's lines, and not the one mounted header.
4. Account inside it, without its link.
5. The wiki's "Header" paragraph and the README's pictures.

## Acceptance

- At 1440, 1340, 1000 and 390 px every header item has the same left edge on all six pages, to half a pixel, and the
  header has the same height. The walk holds it, and it failed before the change.
- With the header's answer held back by 400 ms, a walk through the tabs never moves the first tab, and the sprint and
  the count stay on the screen from one page to the next.
- With sprint 12, "12 blocked" and an account name of eight letters, nothing breaks in two or is cut from 1240 to
  1440 px.
- Account has the header and no "Back to the board" link.
- The tag that is chosen still carries between Board, Older Done and Blocked by.
- `GET /api/header` answers 401 without a sign-in.
- Captures at 1440, 1000 and 390 px, light, and at 1440 px dark, beside the drawing's.
- `npm run check` exits 0.
