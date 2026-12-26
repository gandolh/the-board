# Brief 42: Visits, an agent on a ticket without a run

**Depends on:** brief 41.
**Builder:** Opus. A migration, a new write and the guide every project's agents follow.
**Before you start:** run `brief-board guide`, and read [rooms.md](../../wiki/rooms.md) and
[decisions.md](../../wiki/decisions.md).

Filed 2026-12-22. After this the Rooms page can show the auditor and the design team at work.

## Context

A run is one agent working one ticket, and a ticket has at most one open run. That fits a builder. It doesn't fit an
auditor that checks the builder's work, or a redesign, where a director, two sketchers, two judges and a critic take
turns on one brief. None of them writes to the board today. `brief-auditor` and `owner-steps` can't: a hook keeps them
read only, and that stays.

The session that sends an agent out knows its type, its ticket and when it hands back. The owner chose that this session
reports it: "calls rarely when something change". By the counts in
[research-agent-rooms.md](../../wiki/research-agent-rooms.md) that was 42 agents in seven weeks.

## Decisions

All settled. None of them is open.

- **A visit** is an agent, other than the run's own, at work on a ticket, reported by the session that sent it. It has a
  ticket, an agent type, the author who reported it, a start and an end. It is a record: it never moves a ticket,
  opens or refreshes a run, or makes sync wait.
- **Two commands:**
  - `brief-board visit <ticket> <agent>` opens one.
  - `brief-board leave <ticket> <agent>` ends one. With two judges on a ticket, two `leave`s end them, the oldest first.
    With none open it says so and exits 0, since the wanted state holds.
- **The agent type** is lower-case words joined by hyphens, 50 characters at most. The CLI drops a plugin's prefix, so
  `personal-skills:design-critic` is `design-critic`. The server keeps no list of known types; a type the page doesn't
  know is drawn as the helper with its name on the label.
- **Which tickets take one:** any ticket of the active sprint in any status but Backlog, Done included, because an audit
  often runs after the end move. Backlog answers `sync_owned` and a closed sprint `sprint_closed`, as other writes do.
- **A visit goes stale after one hour.** Nothing refreshes it. The longest of these agents took 22 minutes at the 90th
  percentile, so an hour means nobody said `leave`. The server works it out when it reads, as it does for runs, and
  stores nothing. A stale visit's character is back in the lounge, and its label says "Left atrium-50 without a word, 3h
  ago".
- **The table** is `visits`, the next entry in `MIGRATIONS`: `id`, `ticket_key` (cascades on delete), `agent`, `author`,
  `started_at`, `ended_at`, with an index on the open ones.
- **The routes:** `POST /api/tickets/:key/visit` and `POST /api/tickets/:key/leave` with the CLI's token, and
  `GET /api/visits`, which returns every open visit in the active sprint and the latest visit of each agent type. Only
  the Rooms page reads it. `GET /api/board` doesn't change, so the board costs what it costs today.
- **`brief-board show`** lists a ticket's visits after its runs, and the detail panel does the same under "Visits", when
  there are any.
- **An older server** answers 404 "no route". The CLI then says that the board doesn't take visits yet and that the owner
  needs to deploy, as `tag` does.
- **On the page:** an open visit puts that character in the project's room, by brief 41's rules. In the lounge a
  character that has visited says "Last: atrium-50, 2d ago", and one that never has says "Never reported".
- **The guide, section 7,** gains one point: when you send an agent that opens no run of its own to work on a ticket,
  run `visit` as you send it and `leave` when it hands back or you stop it; an agent whose work has no ticket isn't
  reported. A builder never needs this, because its run says it.

## Files you OWN

