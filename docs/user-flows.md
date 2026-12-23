# The main user flows

Five charts of what the owner and the agents see and do, in the words on the board and in the terminal. A box is where a
ticket or a session stands, an arrow is what happens. Each chart was drawn from a small checked model and read from the
code on 2026-12-23.

## The life of a ticket

```mermaid
---
title: "The life of a ticket"
---
stateDiagram-v2
  s0: Backlog, on the Blocked by page
  s1: To Do
  s2: Off the board, its brief is in superseded/
  s3: Done
  s4: In Progress
  s5: Blocked, under Needs you
  s6: Ready for deploy, under Needs you
  s7: Ready for test, under Needs you
  [*] --> s0
  [*] --> s1
  s0 --> s1: a sync finds the brief back in todo/
  s1 --> s0: a sync finds the brief in blocked/
  s1 --> s2: a sync finds the brief in superseded/
  s1 --> s3: a sync finds the brief in done/
  s1 --> s4: an agent starts it
  s2 --> s1: a sync finds the brief back in todo/
  s4 --> s3: nothing to try or deploy
  s4 --> s5: you agree to put it off
  s4 --> s6: it is built and needs a deploy
  s4 --> s7: the agent asks you to try it
  s5 --> s3: nothing is left to do
  s5 --> s4: you did your part, and an agent goes on
  s6 --> s3: you deployed it
  s6 --> s4: the deploy broke something
  s7 --> s3: you tried it and it works
  s7 --> s4: you tried it and it failed
  s7 --> s6: it works and needs a deploy
```

An agent makes every move with the CLI, the owner's too, and a sync makes its own: the page only reads. "You" is the
owner. What waits for them stands under Needs you, above the lanes.

