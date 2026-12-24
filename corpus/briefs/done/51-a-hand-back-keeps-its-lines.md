# Brief 51: A hand-back keeps its lines on the ticket

**Drawing:** design/51-a-hand-back-keeps-its-lines/, approved 2026-12-23. Where a number here and the drawing differ, the
drawing wins.

**Depends on:** none. Task 42 also edits `web/src/DetailPanel.tsx` and `web/e2e/fixtures.ts`, so the two are not built
at the same time.

**Builder:** Sonnet: one class list and one prop.

**Before you start:** run `brief-board guide`.

Filed 2026-12-23 by the third improvements sweep over the estate's repos. The code was read again before filing. Line
numbers are from that day.

## Context

An agent ends its work with a message on the ticket, and the ticket's panel shows that message as one run-on
paragraph.

The guide (`cli/src/guide.md`, section 5) asks for four lines: commits, checks run, checks skipped, owner steps.
`web/src/MarkdownText.tsx` renders the message as Markdown, where a single line break counts as a space. So the panel
reads "Commits: abc1234 Checks run: npm run check Checks skipped: ...", and two deploy commands on two lines become
one line that can't be copied and run. `brief-board show` prints the same message with its lines.

## Decisions

All settled. None is open.

- **Comments keep their line breaks. Summaries, questions and answers stay as they are**, because a summary may be
  pasted from a brief whose lines are wrapped by hand.
- **Every comment, not only the message of a move** (owner, 2026-12-23, on the drawing). A comment whose author broke its
  lines by hand shows those breaks too. The drawing's first comment shows that, and the owner accepted it.
- **CSS, no new package.** On the wrapper: `[&_p]:whitespace-pre-line [&_p_br]:hidden`. The second part is needed
  because Markdown's own hard break brings a `<br>` and a line break, which would show as an empty line.
- **Lists, code blocks and quotes keep today's look.**

## Files you OWN

- `web/src/MarkdownText.tsx`, `web/src/DetailPanel.tsx` (the comment's body only)
- `web/src/MarkdownText.test.tsx` (new), `web/e2e/fixtures.ts`

## Files you must NOT touch

- `cli/src/guide.md`, the server

## What to do

1. Give `MarkdownText` a `keepLines` prop that adds the two classes, and set it on the comment's body.
2. Test that the classes are there with the prop and absent without it. Put a comment with the four lines and two
   commands in the browser fixtures.
3. Look at the panel at 1280 px and at 390 px, light and dark.

## Acceptance

- A six-line message shows as six lines. A hard break shows as one line break, not two.
- A summary with single line breaks looks as it does today.
- The builder's screenshots of the ticket panel at 1280 and 390 px lie beside the drawing's `proposed` pictures in the
  outcome note, and any difference is named there.
- `npm run check` and `npm run test:e2e` exit 0. Deploy step: brief-board's web part, the owner's.

## Outcome (2026-12-24)

Built in the commit that ends in "(brief 51)". `MarkdownText` takes `keepLines`, which adds the two classes of the
drawing, and only the comment's body passes it.

- **Measured in Chromium** at 1280 and 390 px, light and dark: a six-line message is six lines, three lines with two
  hard breaks are three, a summary wrapped by hand over three lines is one.
- **Against the drawing's `proposed` pictures:** no difference in how a comment breaks, the hand-wrapped first comment
  included. The captures differ in dates and made-up content, and there are dark ones too. They are not in git.
- **Also so, from the same two classes:** a quote or a list with blank lines between its items holds paragraphs, so
  hand-made line breaks inside one show as well. A tight list and a code block look as before.
- **Not covered by a committed test:** that the panel passes `keepLines`. The unit test holds the classes.
- **To go live:** brief-board's web part.
