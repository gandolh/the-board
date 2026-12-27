---
summary: How the read-only board in the browser is built, as of 2026-11-13 (the redesign "The queue and the lanes": a Needs you queue, one sticky status row from 1100 px, lanes that stack below it, a bottom bar under 720 px). Its GETs and where the API is, polling every 10 s and the banner when the API is down, the tag filter (in the browser, carried between pages), lanes that stack below 1100 px and never scroll sideways (2026-11-13), cells past five cards that stop at 600px and scroll (2026-11-09), the Older Done page for Done past the board's 14 days and how a ticket is on exactly one of the two (2026-11-09), the one header above every page, what it asks for and where its folds are (2026-12-27), the Sprints page of closed sprints (2026-11-10), the non-modal Base UI detail panel and the wrappers Base UI sits behind (2026-11-11), the Tailwind stylesheet, its tokens and the Light / Dark / System switch (2026-11-11), where the Rooms page sits (2026-12-26; the page itself is rooms.md), and the demo seed script.
updated: 2026-12-27
---

# Board UI

Code: `web/src/`. Read-only, see [decisions.md](decisions.md), "The UI is
read-only". How the rest fits together: [architecture.md](architecture.md).

`web/src/`; `api.ts` holds the only requests, all GETs (the board, a
ticket, since 2026-11-06 what needs the owner, for the strip above the
lanes that narrows the board to one kind at a click, since 2026-11-09
older Done, since 2026-11-10 the sprints and one sprint, since 2026-12-26 the visits, on the Rooms page, and since 2026-12-27
the header's two facts), built from
`API_BASE` in `base.ts` (`/brief-board-api`). Vite's `base` is
`BRIEF_BOARD_BASE`, default `/brief-board/`, so assets load from
`/brief-board/assets/`; in dev, Vite proxies `/brief-board-api` to
127.0.0.1:8806 and strips the prefix as Caddy does. It polls every 10 s
(`POLL_MS`), pauses while the tab is hidden, and keeps the last data behind a
banner when the API is down. Tickets with a `blockedBy` condition are filtered out before the lanes
(`withoutBlockedBy` in `Board.tsx`: cells, totals, lane order, tag choices) and listed on the Blocked by page
(`BlockedPage.tsx`, `<base>blocked`, from the same `GET /api/board`), grouped by condition with `groupBlocked` from
`@brief-board/shared`, the CLI's grouping, under its summary line (2026-11-30). The tag filter works in the browser on the polled
board; the Blocked count and the tab title ("(1 blocked) brief-board") stay
board-wide. Nothing scrolls sideways (since 2026-11-13, [decisions.md](decisions.md),
"Nothing on the board scrolls sideways"). From 1100 px one status row, sticky at the top
of the screen, is the column header for every lane; below 1100 px a lane stacks its non-empty
statuses as headings with their cards, in a grid of 300 px columns, and its empty statuses fold into one
line, "Backlog, Blocked: empty". Light, Dark and System are the owner's choice, light on a first visit
(see "Styling and themes" below). Ticket markdown goes through
`react-markdown` with `skipHtml`.

Since 2026-11-09 a cell holding more than five cards (`CELL_CARDS` in
`Board.tsx`) gets the `CELL_LONG` utilities and a `data-long` attribute: it
stops at `--cell-cap` (600px, about five Done cards) and scrolls inside, from 1100 px (below it the
cards flow in the page). Only those utilities cap
a cell, so one of five cards or fewer is as tall as its cards whatever their
height. Older Done
(`DonePage.tsx`, `<base>done`) lists `GET /api/done`: Done tickets past the
board's 14 days, not hidden, by project as the lanes are, newest Done first.
The board keeps a ticket while `status_changed_at` is at or after the cutoff
and the page takes it once it is before, so a ticket is on exactly one. The
tag choice carries between them.

Since 2026-11-10 the board and older Done show the active sprint's tickets
only, and the header names it, "Sprint 2 · since 2026-11-10" (`SprintName`,
the day as stored, UTC). The Sprints page (`SprintsPage.tsx`, `<base>sprints`) lists the closed sprints from `GET /api/sprints`,
newest first: each is a heading, "Sprint 1 2026-11-10 to 2026-11-10 4 Done",
that opens (a `Collapsible`, like a lane) to its Done tickets by project,
older Done's list with `h4` project headings, fetched once from
`GET /api/sprints/:number`, since a closed sprint never changes. The newest
starts open; an empty one says "No Done tickets."; a row opens the detail
panel. Nothing on it writes: starting a sprint is the CLI's
([decisions.md](decisions.md), "Sprints").

Since 2026-10-23 the detail panel is a non-modal Base UI `Dialog` with
`disablePointerDismissal`, so clicking another card switches the ticket
instead of closing the panel. `App.tsx` keys it by ticket, so focus lands on
Close and Escape returns it to the card that opened it. Since 2026-11-11 the
panel's heading is the `Dialog.Title`; until the ticket loads the panel is
named by `aria-label="Ticket <key>"`. Under "Earlier runs" it lists the ticket's visits (2026-12-26). Lanes and sprints are `Collapsible`s.

Since 2026-11-11 Base UI is imported only under `web/src/components/ui/`:
`Dialog.tsx` (`Panel` and `PanelTitle`, the side panel `DetailPanel` fills),
`Collapsible.tsx` (the lane and the sprint, with the chevron and an optional
`h3` around the trigger) and `RadioGroup.tsx`. The needs strip is a
`RadioGroup` named "Needs you": one Tab stop, the arrow keys move and choose,
nothing is chosen while the filter is off, and "Show all" beside it clears the
choice (a chosen radio can't be unchecked, so a second click no longer clears
it). The group is `display: contents` (class `contents`), so its radios lay out
in the strip's own row; a box of its own wrapped the strip differently at
390 px, and Chrome keeps the `radiogroup` role on a `contents` element. The
wrappers take their utility classes as props from the caller.

## The header (2026-12-27)

`TopBar.tsx` is mounted once, in `App.tsx`, above the six signed-in pages, Account too. Every item stands at the same
place on all of them, so the pointer that pressed a tab still rests on it, and nothing blinks out while a page changes.

- **The order** is the name, the tabs, free space, the tag filter, the sprint, the blocked count, the clock, the account
  (the owner's pick, [the drawing](../../design/56-the-header-is-the-same-on-every-page/README.md)). Only the name stands
  before the tabs, so no number and no late answer can push them. A tab is as wide as its bold label.
- **The tag filter** shows on Board, Older Done and Blocked by. It stands beside the free space, and its box has a fixed
  width (120 px, 128 px on a phone), so nothing moves when it goes or when a tag has a long name.
- **The sprint and the count** come from `GET /api/header`, asked every 10 seconds on every page. The count is
  `blockedCount` in `shared/`, which the board's page title uses too: tickets in Blocked, without those that wait on a
  condition. So Blocked by, which lists those, shows the board's number in its header. The two ask at different moments,
  so for up to 10 seconds one can be ahead.
- **The clock and the banner** follow the open page's own data. A page tells the header through a small store
  (`pageAnswer.ts`, `useTellHeader`), and on Account, which has no data, they are the header's own. While a page waits for
  its first answer the clock keeps the last time anything answered.
- **The folds.** One row from 1340 px; from 720 px two, the name and the status, then the tabs and the filter; on a phone
  three lines of a fixed height, with Rooms as a door icon, since the bottom bar has no room for a sixth item. The tabs
  take their wide padding from 1440 px. 1340 and 1440 are widths of the header itself, a container query (`mid:` and
  `@min-[1340px]/header:`), because the full row needs all of its 1340 px and a desktop scrollbar takes 15 of the
  window's. The page keeps the scrollbar's place (`scrollbar-gutter: stable`), so a short page and a long one have the
  same header.

`web/e2e/header.spec.ts` measures all of it, and films the header while it walks through the tabs.

## The Rooms page (2026-12-26)

`web/src/rooms/`, at `<base>rooms`: a room per lane of `GET /api/board` on a map, and a list that says the same. The way
in is a tab after "Blocked by", and on a phone the door icon in the header. `App.tsx` loads it with `lazy`, as a chunk of its own. It polls as the board does and keeps its last picture
behind the banner. How the map, its places, its zoom and the walks work: [rooms.md](rooms.md).

## Styling and themes

Since 2026-11-11 the whole web app is Tailwind 4, from one stylesheet,
`web/src/styles/index.css`. Its `@theme` holds every token and clears
Tailwind's default colour, text, radius and shadow scales, so only the board's
own exist. Colours name a role (`surface`, `ink`, `ink-muted`, `line`,
`accent`, `danger`, `page`, `surface-sunk`, `banner-bg`, `banner-text`, plus `well-edge`, `outline`, `on-accent`,
`focus`, `scrim`, the four washes, `warn` and the seven status colours, named as the API names them) and are
`light-dark()` pairs. The type scale is `meta`, `small`, `body`,
`heading`, `title`, `display`; each size carries its line height, and some a weight (`small` is bold, `heading`
500, `title` and `display` 700). The text is Atkinson Hyperlegible Next, the ticket keys its Mono
(`font-mono`), both self-hosted from `@fontsource` packages.
The 14 px base sits on `body`, the root keeps the browser's size. `narrow:`
(`max-width: 1099px`) and `phone:` (`719px`) are custom variants; each stops at the pixel before the edge the design names. `mid:` is a third,
a header narrower than 1340 px (see "The header").

Classes that depend on data (a status's colour, a role's badge, a needs kind's
colour) are whole strings in a `Record` beside the component that uses them, so
Tailwind's scanner sees them. `web/src/lib/cn.ts` is `tailwind-merge` told these token
names. `looks.ts` holds the class strings several screens share (the button,
the count, the tag), and `MarkdownText.tsx` puts back, on its wrapper, what the
reset took from react-markdown's elements.

Light, Dark and System are a `RadioGroup` on the account page
(`ThemeSwitch.tsx`), kept in `localStorage` and never sent to the API, so the
board still only reads. `web/src/lib/theme.ts` is the vendored theme library's store
(`web/vendor/theme/`, theme 1.0.0, `createThemeStore({ app: "brief-board", carryOverBareKey: true })`) and sets
`data-theme` on `<html>`; the library's `themeBoot` plugin in `web/vite.config.ts` puts the boot script, built with
the same options, in the page's `<head>`, where it does the same before the first paint, light when nothing is
stored. `color-scheme` follows the attribute, so System tracks the
operating system in CSS, with no listener. The choice is kept under `brief-board.theme`: the board shares one
`localStorage` with the other apps on the domain, so a bare `theme` would be one setting for all of them. When
`brief-board.theme` holds nothing valid, the store and the boot script read the bare `theme` once
(`LEGACY_THEME_KEY`), copy a valid value to `brief-board.theme` and never write or delete the bare key. The
vendored copy is never edited: a newer version is vendored over it from the `libraries` repository.

The Needs you queue's open or folded state is kept the same way, on the device only, under `brief-board.needs-open`
(`"true"` or `"false"`); a first visit or any other value starts it open.

`scripts/seed-demo.ts` (plain `node`) fills a scratch board with three
made-up projects. It refuses a board holding any other project. No one ticket
can carry all six message roles, because a confirmation needs Blocked → Done,
so the seed spreads them over two.

## The redesign (2026-11-13)

Brief 20 built the owner's approved direction "The queue and the lanes". [web/DESIGN.md](../../web/DESIGN.md)
records what shipped. In short:

- **Header** (`TopBar.tsx`): from 1240 px one 56 px row (name, sprint, blocked pill, the tabs Board, Older Done and
  Sprints, the clock, the tag select, the account); from 720 px the tabs take a second row with the tag select; under
  720 px a bottom bar (`BottomBar`) holds Board, Older Done, Sprints, Blocked by and the account (five items, none clipped at 360 px), and the Sprints icon is a calendar, Blocked by's a slashed circle.
  The current page has an ink bar. The header scrolls away; the status row stays.
- **Needs you** (`NeedsStrip.tsx`): a queue, a row per need (kind pill, key, title, the API's reason). The head line
  holds a `RadioGroup` of totals by kind; the rows of the chosen kind are drawn pressed, and "Show all" clears the
  choice. A row is not a control. On a phone the queue stops at four rows until "Show all N" (`usePhone`). Since
  2026-11-30 the chevron is a plain `button` (not Base UI: the radios share its line, so it cannot wrap them) named
  "Hide the queue" or "Show the queue", with `aria-expanded` and `aria-controls` on the list. Folded, the rows and
  "Show all N" go; the head line, the totals and "Show all" stay and still narrow the board. The choice is kept by
  `web/src/lib/needsOpen.ts` under `brief-board.needs-open`.
- **Lanes** (`Board.tsx`): a band 38 px high (a 36 px toggle in a 1 px edge), wells hanging 4 px below it. One DOM serves
  both layouts: each cell is a well from 1100 px and a heading with its cards below it.
- **Panel** (`DetailPanel.tsx`, one comment in `TicketComment.tsx`, and `Dialog.tsx` under `web/src/components/ui/`): still the non-modal Base UI dialog; under 720 px a bottom
  sheet below a dimmed strip of the screen, with no drag handle.
- **Checks**: `web/e2e/` (Playwright, Vite alone with every GET stubbed from `fixtures.ts`, a frozen clock) runs the
  focus ring, reduced motion, 390 and 360 px overflow and theme-switch specs in light, dark and system;
  `SHOTS_DIR=<dir> npm run test:e2e -w @brief-board/web -- shots` writes the screenshots. `npm run check:contrast`
  measures the built tokens.