- `shared/src/api.ts`, `shared/src/index.ts` and their tests
- `server/src/db.ts`, `server/src/db/store.ts`, `server/src/features/visits/` (new), `server/src/app.ts`,
  `server/src/features/tickets/routes.ts` (the ticket's detail), their tests
- `cli/src/commands/visits.ts` (new), `cli/src/commands/read.ts`, `cli/src/client.ts`, `cli/src/main.ts`,
  `cli/src/format.ts`, `cli/src/guide.md`, their tests
- `web/src/rooms/`, `web/src/api.ts`, `web/src/DetailPanel.tsx`, their tests, `web/e2e/fixtures.ts`
- `docs/` where it lists the commands, `corpus/wiki/glossary.md` (Visit is there, marked not built), `corpus/wiki/server.md`,
  `corpus/wiki/rooms.md`, `corpus/wiki/status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/src/features/sync/`: sync knows nothing of visits. The vendored copies. Other repos: the skills change is
  brief 81 in my-personal-skills.

## Steps

1. The schemas, the migration and the store's methods. Test on a copy of a real-shaped database that the migration keeps
   every row.
2. The routes, with a schema on each. Test two visits by the same type, `leave` with none open, Done, Backlog, a closed
   sprint, a bad type, a browser session refused, and the hour.
3. The CLI commands, `show`, the older-server message and the guide. `npm run typecheck` rebuilds the CLI this machine
   runs.
4. The page and the detail panel.
5. If brief 38 is built by then, its model covers `store.ts`: read what `check-models.mjs` reports, and update the model or
   sync it.
6. The architecture page is at its 200 lines: move one section to a page of its own before you add to it.

## Acceptance

- [ ] `brief-board visit <ticket> design-judge` twice, then `leave` twice, shows two judges walking in and out, one at a
      time.
- [ ] A visit on a Done ticket works; one on a Backlog ticket is refused with the reason.
- [ ] A visit older than an hour is no longer in the room, and its label says so.
- [ ] A ticket's run, status and what sync does with it are the same with and without visits.
- [ ] `npm run check` exits 0, the e2e specs pass and `bash corpus/lint.sh` passes.

## Owner steps

- `node cli.ts brief-board all` from vps-deploy: the web build, and the server with its migration.

## Owner decisions

- Settled 2026-12-22 (owner): the main session reports the agents it sends out, rather than a hook or showing only the
  builder and the main session. The word "visit", the commands and the hour are the controller's calls.

## Outcome (2026-12-26)

Built in the commit whose subject ends in "(brief 42)". The session that sends an agent out types `visit` and `leave`; the
agent walks to the project's room and home again, and `show` and the ticket's panel list the visit. How it works:
[server.md](../../wiki/server.md), "Visits", and [rooms.md](../../wiki/rooms.md), "Who is on it, and how they walk".

- **Watched for real** on a scratch board with made-up projects, the page open: `visit <ticket> design-judge` twice on a Done
  ticket and then `leave` twice sent two judges in and out, one at a time. A visit set back to 61 minutes ago went home
  by itself, and its label said "Left photo-archive-02 without a word, 1h ago".
- **The migration** ran on a database that the server from before it had written, with rows in the tickets, runs, holds,
  comments, history, questions, sprints, tags and accounts. Every row was the same after it, and after a second start.
- **`leave` ends the oldest visit that is still in time.** A stale one goes only when no other is open: its agent left long
  ago, and the one that leaves now is another.
- **"Left … 3h ago" counts from when the visit began**, the last thing the board heard of it.
- **A project whose tickets are all past the board's 14 days** has no lane there. A visit on such a ticket gives it a room.
- **A visit left open when its sprint closes** can't be ended, as nothing in a closed sprint can. It goes stale by itself.
- **The lounge's sign** names the two agents heard from last and counts the others. With visits up to 14 can have something
  to say, and three filled more height than there is over the lounge. The list has all 14.
- **Names over the figures no longer cover each other**, a repair of brief 41: one hangs a line higher where two would touch,
  and one that would come under the room's label is left out. A browser test holds it with four in a room at 360 px at
  every zoom. A name that is on its way may still pass another.
- **The guide** was at its 130 lines, so the new point's five lines were won by shortening four other sentences and dropping
  section 7's first line. No rule was dropped.
- **The gestures** are brief 43's. Until then a visitor stands at the object with its own thing in hand.
- **Also moved:** the art's section of `rooms.md` to [rooms-art.md](../../wiki/rooms-art.md), in a commit before this one. The
  architecture page had room, so nothing of it moved.
- **To go live:** the deploy under Owner steps. Brief 81 in my-personal-skills, which makes the skills report visits, waits for
  it. Until then `visit` answers that the board doesn't take visits yet.
