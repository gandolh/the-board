# Brief 49: A board that is down exits 3, whatever answers for it

**Depends on:** none. Task 42 also edits `cli/src/client.ts` and its test, so the two are not built at the same time.

**Builder:** Sonnet: one function and its tests.

**Before you start:** run `brief-board guide`.

Filed 2026-12-23 by the third improvements sweep over the estate's repos. The code was read again before filing. Line
numbers are from that day.

## Context

When the board is down, the CLI says so and exits 3, and the agent carries on without it. Today that works only when
nothing answers at all.

A proxy in front of a stopped board does answer: with a 502, 503, 504, 521 or 530 and an HTML page.
`cli/src/client.ts:93-95` turns that into "the board failed (530)" and exit 2, the code for a refused move. The
guide's section 8 tells an agent what to do for exit 3 only. Three more replies go wrong in the same function (lines
83-90):

- A reply cut off halfway exits 1 with "terminated", because `res.text()` sits outside the `try`.
- A reply that stalls halfway exits 1 the same way when the 30 seconds are up.
- A 200 with an HTML page exits 1 with "Cannot destructure property 'ticket'".

## Decisions

All settled. None is open.

- **Only the contract's JSON counts as the board.** Any other reply is `Unreachable`, whatever its status.
  `corpus/wiki/architecture.md` says this already for a 4xx.
- **The board's own 500 stays exit 2** and prints the board's own message. The board is up, and one failed request is
  no reason to stop using it.
- **The line keeps its words**, "the board isn't reachable at <url>", because the guide names them. No status is
  added.

## Files you OWN

- `cli/src/client.ts`, `cli/src/client.test.ts`, `cli/src/cli.test.ts`
- the exit code lines of `corpus/wiki/architecture.md`

## Files you must NOT touch

- `cli/src/errors.ts`, `cli/src/main.ts`, `cli/src/guide.md`, the server, the web

## What to do

1. Write tests against a small local HTTP server: a 502 and a 530 with HTML, a 200 with HTML, a reply destroyed after
   its first bytes, a reply that stalls (with a short `timeoutMs`), and a 500 with `{ "code": "internal", "message":
   "..." }`.
2. In `call`, read the body inside the `try`. Return the parsed body only when there is one. Without an `error.code`,
   throw `Unreachable`. Delete the branch for 500 and up.
3. Update the exit code lines in `corpus/wiki/architecture.md`.

## Acceptance

- The first five replies exit 3 with exactly one line. The last exits 2 with the board's message.
- A 401 from the board still says the token was refused.
- `npm run check` exits 0. Deploy step: none, the command runs from `cli/dist`, which `npx tsc -b` rebuilds.

## Outcome (2026-12-24)

Built in the commit that ends in "(brief 49)". `call` in `cli/src/client.ts` reads the body inside the `try`, takes a
reply for the board's only when it is a JSON object, and takes a refusal only with an error `code`.

- **Exit 3, one line:** a 502, 530 or 404 page, a 503 with JSON and no `code`, a 200 page, a 200 that is no JSON object,
  an empty 200, a reply cut off, a reply that stalls, nothing listening. **Exit 2:** the board's own 500, with its
  message. **Exit 3, the token line:** the board's 401.
- **The new tests** are in `cli/src/cli.test.ts`, at the exit code, so `client.test.ts` is unchanged. The stall test
  ends the time limit by hand as the body is read.
- **Left open:** a 200 with a JSON object from some other service is still taken for the board. Telling it apart needs a
  shape check for each reply.
- **To go live:** `npx tsc -b` in the checkout the command is linked from. Nothing is deployed.
