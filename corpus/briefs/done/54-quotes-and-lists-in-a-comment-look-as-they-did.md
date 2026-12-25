# Brief 54: Quotes and lists in a comment look as they did

**Depends on:** 53, whose test draws the comment.

**Builder:** Sonnet: two class names and their test.

**Before you start:** run `brief-board guide`.

Filed 2026-12-24 from this repo's open todos, which the owner had read and asked to be built: stored data stays as it
is, and nothing a person sees changes without an approved drawing. The code was read again before filing. Line numbers
are from that day.

## Context

Brief 51 gave comments their line breaks back and promised that lists, code blocks and quotes look as before. Two of
them don't: a quote wrapped by hand, and a list with blank lines between its items, now show each line break of their
author too.

`KEEP_LINES` in `web/src/MarkdownText.tsx:13` is `[&_p]:whitespace-pre-line [&_p_br]:hidden`, which means every
paragraph at any depth. Markdown puts a paragraph into a quote and into each item of such a list, and none into the
items of a list without blank lines. So two lists that differ in one blank line break differently. Measured by the
builder of brief 51 and named in its outcome.

## Decisions

All settled. None is open.

- **Only the comment's own paragraphs keep their lines:** the direct children of the wrapper (`[&>p]` and `[&>p_br]`).
- **This follows the approved drawing** (`design/51-a-hand-back-keeps-its-lines/README.md`, "What looks as it does
  today: ... lists, code blocks and quotes"), so no new drawing is needed. The first comment of that drawing, wrapped
  by hand, is made of plain paragraphs and stays as approved.
- **A hard break inside a quote or a list shows once, as before brief 51,** because its `<br>` is no longer hidden
  there.
- **The four report lines and the deploy commands of a hand-back stay one per line:** they are plain lines or a code
  block.

## Files you OWN

- `web/src/MarkdownText.tsx` (`KEEP_LINES`), `web/src/MarkdownText.test.tsx`
- `web/e2e/fixtures.ts` (one comment gets a quote and a list with blank lines)

## Files you must NOT touch

- `web/src/DetailPanel.tsx`, `cli/src/guide.md`, the pictures in `design/`

## What to do

1. Change the two classes and the names in the test.
2. In a browser, open a ticket with: six plain lines, a quote over two lines, a list with blank lines whose items have
   two lines, the same list without blank lines, and a hard break in each.
3. Read the text as the page shows it (`innerText`) for each of them, before and after.

## Acceptance

- The outcome note has the shown lines of each part before and after: six lines stay six, the quote and both lists
  join their lines, and a hard break is one line break everywhere.
- The two pictures `proposed-1280.webp` and `proposed-390.webp` still hold for a comment of plain paragraphs.
- `npm run test:e2e` exits 0, and `npm run check` exits 0. Deploy step: the web part, the owner's.

## Outcome (2026-12-25)

Built in the commit that ends in "(brief 54)". `KEEP_LINES` in `web/src/MarkdownText.tsx` is now
`[&>p]:whitespace-pre-line [&>p_br]:hidden`, so only a comment's own paragraphs keep their lines.

The lines that Chromium shows (`innerText`), the same at 1280 and 390 px, light and dark:

| Part | Before | After |
|---|---|---|
| Six plain lines | 6 lines | 6 lines |
| A quote over two lines | "The first line of the quote", "and its second line." | "The first line of the quote and its second line." |
| A list with blank lines, two items of two lines | "the first item", "goes on here", "the second item", "goes on too" | "the first item goes on here", "the second item goes on too" |
| The same list without blank lines | 2 lines, one per item | the same |
| A code block of two lines | 2 lines | the same |
| A hard break in a paragraph, a quote and both lists | one line break | the same |

- **The tests.** With the old classes, and again without the class that hides the `<br>`, both
  `web/src/MarkdownText.test.tsx` and `web/src/TicketComment.test.tsx` fail. The second one names the two classes too, so it
  changed with them.
- **Against the drawing of brief 51:** `proposed-1280.webp` and `proposed-390.webp` hold. The six lines of a hand-back stand
  one per line as drawn; the captures differ in their made-up content.
- **In the browser's fixtures** the comment with the test notes has a quote and a list with blank lines, both wrapped by
  hand, so the captures of the open panel show them.
- `npm run test:e2e` exits 0 (142 passed; the 66 captures are skipped without `SHOTS_DIR`), and `npm run check` exits 0.
- **To go live:** brief-board's web part.
