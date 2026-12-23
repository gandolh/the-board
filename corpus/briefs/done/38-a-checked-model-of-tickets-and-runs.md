# Brief 38: a checked model of tickets and runs, and charts of the main flows

**Depends on:** my-personal-skills task 79 (house-style 1.11.0 and plugin 0.98.0).

**Builder:** Opus: it reads code where the order of steps matters, writes a model of it and judges what a broken rule
costs.

**Before you start:** run `brief-board guide`.

Filed 2026-12-22 by my-personal-skills after reading this repo's code (its wiki page `state-machines-2026-12-22.md`).
Nothing was run here.

## Context

A ticket in progress has a run: who works on it, and when they were last heard. Agents start, move and release tickets
from the command line, a sync brings the board in line with each repo's briefs, and the owner does the same on the
page. Each request is one SQLite transaction, so nothing breaks inside one. What can go wrong is the order of whole
requests.

The tests run this code in one order. A model runs it in every order: `create-formal-verification-skill` describes the
steps in TLA+, a small language for this, and its checker, TLC, tries each order and prints the shortest path that
breaks a rule. `statechart` draws a user flow as a checked Mermaid chart. Both come with the personal-skills plugin.
The rules for using them are one page, the house-style skill's `references/state-machines.md`. Read it first.

## Decisions

All settled. None is open.

- **The charts go in the docs, not on the page.** The research of 2026-11-20 (`corpus/wiki/research-flow-view.md`)
  turned down a flow view in the app, and that stands.
- **One skill per subsystem:** `verify-runs`, in `.claude/skills/`.
- **"Suspected" means read, not run.** It is a bug once TLC finds the path and a test replays it on the real code. One
  that doesn't happen is written down too, with the reason.
- **A rule that holds is a result.** The model stays, with a second config that breaks the rule, so that a later
  change to the code is checked against it.
- **No product code changes.** Each bug gets its own brief with the path, the harm and a fix the model has already
  passed. Its replay is a test that is expected to fail, so `npm run check` stays green until the fix is in.
- **TLC stays out of `npm run check`,** because it needs Java. `check-models.mjs` goes in: it fails when code changes
  under a model.

## `verify-runs`: tickets and runs

**What can happen at the same time.** Two sessions on one ticket. A sync while a session works. The owner moving a
ticket on the page. A session that comes back after its run went stale.

**The rules it must keep**

1. A ticket has at most one open run, and only while it is in progress.
2. A run is ended by the session that holds it, by the owner, or by a sync that says so.
3. A session that lost its run is told so by its next command.
4. A sync never takes a ticket from a session that was heard in time.

**Read first**

- `server/src/db/store.ts`: `start`, `move`, `release`, `passRun`, `endRun`, `openNewRun`
- `server/src/features/sync/service.ts`: `runSync`, what it does with an open and with a stale run
- `cli/src/`: where the author comes from (`--author`, `BRIEF_BOARD_AUTHOR`, the default)

**Suspected**

1. `move` never looks at who holds the run. After `start` passes a run from A to B, A can still move the ticket, and
   that ends B's run.
2. The author is `agent` unless someone sets it, so two sessions can look like one. `start` then says it resumed, and
   nobody is told that two are at work.

Inside one request everything reads well: one transaction each, and the sync is one as a whole.

**Where a replay gets in.** `server/src/db/store.test.ts` runs the real store on a database in memory. A path here is
a list of calls, so its replay is short.

## The user flows

`docs/user-flows.md`, one chart for each, 20 arrows or fewer, in the words on the screen. Under each chart: what it
leaves out, and the commit it was read from.

| Flow | Chart these too |
|---|---|
| The life of a ticket | Blocked, back to the backlog, hidden |
| An agent's session on a brief, from `guide` to done | A run that passes to another session, a stale run |
| A sync of one repo | A brief that moved, a closed sprint |
| A question for the owner and its answer | What waits meanwhile |
| A sprint from start to close | What is left over |

## Files you OWN

- `.claude/skills/verify-runs/`
- The replay: `server/src/db/runs.replay.test.ts`
- `docs/user-flows.md`, and its row in `docs/README.md`
- `vendor/house-style/` (the sync writes it) and `check:conventions` in `package.json`
- `corpus/`

