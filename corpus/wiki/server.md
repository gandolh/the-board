---
summary: How brief-board's server is put together. The files and features under `server/src/`, a schema on every route, the error codes and which rule each stands for, migrations with foreign keys off, runs and questions as tables of their own (at most one open run, the stale time, holds, the checked model), visits (an agent on a ticket without a run, migration 9), sprints and the frozen closed one (migration 7), and the paths behind the sub-path (what Caddy and the server strip, what an unknown path answers). Read before changing `server/`. The rest of the project is architecture.md, sign-in is sign-in.md, sync's rules are sync.md.
updated: 2026-12-26
---

# The server

Moved out of [architecture.md](architecture.md) word for word on 2026-12-25.

`server/src/`: `server.ts` (the only file that listens: config, `buildApp`,
close-with-grace), `app.ts` (`buildApp({ dbPath })`, which tests call with
`:memory:`, through `server/src/testing/buildTestApp.ts`), `config.ts`, `db.ts` (schema,
`user_version` migrations), `server/src/db/store.ts` (the whole `Store`),
`server/src/plugins/errors.ts` and `server/src/plugins/auth/` (the guard and the accounts), and one
folder per feature in `features/`: `health`, `board`, `runs`, `questions`,
`sprints`, `tickets`, `visits` and `sync` (whose `service.ts` is `runSync`). `app.ts`
registers the error handler, the zod compilers, the guard, then the features.
Every route declares its schemas from `shared/`, replies included. Author defaults to `agent`; a `PUT` naming `tags` replaces them, deduplicated, never the
project, and one leaving them out keeps them; `POST .../tags` is in [tags.md](tags.md) (2026-11-12). A `PUT` that creates answers
201. Error codes: `invalid_request`, `invalid_key`, `not_found`,
`move_not_allowed`, `message_required`, `sync_owned` (a write on a todo's
ticket, 2026-11-03), `no_open_run`, `question_not_open` and `not_held` (2026-11-06),
`sprint_changed` and `sprint_closed` (409s, 2026-11-10), `run_of_another` (a 409, 2026-12-23), `too_many_tags` (2026-11-12), `internal`, and `unauthorized` (a 401 from the sign-in guard,
[sign-in.md](sign-in.md)). Migrations run with foreign keys off, because
rebuilding `tickets` (copy, drop, rename, as SQLite changes a CHECK) would
otherwise cascade the drop into every comment and history row; each checks
the keys before it commits. Since 2026-11-02 the vendored `wardAuth` plugin
is the one guard in front of every route; `config.ts` reads the settings.

Runs and questions (2026-11-06) are tables of their own. A ticket has at most one open run (a partial unique index);
`Store` opens it on any move into In Progress and ends it on any move out, the comment, `PUT` and start routes set its
last-heard time, and sync's writes don't. Stale is worked out on read from `BRIEF_BOARD_STALE_HOURS` (default 4). A
release, a stale end or an answer is not a status change and leaves no history row; the record and a comment carry it.
A ticket carries its latest run and its count of open questions; sync never touches questions. Holds are rows keyed by
run: those left when it ends stay on it as leftovers, and the board's tickets omit them.
A checked model ([verify-runs](../../.claude/skills/verify-runs/SKILL.md), 2026-12-23) tries sessions and syncs in every
order: at most one run is open, a sync never takes a live one, a move or a release ends another's run only when `--of`
names its author (`runToEnd` in the store), and a session that lost its run is told by its next command.

Visits (2026-12-26, migration 9) are a table of their own: ticket, agent type, author, start, end. A visit opens and
refreshes no run, moves nothing, writes no history row and is unknown to sync, so none of the above changes with one.
- `POST /api/tickets/:key/visit` and `/leave`, on any ticket of the active sprint but one in Backlog (`sync_owned`); in a
  closed sprint both answer `sprint_closed`. The type is lower-case words joined by hyphens, 50 characters at most. The
  server keeps no list of types.
- Two agents of one type on a ticket are two visits. `leave` ends the oldest that is still in time, and a stale one only
  when no other is open. With none open it answers 200 and `visit: null`.
- Stale after one hour (`VISIT_STALE_MS`), worked out on read; nothing is stored, so its end stays empty.
- `GET /api/visits` has the open visits of the active sprint, stale ones too, and the latest of each type in any sprint, by
  when the board last heard of it (its end, else its start). A ticket's detail has all of its own.

Sprints (2026-11-10, migration 7): a `sprints` table whose unique partial
index lets one row at most go without an end date (it indexes a constant:
SQLite counts NULLs as distinct), and `tickets.sprint`, a foreign key to it.
The migration closes Sprint 1 on its day with every ticket Done then and
starts Sprint 2 with the rest. `Store.startSprint` ends the active sprint and
moves every ticket that is not Done; what hangs off a ticket goes with it, and
no history row records it. The reads cover the active sprint
(`ACTIVE_SPRINT`); a key is found in any. One check, `writable`, in every
write method throws `SprintClosedError`, answered 409 `sprint_closed`. The
routes and the calls: [decisions.md](decisions.md), "Sprints".

Paths (since 2026-11-02, for the sub-path on the VPS): the API is `/api/*`.
The browser reaches it at `/brief-board-api/api/*`; Caddy strips that prefix
in production (`handle_path`), and the server strips it too with Fastify's
`rewriteUrl` (`stripApiPrefix`, only when `/`, `?` or the end follows it), so
one build answers behind Caddy and on its own, and the CLI's bare `/api`
keeps working. The built board is served at `/brief-board/`; any path under
it gets `index.html`, `/` and `/brief-board` redirect to `/brief-board/`,
and any other unknown path, `/api` included, is a 404 in the error shape.
