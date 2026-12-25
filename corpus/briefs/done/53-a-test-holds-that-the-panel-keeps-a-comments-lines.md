# Brief 53: A test holds that the panel keeps a comment's lines

**Depends on:** none. Brief 42 also edits `web/src/DetailPanel.tsx`, so the two are not built at the same time.

**Builder:** Sonnet: one component moves into its own file and gets a test.

**Before you start:** run `brief-board guide`.

Filed 2026-12-24 from this repo's open todos, which the owner had read and asked to be built: stored data stays as it
is, and nothing a person sees changes without an approved drawing. The code was read again before filing. Line numbers
are from that day.

## Context

A comment on a ticket keeps its line breaks since brief 51, so an agent's four report lines and two deploy commands
stand one per line. If somebody drops the one word that asks for it, every check still passes and the lines run
together again.

The word is `keepLines` in `web/src/DetailPanel.tsx:230`. `web/src/MarkdownText.test.tsx` holds what `MarkdownText`
does with it, and nothing holds that the panel gives it. The panel can't be drawn in a unit test: it loads its ticket
in an effect and stands in a dialog. Written down as open in the outcome of brief 51.

## Decisions

All settled. None is open.

- **One comment becomes a component of its own,** in a new file beside the panel, with the markup of
  `web/src/DetailPanel.tsx:217-231` unchanged. It takes the comment and nothing else, so a unit test can draw it.
- **Not a browser test:** `npm run test:e2e` isn't part of `npm run check`, so a browser test would fail only when
  somebody remembers to run it.
- **What it needs moves with it:** `ROLE_BADGE`, `ROLE_BADGE_BASE` and `roleBadge`. `HEAD` goes to `web/src/looks.ts`,
  because the panel's questions use it too.
- **A person sees no difference.**

## Files you OWN

- `web/src/DetailPanel.tsx` (the comments' list), the new component and its test beside it, `web/src/looks.ts`
- `corpus/wiki/board-ui.md` (the line on the panel, if it names the file)

## Files you must NOT touch

- `web/src/MarkdownText.tsx`, `web/e2e/fixtures.ts`, `shared/`, `server/`, `cli/`

## What to do

1. Take the browser suite's captures of the open panel first: `SHOTS_DIR=<a scratch folder> npm run test:e2e -w
   @brief-board/web -- shots`.
2. Move the component. Write a test in the way of `web/src/MarkdownText.test.tsx`: a comment of two lines, drawn with
   `renderToStaticMarkup`, has the two classes that keep lines.
3. Take `keepLines` out in a scratch copy and see the new test fail.
4. Take the captures again and compare.

## Acceptance

- The outcome note holds the message of the test failing without `keepLines`.
- The captures of the open panel are the same before and after, at every width and in light and dark.
- `npm run test:e2e` exits 0, and `npm run check` exits 0. Going live needs nothing: nothing that a person sees
  changes.

## Outcome (2026-12-25)

Built in the commit that ends in "(brief 53)". One comment is `TicketComment` in `web/src/TicketComment.tsx`, with the
markup it had in the panel, and `web/src/TicketComment.test.tsx` draws one of two lines.

- **The test without `keepLines`**, in a scratch copy:

  ```
  FAIL  web/src/TicketComment.test.tsx > a ticket's comment > keeps the lines its author broke
  AssertionError: expected [ 'wrap-anywhere', …(16) ] to deeply equal ArrayContaining{…}
  -   "[&amp;_p]:whitespace-pre-line",
  -   "[&amp;_p_br]:hidden",
  ```

- **The open panel is the same before and after,** pixel by pixel and in its HTML, at 1280 and 390 px, light and dark.
  At 390 px in the dark, 13 pixels of the dimmed board behind the panel differ by at most 2 steps of 255, on the round
  corners of the status tiles. Two runs of the same code differ there too, so it is the browser's drawing, not the change.
- **`ROLE_BADGE_BASE` went to `looks.ts`, not with the component.** The panel's questions use it too, which is the
  brief's own reason for `HEAD`.
- `npm run test:e2e` exits 0 (142 passed; the 66 captures are skipped without `SHOTS_DIR`), and `npm run check` exits 0.
- Nothing to deploy: a person sees no difference.
