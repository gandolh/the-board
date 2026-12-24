# Brief 50: An answered question leaves the queue

**Depends on:** none.

**Builder:** Sonnet: one key, two class names and their tests.

**Before you start:** run `brief-board guide`.

Filed 2026-12-23 by the third improvements sweep over the estate's repos. The code was read again before filing. Line
numbers are from that day.

## Context

"Needs you" lists what waits for the owner. A question that was answered can stay in that list until the page is
reloaded.

`web/src/NeedsStrip.tsx:104` gives each row the key `kind:key`. The API sends one row per open question, so a ticket
with two questions gives two rows with the same key. When a row above them goes away, React loses track of the pair:
it draws them again and never removes the old ones. In a run with 8 rows, answering every question left the API with 4
rows and the page with 8. The count above the list was right.

The same list lets a long word out of its column (lines 120-121). At 1280 px a title with a file path is drawn 75 px
over the reason beside it. On a 390 px phone the end of a long URL is cut off. The cards and the ticket panel already
break such words with `wrap-anywhere`.

## Decisions

All settled. None is open.

- **The key is `kind:key:reason`.** A question's reason starts with its number, so the key is unique, and the API
  stays as it is.
- **The title and the reason get `wrap-anywhere`**, as on the cards. Nothing else about the rows changes.

## Files you OWN

- `web/src/NeedsStrip.tsx`, `web/src/NeedsStrip.test.tsx`
- `web/e2e/needs.spec.ts` (new)

## Files you must NOT touch

- The server, `shared/`, `web/src/Card.tsx`, `web/e2e/fixtures.ts` (the new test stubs its own `/api/needs`)

## What to do

1. Export a small `needId(need)` and use it as the key. Test that two questions on one ticket get different ids.
2. Write the browser test first and see it fail: stub `/api/needs` with an older question on one ticket above two
   questions on another. Let the next poll drop the first, then the other two.
3. Add the two class names. In the same browser test, check at 390 px and 1280 px that a title with a long path and a
   reason with a long URL end inside their columns.

## Acceptance

- After each poll the page shows exactly the rows the API sent, with no reload.
- No text in the list ends past its column at either width.
- `npm run check` and `npm run test:e2e` exit 0. Deploy step: brief-board's web part, the owner's.

## Outcome (2026-12-24)

Built in the commit that ends in "(brief 50)". The rows are keyed by `needId`, `kind:key:reason`, and the title and the
reason carry `wrap-anywhere`. `web/e2e/needs.spec.ts` lets two polls drop rows under a moved clock, and checks at 390
and 1280 px that no span of a row is wider than its box. The unbroken URL in it has no hyphen or slash to break at, so
that the check fails without the class. **To go live:** brief-board's web part.
