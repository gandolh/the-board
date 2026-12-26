---
name: verify-runs
description: Model-checks tickets and runs, so that no session loses a ticket to another session or to a sync without being told. Use before and after a change to start, move, release, comment or hold in server/src/db/store.ts, to the tickets' routes, to runSync, to the move table or to the CLI commands that call them, and when check-models.mjs says verify-runs failed.
---

# Verify tickets and runs

A ticket In Progress has a run: which session works on it and when it was last heard. Sessions start, move and release
tickets from the command line, a sync brings the board in line with the briefs, and each request is one SQLite
transaction. `Runs.tla` describes those requests for one ticket, and TLC tries them in every order.

| Rule | In words | The harm when it breaks |
|---|---|---|
| `OneRunInProgress` | A ticket has at most one open run, and only while it is In Progress | The board shows work on a ticket that is Done |
| `EndedByItsHolder` | A run is ended by the session that holds it, by the owner, or by a sync that says so | The session at work can't hand over: its deploy steps have no ticket to go on |
| `LostRunIsTold` | A session that lost its run is told so by its next command | Two sessions build the same brief |
| `SyncLeavesALiveRun` | A sync never takes a ticket from a session that was heard in time | The same as the second rule, by a sync |
| `TakeoverIsTold` | A session that takes a run from one that was heard in time is told so | Two sessions build the same brief |

"Holds" means started last. "Heard in time" means that the session wrote on the ticket in the last four hours
(`BRIEF_BOARD_STALE_HOURS`).

## What it found

All five rules hold, with a name passed by each session (`today`) and by none (`today-no-names`). No finding is open.

## Fixed

Three rules were broken until 2026-12-23. The old code stays as a config that breaks the rule, so the model still sees the
fault. Each path is a test in `server/src/db/runs.replay.test.ts`, which walks it on the real code.

| Config | What happened | Brief |
|---|---|---|
| `old-takeover` | Two sessions passed no name, so both were `agent`. The second `start` answered "resumed", and neither knew of the other | [46](../../../corpus/briefs/done/46-a-session-without-a-name-gets-its-own.md) |
| `old-ends` | ana started the ticket, then bo did, and the run passed to bo. ana moved the ticket, and bo's run ended. `release` did the same. Now both are refused until `--of` names bo | [47](../../../corpus/briefs/done/47-a-move-ends-only-the-run-it-means.md) |
| `old-told` | ana started the ticket, then bo did. ana commented, and the answer was "comment added" | [48](../../../corpus/briefs/done/48-a-session-that-lost-its-run-is-told.md) |

The third rule broke in more ways than its shortest path. `hold` and `drop` didn't say whose run they write on. `start`
said "resumed" after a release. `comment` said "comment added" on a ticket that a sync had closed. The replay has these
too, all but `drop`, which is in `cli/src/cli.test.ts`.

What the runs of the fixes said:

- Each fix alone keeps every rule that held before it (`fix-names`, `fix-ends`, `fix-told`). `fix-ends` and `fix-told`
  hold the second and the third rule only while each session passes a name.
- Two sessions with one name are one session to the board, and then the second and the third fix don't help (`half-ends`,
  `half-told`).

`no-wait` takes out the check for a fresh run in `runSync`, and `no-end` takes `endRun` out of `move`. Each breaks its
rule, so the model can see both.

## Run it

```sh
node vendor/house-style/bin/check-models.mjs run verify-runs
npx vitest run server/src/db/runs.replay.test.ts
```

The first needs Java 11 or later and takes half a minute. It downloads TLC once. The second needs nothing.

## When you change the code

1. Change `Runs.tla` the same way. Each action's comment names its command and its function. One action is one request.
2. Run both commands. Read a broken rule's path with `/statechart`, then find each of its steps in the code. If a step
   can't happen there, the model is wrong. If every step can, it is a bug: add its replay.
3. A new finding gets a `today` config that breaks its rule, a replay marked `it.fails`, and a brief. The fix is a
   constant, `FALSE` in the code as it is. When the brief is built, set the constant to `TRUE` in every `today` config, and
   the finding `holds` in `model.json`. Keep one config of the old code that still breaks the rule, under a name without
   `today`. Take the `.fails` off, and add the finding to "Fixed".
4. `node vendor/house-style/bin/check-models.mjs sync verify-runs` records the files' contents, once every run gives its
   recorded result. Run it only after steps 1 and 2.

## What it covers, and what it doesn't

- One ticket. Three sessions in the configs that hold, two in those that break a rule, and any number of commands.
- A session without a name of its own. The default has the first four characters of the session's id, so the agents that
  one session starts still share a name when they pass none, and to the board they are one session (`old-takeover`).
- A session writes on a ticket only after it started it once. The code lets any session write on any ticket. With a wrong
  number typed, a move or a release is refused while another's run is open there, and a comment goes through.
- That a ticket has at most one open run is the database's rule too (the unique index `runs_one_open`). The model
  counts them and doesn't know the index.
- The owner's own moves come through a session as well, since the page only reads. The model gives them a step of their
  own on Blocked, Ready for test and Ready for deploy, where no run is open. `release --of` by whoever stopped an
  agent is the owner's step too, and so is the end move that a session makes for its agent with `--of`.
- A command that is refused for its own wording may not say whose run it is: a `drop` of what the open run doesn't hold, or
  a move without the message it needs. The next one says it.
- "Told" means printed by the command. The comment that `start` leaves on the ticket ("The run passes from ana to bo")
  tells only a session that reads the ticket again.
- A command that got no answer (exit 3) is left out. Its write may have landed, and the session hasn't been told.
- Between two reads of the corpus a brief can move, so the model lets a sync post an old folder. No rule breaks by it.
  A ticket can stand in the wrong column until the next sync.
- Left out: visits. `visit` and `leave` write a table of their own and touch no run and no status, so no step here changes
  with them. The route's tests hold that.
- Left out: closed sprints, whose tickets are Done and frozen; todos, which no session starts; and `superseded/`. A sync
  hides such a ticket even while its run is fresh. The run and its commands go on, so no rule here speaks of it.
