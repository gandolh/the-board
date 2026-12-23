# Brief 45: create finds a brief that is blocked

**Depends on:** none.

**Builder:** Sonnet: one constant.

**Before you start:** run `brief-board guide`.

Filed 2026-12-22 by an improvements sweep over the estate's repos. The code was read again before filing. Line numbers
are from that day.

## Context

`brief-board create <number>` links the new ticket to its brief. It finds the brief in any folder a brief can be in.

`cli/src/commands/create.ts:7` lists `todo`, `done` and `superseded`. A brief in `corpus/briefs/blocked/` isn't found,
so its ticket is created with no link. The list of folders exists once already: `BRIEF_STATES` in
`shared/src/api.ts:406`, which the sync uses.

## Decisions

All settled. None is open.

- **Use `BRIEF_STATES`**, in its own order. A brief is in one folder only, so the order doesn't matter.
- **`create` doesn't set the ticket's status.** A brief in `blocked/` and the board's Blocked column are different
  things, and the sync handles both.

## Files you OWN

- `cli/src/commands/create.ts` and its test

## Files you must NOT touch

- `shared/`, `cli/src/sync/`

## What to do

1. Test `create` with a brief in each of the four folders.
2. Replace the constant.

## Acceptance

- All four tickets carry the path of their brief.
- `npm run check` exits 0. The CLI runs from the checkout, so nothing needs a deploy.

## Outcome (2026-12-23)

Built in the commit that ends in "(brief 45)". `findBrief` in `cli/src/commands/create.ts` goes through `BRIEF_STATES`
from `shared`, and its own list is gone. One test per folder creates a ticket and reads the brief's path back; the one
for `blocked/` failed before the change.

The harm was not the one the context names. `create` never made a ticket without a link: with a brief in `blocked/` it
refused, "no brief numbered 62 in corpus/briefs/", exit 1.

**Checks run:** `npm run check` exit 0. **Owner steps:** none; the CLI runs from the checkout.
