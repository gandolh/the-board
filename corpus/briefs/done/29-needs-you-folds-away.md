# Brief 29: Needs you folds away

**Depends on:** nothing. Runs after brief 28 only because both touch `web/src/App.tsx`.
**Builder:** Sonnet.
**Before you start:** run `brief-board guide` (the repo's `CLAUDE.md` says so).

Filed 2026-11-30. The owner asked for the Needs you queue to be collapsible.

## Context

The Needs you queue (`web/src/NeedsStrip.tsx`, since brief 20's redesign) sits above the lanes. It has a head line
(a chevron, "Needs you" and a `RadioGroup` of totals by kind, plus "Show all" while a kind is chosen) and a row per
need below it. With several tickets waiting to deploy, the rows push the lanes a screen down. The head line already
draws a down chevron (an `aria-hidden` svg before "Needs you"), but it does nothing. Below 720 px the queue stops at
four rows until "Show all N".

## Decisions

All settled. None of them is open.

- **The chevron becomes the toggle.** It turns into a button that opens and closes the rows: "Hide the queue" or
  "Show the queue" as its accessible name, with `aria-expanded` and `aria-controls` on the list. Folded, the chevron
  points right, as a closed lane's does (`Collapsible.tsx` turns its chevron 90° when open). The 36 px target the lanes'
  toggle has applies here too.
- **The head line stays when folded.** "Needs you", the totals and "Show all" stay visible and keep working. Choosing
  a kind still narrows the board while the rows are folded, so the totals alone are enough to triage. Only the rows and
  the phone's "Show all N" button fold away.
- **The radios stay out of the button.** The toggle is the chevron alone, beside the head line's text, not a trigger
  wrapping the line, since a button can't hold the radio group. If Base UI's `Collapsible` can't take a trigger that
  sits apart from the panel's heading this way, use a plain `button` with the same ARIA, and keep Base UI out of it.
- **The choice is kept on the device**, in `localStorage` under `brief-board.needs-open` (`"true"` or `"false"`), next
  to `brief-board.theme` and named the same way. It is never sent to the API, so the board still only reads. On a first
  visit, or with any other stored value, the queue starts open, as it does today.
- **Folding is instant** under `prefers-reduced-motion`, and the chevron's turn uses the lanes' 150 ms otherwise.
- **Nothing else changes**: the rows, their order, the kinds' colours, and the queue vanishing when nothing waits.

## Files you OWN

- `web/src/NeedsStrip.tsx` and `web/src/NeedsStrip.test.tsx`, a small store for the kept choice under `web/src/lib/`
  and its test, `web/src/App.tsx` if the state has to live there
- `web/e2e/floor.spec.ts`, `web/e2e/shots.spec.ts` (the folded queue in the overflow, focus and reduced-motion specs)
- `web/DESIGN.md`, `corpus/wiki/board-ui.md`, `corpus/wiki/status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, the vendored copies, other repos.
- `web/src/Board.tsx`, `web/src/TopBar.tsx`, `web/src/route.ts`: brief 28 changes them.

## Steps

1. Add the kept choice: read `brief-board.needs-open`, start open when it holds anything but `"false"`, write it on each
   toggle. Test the first visit, a stored `"false"`, a stored junk value, and a write on toggle.
2. Make the chevron the toggle in `NeedsStrip.tsx`, as described above. Test that folding hides the rows and the
   phone's "Show all N", keeps the totals, that choosing a kind while folded still calls `onSelect`, and the ARIA
   attributes in both states.
3. Add the folded queue to the e2e specs: the focus ring on the toggle, no overflow at 390 px and 360 px folded and
   open, and reduced motion.
4. Note the toggle and the key in `board-ui.md` ("Needs you" and "Styling and themes", where the theme key is), in
   `web/DESIGN.md` and in `status.md`.

## Acceptance

- [ ] The chevron folds and unfolds the queue's rows; the totals stay and still narrow the board.
- [ ] A reload keeps the last choice; a first visit starts open.
- [ ] `npm run check` exits 0.
- [ ] The e2e specs pass, run the way the repo's `CLAUDE.md` runs them.
- [ ] `bash corpus/lint.sh` passes.

## Owner steps

- `node cli.ts brief-board deploy` from vps-deploy (the web build only; no server restart). It can ship with brief 28 in
  one deploy.

## Owner decisions

- Settled 2026-11-30 (owner): "the needs you should be collapsible." Keeping the totals in view, keeping the choice on
  the device and starting open are the controller's calls.

## Outcome

Built 2026-11-30. The chevron is a plain `button` (`NeedsStrip.tsx`) named "Hide the queue" or "Show the queue", with
`aria-expanded` and `aria-controls` on the rows' list; folded it points right. The open state lives in
`web/src/lib/needsOpen.ts` (a small external store like the theme's) under `brief-board.needs-open`, open unless the
stored value is exactly `"false"`. Folding hides the list with `hidden` (instant) and drops "Show all N"; the head line
and radios are untouched. The e2e floor spec gained a folded screen and three flows.

- **Commits:** e79e7c8 (the code), then the closeout commit.
- **Checks run:** `npm run check` exit 0; `npx playwright test` in `web/` passed; `bash corpus/lint.sh` passed.
- **Checks skipped:** a look at a seeded local board (no board server reachable); `brief-board` calls (not reachable).
- **Owner steps:** `node cli.ts brief-board deploy` from vps-deploy (web build only), with brief 28 if wanted.
- **Deviations:** a plain `button` instead of Base UI (the brief allows it). The jsdom tests render to static markup
  like the rest of the file, so the onSelect-while-folded click is covered by the e2e spec, not a unit test.
