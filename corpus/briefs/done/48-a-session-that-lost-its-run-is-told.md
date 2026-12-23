# Brief 48: a session that lost its run is told by its next command

**Depends on:** [46](46-a-session-without-a-name-gets-its-own.md). Build it after
[47](47-a-move-ends-only-the-run-it-means.md): both change `moves.ts`.

**Builder:** Sonnet: one more field in one answer, and a line that the CLI prints.

**Before you start:** run `brief-board guide`.

Filed 2026-12-23 by brief 38. TLC found the path, and four tests replay it and its variants on the real code.

## Context

A session loses its run when another one starts the ticket, when it is released, or when a sync ends it as stale. The
board knows. The session's next command mostly doesn't say so.

**The path** (`Runs.today-told.cfg`):

1. ana runs `brief-board start p-01`.
2. bo runs `brief-board start p-01`, and the run passes to bo.
3. ana runs `brief-board comment p-01 -m "Half done."`. The answer is "p-01: comment added".

| What ana runs | After | The answer today |
|---|---|---|
| `comment` | bo's start | "comment added" |
| `hold`, `drop` | bo's start | "the run holds port 5173", and the hold is on bo's run |
| `start` | a release | "resumed (already In Progress)" |
| `comment` | a sync that closed the ticket | "comment added" |

**The harm.** ana works on for hours on a brief that is bo's, or that is closed. Each of ana's comments also keeps bo's
run fresh, so a bo that has stopped looks alive.

## Decisions

All settled. None is open.

- **Every write says whose run it is when it isn't the caller's.** The CLI compares names, prints one line on stderr and
  still exits with 0. The write went through, as today.
- **The words,** after `brief-board: warning: `:
  - an open run by another: `p-01's run is bo's, heard 3m ago, not ana's. If you still work on it, agree with the owner
    who goes on.`
  - no open run after a `comment`: `p-01 is Done and has no open run.` It names the column the ticket is in.
  - `start` or `move` on a ticket In Progress with no open run: `p-01 had no open run: the last one, by ana, was released
    10m ago.`
  - `start` that takes a stale run of another: the sentence for a fresh one, with "a stale run" instead of "an open run".
- **`comment`'s answer gets `ticket`,** as `start`, `move` and `release` have it. `hold` and `drop` already answer with
  the run.
- **The linked CLI meets the old board until the deploy:** an answer without `ticket` prints nothing more.
- **`answer`, `tag` and `create` stay as they are.** Whoever runs them needn't hold the run.
- **Not chosen:** touching only the caller's own run. The glossary says that a write on the ticket keeps its run fresh,
  and the owner's answers count on it.

## Files you OWN

- `commentResponseSchema` in `shared/src/api.ts`, the comment route in `server/src/features/tickets/`, and their tests
- `cli/src/commands/moves.ts`, `cli/src/commands/holds.ts`, `cli/src/format.ts`, `cli/src/client.ts`,
  `cli/src/cli.test.ts`
- `server/src/db/runs.replay.test.ts` and `.claude/skills/verify-runs/`
- `corpus/`

## Files you must NOT touch

- `cli/src/guide.md`: the lines say what to do where it matters

## What to do

1. Tests first, in `cli.test.ts`: each row of the table, and a session that holds its run and reads nothing new.
2. The answer, then the one function that makes the line, then the commands.
3. In the replay, take the `.fails` off the four tests that are left.
4. Follow "When you change the code" in the skill: `SaysWhoHolds` is `TRUE` in every `today` config, and one config of the
   old code stays.

## Acceptance

- Each row of the table prints its line, and the exit code stays 0.
- `npm run check` exits 0, and `node vendor/house-style/bin/check-models.mjs run` gives the recorded results.

## Owner steps

- `node cli.ts brief-board server` from the vps-deploy checkout.

## Outcome (2026-12-23)

Built in the commit that ends in "(brief 48)". The lines are made in `cli/src/format.ts` (`othersRunLines`,
`commentedLines`, `releasedLines`, `takenOverLines`), and the commands print them on stderr and exit with 0.

- **"heard 3m ago" would have read "heard 0m ago"** every time, because a comment, a hold and a drop freshen the run
  before the board answers. So the comment route now reads the ticket for its answer just before it freshens the run, and
  the line after a comment is as written above. The answers to `hold` and `drop` are pinned by a test to the time after
  the write, so their line leaves the time out: `p-01's run is bo's, not ana's. If you still work on it, …`.
- **`start` and `move` read the release** from the ticket they fetch first, so that line works with the old board too.
  So do the ones after `hold` and `drop`.
- **Two tests changed on purpose:** `start` on a stale run of another warns now, and two holds in `cli.test.ts` are typed
  by the run's author.
- **The model:** `SaysWhoHolds` is `TRUE` in the `today` configs, and `today-told` holds. The old code stays as
  `old-told`. `today` and `today-no-names` check all five rules now, so `fixed` was the same config and is gone. The model
  covers `cli/src/format.ts` too, where the lines are.
- **Left as it is:** a `drop` of what the open run doesn't hold is refused without a word on whose run it is. The skill
  says so.

**Checks run:** `npm run check` exit 0, all 15 configs of the model gave their recorded results, and the new CLI's tests
ran against the old server: only the four that need 47's or 48's server fail there. **Owner steps:**
`node cli.ts brief-board server` from the vps-deploy checkout, one deploy for 47 and 48.
