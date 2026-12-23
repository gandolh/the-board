# Brief 46: a session without a name gets one of its own

**Depends on:** none. Build it before 47 and 48, which compare names.

**Builder:** Sonnet: one line in the CLI, its test and four places that name the default.

**Before you start:** run `brief-board guide`.

Filed 2026-12-23 by brief 38. TLC found the path, and a test replays it on the real code.

## Context

A write on a ticket carries an author: `--author`, else `BRIEF_BOARD_AUTHOR`, else `agent` (`author` in
`cli/src/runtime.ts`). Two sessions that pass no name are both `agent`, and the board takes them for one.

**The path** (`Runs.today-takeover.cfg`):

1. A session runs `brief-board start p-01`.
2. While it works, a second session runs `brief-board start p-01`. The answer is "p-01: resumed (already In Progress)".

**The harm.** `start` warns when it takes a run that another session was heard on. Here it doesn't, so two sessions
build the same brief and nobody knows.

## Decisions

All settled. None is open.

- **The default is `agent-` and the first four characters of `CLAUDE_CODE_SESSION_ID`.** Claude Code sets that variable
  for the commands it runs. Without it the default stays `agent`.
- **A session that comes back under another id is warned about its own run.** That costs one line and loses nothing.
- **A name that was given wins,** as today: `--author`, then `BRIEF_BOARD_AUTHOR`.
- **Agents that one session starts share its id,** so they still need a name each. The guide asks for that already, in
  section 7.
- **Not chosen:** `start` refusing without `--author`. The owner decided against it in brief 08.
- **Not chosen:** a warning on every `start` that finds a run by `agent`. A session that picks up its own ticket would
  read it each time.

## Files you OWN

- `cli/src/runtime.ts`, the line on `--author` in `cli/src/main.ts`, `cli/src/cli.test.ts`
- `server/src/db/runs.replay.test.ts` and `.claude/skills/verify-runs/`
- `corpus/wiki/architecture.md`, the sentence on the author

## Files you must NOT touch

- `server/src/` outside the replay: `DEFAULT_AUTHOR` stays for a request that names nobody

## What to do

1. Test the default with the variable set, empty and absent, and with each of the two names in front of it.
2. Change `author`. The line in the usage text reads: `(default: $BRIEF_BOARD_AUTHOR, else "agent" and a piece of the
   session's id)`.
3. In the replay, take the `.fails` off "the second to start the ticket is told that the first is at work".
4. Follow "When you change the code" in the skill: `OwnDefaultName` is `TRUE` in every `today` config, and one config of
   the old code stays.

## Acceptance

- Two sessions with different ids and no name: the second `start` prints the warning, with the first one's name.
- `npm run check` exits 0, and `node vendor/house-style/bin/check-models.mjs run` gives the recorded results.
- Nothing to deploy: the CLI runs from the checkout.

## Outcome (2026-12-23)

Built in the commit that ends in "(brief 46)". `author` in `cli/src/runtime.ts` falls back to `agent-` and four characters
of `CLAUDE_CODE_SESSION_ID`, and to `agent` without it.

- **The model:** `OwnDefaultName` is `TRUE` in the five `today` configs, and `today-takeover` holds now. The old code
  stays as `old-takeover`, which breaks `TakeoverIsTold`. The other configs give what they gave.
- **The replay** also asks for the first session's name in the warning.
- **What stays:** agents that one session starts still share a name when they pass none. The skill says so.
- **Also here,** asked for with this brief: the tests in `cli/src/cli.test.ts` that compare times have a minute's margin,
  because a wall clock may step back by some seconds between two commands. `earlier` does it for all of them.

**Checks run:** `npm run check` exit 0, and all 14 configs of the model gave their recorded results. **Owner steps:**
none; the CLI runs from the checkout.