Leaves out: todos, whose tickets stay in Backlog until they become a brief; what a sync does with a ticket In Progress or
Blocked, which is in [the sync's chart](#a-sync-of-one-repo); and the way off the board from any other column. A sync that
finds the brief in `superseded/` hides the ticket wherever it is, and brings it back to the same column.

## An agent's session on a brief

```mermaid
---
title: "An agent's session on a brief"
---
stateDiagram-v2
  s0: The agent reads brief-board guide
  s1: It reads the ticket and every comment
  s2: The board isn't reachable, the agent works without it
  s3: In Progress, the run is the agent's
  s4: The brief is in done/, the work is committed
  s5: Blocked, Ready for test, Ready for deploy or Done
  s6: In Progress, no run
  s7: In Progress, a stale run, under Needs you
  s8: In Progress, the run is another agent's
  s9: The other agent moved the ticket on
  s10: A sync has put the ticket in Done or Backlog
  [*] --> s0
  s0 --> s1: brief-board show
  s0 --> s2: a command exits with 3
  s1 --> s3: brief-board start
  s2 --> s4: the brief moves to done/, with a log entry
  s3 --> s5: the agent makes its end move
  s3 --> s6: whoever stopped it releases the run
  s3 --> s7: four hours without a word
  s3 --> s8: another agent starts the ticket
  s5 --> s4: the brief moves to done/, with a log entry
  s6 --> s3: brief-board start again
  s6 --> s5: the agent makes its end move
  s6 --> s10: a sync finds the brief in done/ or blocked/
  s7 --> s3: its next start or comment
  s7 --> s6: whoever stopped it releases the run
  s7 --> s8: another agent starts the ticket
  s7 --> s10: a sync finds the brief in done/ or blocked/
  s8 --> s3: brief-board start again
  s8 --> s9: the other agent makes its end move
```

Any session may start a ticket, and the run passes to it. `start` warns when it took the run from another. The session that
lost its run is told by its next command: a comment or a hold goes through and warns whose run it is, or that none is open.
Its end move is refused and says whose run it is, and so is a release. `--of <name>` ends another's run on purpose, for an
agent that was stopped.

Two sessions can do this in more than one order, so it has a model:
[verify-runs](../.claude/skills/verify-runs/SKILL.md). It found three faults, all fixed on 2026-12-23: a session that lost
its run wasn't told, its end move ended the other's run, and two sessions that passed no name looked like one.

Leaves out: comments and holds that change nothing here, an end move from a stale run (it goes through like any other), a
move the board refuses, and a board that goes away in the middle of a session. The agent then goes on without it, as at
the start.

## A sync of one repo

```mermaid
---
title: "A sync of one repo, for one brief"
---
stateDiagram-v2
  s0: A brief with no ticket
  s1: Backlog, with what it is blocked by
  s2: To Do
  s3: Done
  s4: Off the board
  s5: In Progress, its run heard in the last four hours
  s6: Done, in a sprint that is closed
  s7: Done, and the sync warns that its brief is in todo/
  s8: In Progress, its run stale or released
  s9: In Progress, and the sync warns that the run's end move decides
  s10: Done, and the sync warns that the sprint is closed
  [*] --> s0
  s0 --> s1: the brief is in blocked/
  s0 --> s2: the brief is in todo/
  s1 --> s2: the brief is back in todo/
  s1 --> s3: the brief is in done/
  s2 --> s1: the brief is in blocked/
  s2 --> s3: the brief is in done/
  s2 --> s4: the brief is in superseded/
  s2 --> s5: an agent starts it
  s3 --> s6: you start the next sprint
  s3 --> s7: the brief is in todo/
  s4 --> s2: the brief is back in todo/
  s5 --> s3: the agent's end move
  s5 --> s8: four hours without a word, or a release
  s5 --> s9: the brief is in done/ or blocked/
  s6 --> s10: the brief is in any folder but done/
  s8 --> s1: the brief is in blocked/
  s8 --> s3: the brief is in done/
  s9 --> s3: the agent's end move
  s9 --> s8: four hours without a word, or a release
```

A sync reads the folder each brief is in and corrects the ticket. It runs only when the owner asks. A title, a summary or
a path that changed is refreshed on the way.

Leaves out: Blocked, which a sync treats like To Do for a brief in `done/` or `blocked/`; Ready for test and Ready for
deploy, which it leaves in their column; todos; a ticket whose brief is gone, which it only warns about; and a mismatch
that the next sync finds solved.

## A question for the owner

```mermaid
---
title: "A question for the owner"
---
stateDiagram-v2
  s0: In Progress, no question
  s1: In Progress, a question open while the agent works on
  s2: Blocked, Ready for test or Ready for deploy, a question open
  s3: In Progress, the answer is on the ticket
  s4: Blocked, Ready for test or Ready for deploy, the answer is on the ticket
  s5: Done, a question open
  s6: Done, the answer is on the ticket
  s7: Done in a closed sprint, the question can't be answered any more
  [*] --> s0
  s0 --> s1: the agent asks with a comment
  s0 --> s2: the agent asks with its end move
  s1 --> s2: the agent makes its end move
  s1 --> s3: you answer, and an agent records it
  s1 --> s5: the agent moves it to Done
  s2 --> s1: an agent starts it again
  s2 --> s4: you answer, and an agent records it
  s2 --> s5: you say it is finished
  s4 --> s3: an agent starts it again
  s5 --> s6: you answer, and an agent records it
  s5 --> s7: you start the next sprint
```

Nothing waits for an answer. The agent works on, or makes its end move and leaves the question behind. An open question is
a count on the card and a row under Needs you, in any column. The answer is a comment on the ticket too, and the next
session reads it with `brief-board show`.

Leaves out: more than one question on a ticket (each has a number and is answered alone), and a ticket that is Done once
its question is answered.

## A sprint from start to close

```mermaid
---
title: "A sprint and a ticket in it"
---
stateDiagram-v2
  s0: Sprint 2 is on the board, the ticket isn't Done
  s1: Sprint 2 is on the board, the ticket is Done
  s2: Sprint 3 is on the board, the ticket came along with its run and its questions
  s3: Nothing changed, the refusal names the next number
  s4: On the Sprints page under Sprint 2, frozen
  s5: On the Older Done page
  s6: The write is refused, the sprint is closed
  [*] --> s0
  s0 --> s1: it is finished
  s0 --> s2: you ask for sprint 3
  s0 --> s3: you ask for a sprint with another number
  s1 --> s4: you ask for sprint 3
  s1 --> s5: it is Done for more than 14 days
  s1 --> s3: you ask for a sprint with another number
  s3 --> s2: you ask for sprint 3 [while it isn't Done]
  s4 --> s6: an agent moves it, comments or answers a question
  s5 --> s4: you ask for sprint 3
  s3 --> s4: you ask for sprint 3 [while it is Done]
  s6 --> s4: an agent changes its tags instead
```

One command closes a sprint and starts the next. An agent runs it, and only when the owner asks. Tickets that are Done stay
in the closed sprint. The rest comes along, in the column it was in.

Leaves out: tickets a sync hid, which come along unseen, and the ticket's own columns, which are in
[its chart](#the-life-of-a-ticket).
