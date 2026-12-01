# Brief 28: Blocked briefs on a page of their own

**Depends on:** nothing.
**Builder:** Sonnet.
**Before you start:** run `brief-board guide` (the repo's `CLAUDE.md` says so).

Filed 2026-11-30. The owner asked for blocked briefs to appear in a separate menu, not on the main board.

## Context

Since brief 14 (2026-11-07), a brief in `corpus/briefs/blocked/` or a todo in `corpus/todos/blocked/` has a ticket in
Backlog that carries its condition (`blockedBy`, the glossary's **Blocked by**). The board draws those tickets in the
Backlog cell, after the open todos (`cellTickets` in `web/src/Board.tsx`). On 2026-11-30 the live board held 18 of
them across 10 conditions ("a stronger machine", "the home media machine" and others), so they made up most of the
Backlog column. Agents never start them, and `brief-board needs` leaves them out.

The CLI already lists them apart: `brief-board blocked` groups them by condition (`groupBlocked` and `conditionKey`
in `cli/src/commands/blocked.ts`) and prints "18 blocked, waiting on 10 conditions." The board's response already
carries these tickets, so this is a web change with no new route.

The Blocked **status**, a ticket set aside until the owner does a step, is not part of this brief. Its column, the
header's "N blocked" pill and its rows in Needs you stay as they are. The owner chose that on 2026-11-30.

## Decisions

All settled. None of them is open.

- **The board drops every ticket with a condition.** Before the lanes are drawn, a ticket whose `blockedBy` is not
  null leaves the board: its cell, the status row's Backlog total, a lane's "open" test (`orderLanes`) and the tag
  filter's choices. Backlog keeps only the open todos. A lane left with nothing open sorts with the rest and starts
  collapsed, as any lane with nothing open does today.
- **A page of its own, "Blocked by"**, at `<base>blocked`, a tab after Older Done and Sprints in the header and the
  phone's bottom bar. The label is the glossary's term for the condition. The header's "N blocked" pill already means
  the Blocked status, and a tab named "Blocked" beside it would read as the same thing.
- **The page reads like `brief-board blocked`.** A line at the top: "18 blocked, waiting on 10 conditions." (the CLI's
  wording, singular forms as the CLI prints them). Below it, one section per condition: the condition as an `h3` with
  its count, then a row per ticket with its key, its lane (project) and its title. The groups and rows come in the
  CLI's order. A row opens the detail panel, as a row on Older Done does. With none it says "Nothing is blocked."
- **One grouping for both.** `groupBlocked` and `conditionKey` move to `shared/src/` (beside `groupNeeds`), with their
  tests. The CLI and the page import them from `@brief-board/shared`, so they can't drift.
- **The page uses the board's own data.** It reads `GET /api/board`, the response the board polls every 10 s, so it is
  the active sprint's tickets, as the CLI's `blocked` is. No server change and no new route.
- **The tag filter applies** on the page and carries between pages, as it does for Older Done.
- **The API is unchanged.** These tickets keep the `backlog` status; only the board stops drawing them in a column.
  Sync, the moves and `brief-board blocked` behave as before.

## Files you OWN

- `web/src/BlockedPage.tsx` and its test (new), `web/src/Board.tsx`, `web/src/App.tsx`, `web/src/route.ts`,
  `web/src/TopBar.tsx` (tab and bottom bar), their tests
- `shared/src/` (the moved `groupBlocked` and `conditionKey`, their test, the barrel export), `cli/src/commands/blocked.ts`
  and its test
- `web/e2e/fixtures.ts`, `web/e2e/floor.spec.ts`, `web/e2e/shots.spec.ts` (a blocked fixture and the new page in the
  overflow and theme specs)
- `web/DESIGN.md`, `corpus/wiki/board-ui.md`, `corpus/wiki/decisions.md`, `corpus/wiki/glossary.md` (Backlog's entry),
  `corpus/wiki/status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/`, the vendored copies (`vendor/`, `server/vendor/`, `web/vendor/`), other repos.
- `web/src/NeedsStrip.tsx`: brief 29 changes it.

## Steps

1. Move `groupBlocked` and `conditionKey` to `shared/src/`, export them, and have the CLI import them. Keep the CLI's
   output byte for byte. Its tests pass unchanged apart from imports.
2. Filter the tickets with a condition out of the lanes in one place, before `Board` and the status row's counts see
   them. Test that a Backlog ticket with `blockedBy` is not on the board, that the Backlog total leaves it out, and that
   a lane whose only open ticket is blocked sorts with the rest.
3. Add the `blocked` page to `route.ts`, the "Blocked by" tab to the header and the bottom bar (with an icon in the
   bottom bar's style), and `BlockedPage.tsx` as described above. Test the summary line, the grouping, the empty
   state and that a row opens the panel.
4. Add the page to the e2e overflow specs (390 px and 360 px) and the theme specs. At 360 px the bottom bar now holds
   five items, and none may clip or wrap.
5. Record the change. In `decisions.md`, revisit the 2026-11-07 entry: Backlog still holds these tickets in the API,
   but the board shows them only on the Blocked by page (2026-11-30, the owner's ask; rejected: keeping them in the
   Backlog cell after the todos, which buried the todos). Update Backlog's glossary entry the same way, and update
   `board-ui.md`, `web/DESIGN.md` and `status.md`.

## Acceptance

- [ ] No ticket with a condition is on the board, and the Backlog total counts open todos only.
- [ ] The Blocked by page lists every ticket `brief-board blocked` lists, in the same groups and order, with the same
      summary line.
- [ ] The Blocked status column, the "N blocked" pill and Needs you are unchanged.
- [ ] `npm run check` exits 0.
- [ ] The e2e specs pass, run the way the repo's `CLAUDE.md` runs them, including 360 px with the five-item bottom
      bar.
- [ ] `bash corpus/lint.sh` passes.

## Owner steps

- `node cli.ts brief-board deploy` from vps-deploy (the web build only; no server restart).

## Owner decisions

- Settled 2026-11-30 (owner): "blocked briefs to appear in a separate menu, not on the main board." The owner chose
  that only the tickets in `blocked/` folders move to the new page, and that the Blocked status column stays on the
  board, since those tickets wait on the owner and show in Needs you. The tab's name, the page's layout and the shared
  grouping are the controller's calls.

## Outcome (2026-11-30)

Built. Tickets with a `blockedBy` condition are filtered out of the lanes in one place (`withoutBlockedBy`, applied in
`App.tsx` before `Board` and the totals), and a Blocked by page at `<base>blocked` lists them grouped by condition under
the CLI's summary line. `groupBlocked`, `conditionKey` and a new `blockedSummary` live in `shared/src/blocked.ts`; the
CLI imports them and its output is unchanged. The tab follows Sprints; the bottom bar holds five items.

- **Commits:** the code commit "Blocked briefs on a page of their own", then the closeout commit.
- **Checks run:** `npm run check` exit 0 (typecheck, lint, format, contrast, conventions, tests); `npx playwright test`
  in `web/` passed (124 passed, 62 skipped: the screenshot specs, which run only with `SHOTS_DIR`); `bash corpus/lint.sh`
  passed.
- **Checks skipped:** a look at the page against a seeded local board (no board server is reachable from the build
  machine); the e2e stub stands in for it. `brief-board` board calls: none made, the board was not reachable.
- **Owner steps:** `node cli.ts brief-board deploy` from vps-deploy (the web build only; no server restart).
- **Deviations:** the e2e fixture's Blocked-status ticket lost its `blockedBy` (the API gives that field only to Backlog
  tickets, and it would have left the board); a lane with no ticket left after the filter is dropped.
