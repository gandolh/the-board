---
title: A figure on its way out turns back to its old room
created: 2026-12-29
status: open
tags: [rooms]
---

# A figure on its way out turns back to its old room

Left by brief 57 (a figure walks straight to its next room). Read in the code, held by no test.

- **New work in the room a figure just left takes that figure back,** when it is still walking to the lounge's door.
  The stage doesn't keep which room a leaving figure came from, so `take` in `web/src/rooms/stage.ts` can't tell
  "another room" from "the old room" for it. Brief 57 decided that new work in the old room brings a new figure, and
  that holds only while the old figure still stands in the room. A figure on its way home to its desk already
  behaved this way before the brief.
- **A reopened run can lose its own figure to an earlier start.** One figure walks out, its own run opens again in
  the same answer, and another start of the same character stands earlier in the list: the earlier start takes the
  figure, and a new one comes for the reopened run. It follows the brief's rule that the order of the lists decides.

Both show a walk that is a little odd and nothing false: every figure still ends where its work is. Keeping the room
a figure left on the actor would settle the first; whether it is worth a brief is open.