## Files you must NOT touch

- Product code, and the tests that are there already
- `cli/src/guide.md`: every agent reads it, so a change there is a finding

## What to do

1. `npm run house-style:sync -- house-style-v1.11.0`, then `npm run check:conventions`. A new finding sits on a line
   with an apostrophe in its text and was always there: fix it in a commit of its own, the one change to product code
   this brief allows. If the tag doesn't exist, stop and tell the owner.
2. Read the files above, then write the skill by `create-formal-verification-skill`. Each step of the model has the
   name of its function. `<Model>.today.cfg` is the code as it is.
3. Write `model.json`: the files the model covers, and for each config `holds` or the rule it breaks. For a rule that
   holds today, add a config that breaks it. `node vendor/house-style/bin/check-models.mjs run` tells whether TLC
   agrees.
4. Replay each path on the real code, in the file named above.
5. For each bug: put the fix in the model, run it again, and file a brief in `corpus/briefs/todo/`.
6. `node vendor/house-style/bin/check-models.mjs sync <skill>`, then add
   `&& node vendor/house-style/bin/check-models.mjs` to the end of `check:conventions`.
7. Draw the flows by the `statechart` skill's `SKILL.md`.
8. In the wiki: a line in `status.md`, and in the page that describes this code what the model says about it.

## Acceptance

- `npm run check` passes.
- `node vendor/house-style/bin/check-models.mjs run` gives the recorded result for every config, and at least one
  config breaks a rule.
- Every suspicion above has an answer: a replay and a brief, or the reason it can't happen.
- With one line changed in a covered file, `check-models.mjs` fails. Undo the line.
- `git diff` shows no change to product code outside step 1.
- Every chart in `docs/user-flows.md` shows on GitHub.

## Owner steps

- Before: merge my-personal-skills' branch, push the tag `house-style-v1.11.0`, update the plugin to 0.98.0.
- Before: Java 11 or later on the machine that builds this (`java -version`). TLC downloads itself.
- After: read what broke, if anything did, and say which fix goes first.

## Outcome (2026-12-23)

Built in the commit that ends in "(brief 38)". No product code changed.

| Suspicion | Answer |
|---|---|
| 1. `move` never looks at who holds the run | True. After `start` passes a run from ana to bo, ana's `move` ends bo's run, and so does ana's `release`. [Brief 47](../todo/47-a-move-ends-only-the-run-it-means.md) |
| 2. Two sessions without a name look like one | True. The second `start` says "resumed". [Brief 46](../todo/46-a-session-without-a-name-gets-its-own.md) |

The rules, for the code as it is:

| Rule | Result |
|---|---|
| 1. One open run, only while In Progress | Holds. `no-end` breaks it |
| 2. A run is ended by its holder, the owner or a sync | Broken, brief 47 |
| 3. A session that lost its run is told by its next command | Broken, and nobody had suspected it: [brief 48](../todo/48-a-session-that-lost-its-run-is-told.md) |
| 4. A sync never takes a ticket from a session heard in time | Holds, also with a folder it read before the brief moved. `no-wait` breaks it |

A fifth rule was added for the second suspicion, since none of the four speaks of it: a session that takes a run from one
that was heard in time is told so. It holds while each session passes a name.

All three fixes together pass the model (`fixed`). 47 and 48 compare names, so 46 goes first. 47 revisits a recorded
decision, "a run is a record, never a lock".

- **house-style 1.11.2,** not 1.11.0: it was the newest tag. `check:conventions` had no new finding.
- **The owner has no moves on the page,** as the context says: the page only reads. The model gives the owner's moves a
  step of their own.
- **The replay goes through the real CLI** against the real server instead of the store alone, because the third rule is
  about what a command prints.
- **The charts** were rendered with Mermaid in a browser and looked at. GitHub itself shows them after the push.

**Checks run:** `npm run check` exit 0. `check-models.mjs` gave the recorded result for all 13 configs, fails with one
line changed in `runSync`'s file and passes with the line undone. Each `it.fails` was run once without the mark and failed
on the line that states its rule. **Owner steps:** say which of 46 to 48 are built; there is nothing to deploy.
