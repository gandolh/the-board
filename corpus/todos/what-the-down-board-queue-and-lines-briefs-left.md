---
title: What the down-board, queue and lines briefs left
created: 2026-12-24
status: promoted
---

Promoted on 2026-12-24 to [brief 52](../briefs/done/52-only-the-boards-own-reply-counts-as-the-board.md), [brief
53](../briefs/todo/53-a-test-holds-that-the-panel-keeps-a-comments-lines.md), [brief
54](../briefs/todo/54-quotes-and-lists-in-a-comment-look-as-they-did.md) and [brief
55](../briefs/done/55-housekeeping-two-full-wiki-pages-get-room.md).

Left by briefs 49 (a board that is down exits 3), 50 (an answered question leaves the queue) and 51 (a hand-back keeps
its lines). None of it blocks them.

1. **Another service's 200 with a JSON object still passes as the board.** `{"status":"ok"}` from something else on
   the board's address is taken for the answer, and the command then fails with exit 1 on a missing field
   (`cli/src/client.ts`, `jsonObject`). Closing it needs a check of each reply's shape against the contract.
2. **A quote wrapped by hand, and a list with blank lines between its items, keep their line breaks too** in a
   comment: both hold paragraphs, and `keepLines` acts on every paragraph (`web/src/MarkdownText.tsx`).
3. **No test fails if the panel stops passing `keepLines`** (`web/src/DetailPanel.tsx`). The unit test holds the
   component, not its use in a comment.
4. **`corpus/wiki/architecture.md` and `corpus/wiki/status.md` are at the lint's limit of 200 lines.** The next line
   added to either needs a split first.
5. **Brief 51's pictures are not in the repo:** its outcome note says in words how the comments compare with the
   drawing.
6. **For a builder:** in a copy without `.git`, `npm run check` fails at `check:conventions` (its cache needs git).
   `bash corpus/lint.sh` fails on the older links of `corpus/log.md` once a brief has moved to `done/`: read its
   result before the commit.
