# Brief 52: Only the board's own reply counts as the board

**Depends on:** none. Brief 42 also edits `cli/src/client.ts` and its test, so the two are not built at the same time.

**Builder:** Sonnet: one check in one method, a field name at each call, and tests.

**Before you start:** run `brief-board guide`.

Filed 2026-12-24 from this repo's open todos, which the owner had read and asked to be built: stored data stays as it
is, and nothing a person sees changes without an approved drawing. The code was read again before filing. Line numbers
are from that day.

## Context

When something other than the board answers at the board's address with a JSON object, the command takes it for the
board. It then fails on a field that isn't there and exits 1, which tells an agent that it used the command wrongly.
An agent that reads exit 3 instead tells the owner once and goes on with its work.

`call` in `cli/src/client.ts:78-101` returns any 2xx reply that `jsonObject` (lines 57-65) could read as an object. So
`{"status":"ok"}`, which many services answer, passes as a list of lanes. Brief 49 closed the other forms of this (a
proxy's page, a reply cut off, a 200 that is no object) and left this one open in its outcome. Read in the code, not
run.

## Decisions

All settled. None is open.

- **Each call names one field that its reply always has, and a 2xx without that field is `Unreachable`:** the same one
  line and the same exit 3 as for a board that is down. No word changes.
- **The field's name is typed as a key of the reply's own type,** so the compiler refuses one that the contract
  doesn't have.
- **Not the whole contract.** The schemas in `shared/src/api.ts` could check every field, but the command must stay
  useful against an older board, which lacks the newest ones. A test holds that already ("reads nothing more from a
  board whose answer to a comment has no ticket", `cli/src/cli.test.ts:416`).
- **The fields,** each one that an older board has too:

  | Call | Field |
  |---|---|
  | `board` | `lanes` |
  | `ticket`, `upsert`, `tags`, `move`, `start` | `ticket` |
  | `comment` | `comment` |
  | `release`, `hold`, `drop` | `run` |
  | `runs`, `needs`, `questions` | the field with the same name |
  | `answer` | `question` |
  | `sync` | `created` |
  | `sprints` | `active` |
  | `sprint` | `tickets` |
  | `startSprint` | `sprint` |

- **A reply that isn't 2xx is read as today:** with the board's error `code` it is a refusal, and without one it is
  unreachable.

## Files you OWN

- `cli/src/client.ts`, `cli/src/client.test.ts`, `cli/src/cli.test.ts`
- `corpus/wiki/architecture.md` (the lines on exit codes, in the same number of lines as today, because the page is
  full)

## Files you must NOT touch

- `cli/src/errors.ts`, `cli/src/main.ts`, `cli/src/guide.md`, `shared/`, `server/`, `web/`

## What to do

1. Add two rows to the table of "a reply that isn't the board's" (`cli/src/cli.test.ts:804`): a 200 with
   `{"status":"ok"}` and a 200 with `{}`. See both fail.
2. Give `call` the field and name one at each of its callers.
3. The stand-in board in `cli/src/client.test.ts:12` answers `{ tickets: [] }` to `board()`, which is no board's
   reply. Make it `{ lanes: [] }`, there and in the assertion.
4. Run every command of the suite against the real server that the tests start, as they do today.

## Acceptance

- `list` against a server that answers `{"status":"ok"}` prints the one line for a board that can't be reached and
  exits
  3. The same holds for a write, shown with `comment`.
- The test with the older board passes unchanged.
- A field that the contract doesn't have, put into one call in a scratch copy, fails `npm run typecheck`.
- `npm run check` exits 0.

## Outcome (2026-12-25)

Built in the commit that ends in "(brief 52)". `call` in `cli/src/client.ts` takes the field's name, typed as a key of the
reply it returns, and a 2xx without that field is unreachable.

- **Three new cases in `cli/src/cli.test.ts`,** each seen to fail on the old client: `list` against a 200 with
  `{"status":"ok"}`, `list` against a 200 with `{}`, and `comment` against `{"status":"ok"}`. The old client ended that
  comment with "comment added" and exit 0, so the loss was silent.
- **Every call's field is held by the suite.** Each of the 18 was swapped once for a field that no reply has, and the
  tests against the real server failed each time.
- **A field that the contract doesn't have** (`"run"` for `runs()`) fails the typecheck: "Argument of type '"run"' is not
  assignable to parameter of type '"runs"'".
- **The test with the older board** passes unchanged.
- **Left as it is:** a service that answers with an object that has the same field still passes. The brief rules out a check
  of the whole contract.
- **To go live:** `npx tsc -b` in the checkout the command is linked from. Nothing is deployed.
- `npm run check` exits 0.
