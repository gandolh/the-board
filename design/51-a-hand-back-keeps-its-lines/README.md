# Brief 51: a hand-back keeps its lines on the ticket

The drawing for brief 51, approved by the owner on 2026-12-23: "every comment keeps its lines, as drawn". This folder
is the record of what was approved. Nobody edits it later.

The pictures are captures of the built page with the change applied, at twice the size, light, on made-up tickets.

| File | What it shows |
| --- | --- |
| `today-1280.webp` | The ticket panel at 1280 x 800 as it was: each comment is one paragraph, and the six lines under Deploy steps run together |
| `proposed-1280.webp` | The same panel as approved: each comment keeps its line breaks, and each deploy command stands on a line of its own |
| `today-390.webp` | The panel at 390 x 844 as it was |
| `proposed-390.webp` | The panel at 390 x 844 as approved |

## What the owner decided

- Every comment keeps its lines, not only the message of a move.
- The cost was shown and accepted: a comment whose author broke its lines by hand shows those breaks too. The first
  comment in `proposed-1280.webp` is such a one.

## What looks as it does today

The summary, the questions and their answers, lists, code blocks and quotes. No colour, size or spacing changes, so
there is no dark picture.

## How it was made

Two classes on the wrapper of a comment's Markdown: `[&_p]:whitespace-pre-line [&_p_br]:hidden`.
