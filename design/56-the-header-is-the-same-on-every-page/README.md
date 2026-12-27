# Brief 56: the header is the same on every page

The drawing for brief 56, approved by the owner on 2026-12-27: order B, the pages right after the name. This folder is
the record of what was approved. Nobody edits it later.

Each picture stacks the header of the six signed-in pages one under the other (Board, Older Done, Sprints, Blocked by,
Rooms, Account), so that an item that moves from page to page shows as a step. They are captures of the built page at
twice the size, on a made-up board, with the clock held still. The proposed ones come from a sketch, not from finished
code.

| File | What it shows |
| --- | --- |
| `today-1440.webp` | The header at 1440 px as it was: the first tab starts in three different places, the clock and the tag filter jump, and Account has no header |
| `proposed-1440.webp` | The same as approved: every item at the same place on all six pages, the tag filter only where a page filters |
| `proposed-1440-dark.webp` | The approved header in the dark theme |
| `today-1000.webp` | At 1000 px as it was: the tabs hold, the sprint and the filter move, and the count shows on Board only |
| `proposed-1000.webp` | At 1000 px as approved: two rows on every page |
| `today-390.webp` | On a phone as it was: three different heights, and the Rooms icon jumps |
| `proposed-390.webp` | On a phone as approved: three lines on every page |
| `rejected-a-1440.webp` | Order A, which the owner didn't pick: today's order, held still |
| `sketch.patch` | The sketch the proposed pictures were taken from, as a patch on commit d23596d |

## What the owner decided

- Order B: the name, the tabs, free space, the tag filter, the sprint, the count, the clock, the account.
- Order A was shown beside it and not picked. There the sprint and the count stand before the tabs, so a longer number
  or a late answer can still move them.
- The costs were shown and accepted: Account loses its "Back to the board" link, one row needs a window of 1340 px
  where today it needs 1240, and the blocked count shows on Blocked by, which lists other tickets.

## What looks as it does today

Every word, colour and size, and the phone's bottom bar.

## How the sketch differs from the brief

In the sketch each page mounts its own header and the header asks for the whole board, so the sprint and the count blink
out when the page changes. The brief mounts one header above the pages and gives it a small route of its own. The
pictures at 1440, 1000 and 390 px look the same either way.
