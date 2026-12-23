# Brief 47: a move ends only the run it means

**Depends on:** [46](46-a-session-without-a-name-gets-its-own.md): without it two sessions can have one name, and this
brief compares names.

**Builder:** Opus: the contract, the store and the CLI change together, and a recorded decision is revisited.

**Before you start:** run `brief-board guide`.

Filed 2026-12-23 by brief 38. TLC found the path, and two tests replay it on the real code.

## Context

`Store.move` and `Store.release` in `server/src/db/store.ts` end the open run of a ticket. They don't look at whose run
it is.

**The path** (`Runs.today-ends.cfg`):

1. ana runs `brief-board start p-01`.
2. bo runs `brief-board start p-01`. The run passes to bo, and bo is warned that ana was heard.
3. ana, who doesn't know, finishes and runs `brief-board move p-01 done`. The answer is "In Progress → Done". bo's run
   ends. With `brief-board release p-01` it ends too.

**The harm.** Nothing moves out of Done. When bo finishes, `move p-01 ready_for_deploy` and `start p-01` are both
refused, so bo's deploy steps have no ticket to go on. After a release the ticket has no run, and a sync takes it from
bo at once when the brief is in `blocked/` or `done/`. Both were tried on the real code on 2026-12-23.

## Decisions

All settled. None is open.

- **A move or a release that would end another's run is refused,** fresh or stale, until it names that run's author with
  `--of <name>`. The command that names the wrong author is refused too.
- **`start` stays as it is:** it always goes through and takes the run over. So nobody ever waits for a run, and `--of`
  ends any run at once.
- **This revisits "a run is a record, never a lock"** in `corpus/wiki/decisions.md` (2026-11-06). The reason for it was
  that no agent waits on the board, and that stays. What changes is that ending another's run takes one more word. Add
  a "Revisited" paragraph with the date, and a line to Run in the glossary.
- **Whoever stops an agent says so:** `brief-board release <ticket> --of <agent> -m "…"`. A controller that makes the end
  move for a builder writes `move <ticket> done --of <builder>`.
- **Not chosen:** a warning after the fact. The run would be over by then, and Done can't be undone.
- **Not chosen:** a refusal only while the run is fresh. A stale run may be a session in a long build, and one rule is
  easier to remember than two.

## The contract

- `moveRequestSchema` and `releaseRequestSchema` in `shared/src/api.ts` get `of`, optional, with the shape of `author`.
- The check runs in the store's transaction: an open run whose author is neither `of` nor, without `of`, the caller.
- The refusal is a 409 with the code `run_of_another`. The CLI prints its message and exits with 2:
  `p-01's run is bo's, heard 3m ago. To take it over: brief-board start p-01. To end it for bo: add --of bo.`
- A ticket with no open run moves as today, and so does every move that doesn't start In Progress.
- The CLI runs from the checkout, and the board gets this with its next deploy. Until then the old board ignores `of` and
  behaves as today.

## Files you OWN

- `shared/src/api.ts`, `server/src/db/store.ts`, `server/src/features/tickets/`, `server/src/lib/api-error.ts`, and
  their tests
- `cli/src/commands/moves.ts`, `cli/src/commands/runs.ts`, `cli/src/main.ts`, `cli/src/cli.test.ts`
- `cli/src/guide.md`: sections 5 and 7
- `server/src/db/runs.replay.test.ts` and `.claude/skills/verify-runs/`
- `corpus/`

## What to do

1. Tests first, at the route: another's run with no `of`, with the right one and with a wrong one, for `moves` and for
   `release`; a stale run; no open run.
2. The contract, the store, the routes, then the CLI with its usage text.
3. A test that ends another's run on purpose today (`release … --author controller` in `cli.test.ts`) names it with
   `--of`.
4. The guide: section 7's release gets `--of <agent>`. Section 5 says in one sentence what to do when the end move is
   refused because the run is another's: read the ticket, then agree with the owner who goes on.
5. In the replay, take the `.fails` off the two tests on ana's move and ana's release.
6. Follow "When you change the code" in the skill: `EndsOwnRunOnly` is `TRUE` in every `today` config, and one config of
   the old code stays.

## Acceptance

- The path above ends with bo's run open and a message that names bo.
- `npm run check` exits 0, and `node vendor/house-style/bin/check-models.mjs run` gives the recorded results.

## Owner steps

- `node cli.ts brief-board server` from the vps-deploy checkout.

## Outcome (2026-12-23)

Built in the commit that ends in "(brief 47)". `Store.runToEnd` is the one place that decides: `move` and `release` ask it
for the open run, and it throws `RunOfAnotherError` when neither the caller nor `of` is the run's author. The transaction
changes nothing then.

- **The mapping to a 409** is in `server/src/plugins/errors.ts`, next to the closed sprint's, not in `lib/api-error.ts`.
  Both errors come out of a transaction in the store. A result value would have given `start` a refusal it can't get.
- **"heard 3m ago" comes from the server,** with `formatDuration`, so a run heard an hour and three minutes ago reads
  "1h 3m".
- **The guide** is as long as before, at its limit of 130 lines. Section 7 also says how a controller makes an agent's end
  move, and four sentences in sections 5 and 7 are shorter for it.
- **Tests that ended another's run without meaning to** (in `runs/`, `questions/` and `tickets/`) now move as the run's
  author. Those that mean it name it.
- **The model:** `EndsOwnRunOnly` is `TRUE` in the `today` configs, and `today-ends` holds now. The old code stays as
  `old-ends`. A new step, `OwnerEnds`, is the end move that a controller makes for its agent.

**Checks run:** `npm run check` exit 0, all 15 configs of the model gave their recorded results, and the new CLI's tests
ran against the old server: only the ones on the refusal fail there. **Owner steps:** `node cli.ts brief-board server`
from the vps-deploy checkout.
