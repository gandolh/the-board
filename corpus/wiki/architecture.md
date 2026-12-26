---
summary: How brief-board is put together, as built 2026-10-09, with the 2026-11-02 sub-path, token and sign-in, the 2026-11-03 todo keys, the 2026-11-06 runs and their holds, and the 2026-11-10 sprints (every ticket in one, the routes, the frozen closed sprint), and the 2026-11-12 tags route, tag events and tag/untag; the board in the browser is board-ui.md, and the server, its error codes and its paths are server.md. npm workspaces with a Fastify + SQLite API, a read-only Vite + React board, and the brief-board CLI that agents use; how the CLI finds the board without any repo holding a path; keys, the CLI's exit codes, build gotchas, and what each project's CLAUDE.md says. The owner starts the server by hand on 127.0.0.1:8806.
updated: 2026-12-25
---

# Architecture

Built on 2026-10-09. Code: `shared/src/` (statuses, the
move table, keys, the API contract), `server/src/` (`server.ts`, `app.ts`, `features/`,
`plugins/`, `server/src/db/store.ts`), `cli/src/` (`main.ts`, `commands/`, `sync/`, `guide.md`) and
`web/src/`.

## Pieces

The stack is the one the owner's other projects use. npm workspaces hold four
packages:

- `shared`: the status names, the allowed moves and the zod schemas, used by
  all three of the others.
- `server`: a Fastify API on 127.0.0.1 with better-sqlite3. It enforces the
  move rules and the required messages. It also serves the built UI.
- `web`: a Vite + React board. Read-only, see [decisions.md](decisions.md).
- `cli`: the `brief-board` command. It is the only client agents use.

## How agents reach the board

`npm link` in this repo puts `brief-board` on the owner's PATH. The CLI finds
the board address in this order:
1. `BRIEF_BOARD_URL` in the environment,
2. `BRIEF_BOARD_URL` in the current repo's `.env`,
3. `~/.config/brief-board/env`,
4. the local default.

The token (since 2026-11-02, [decisions-engineering.md](decisions-engineering.md)) is
`BRIEF_BOARD_TOKEN` in the environment, else in `~/.config/brief-board/env`;
never a repo's `.env`, since a secret shouldn't sit in every repo. With one,
the CLI sends `Authorization: Bearer <token>` on every request. A 401
(`unauthorized`) prints "the board refused the token" and exits 3, like a
board that can't be reached, so agents follow the guide's "board is down"
section. The server reads `BRIEF_BOARD_TOKEN` (empty is unset, shorter than
32 characters refuses to start); every `/api/*` route but `GET /api/health`
needs it or a signed-in browser, and with no token the CLI is shut out
([sign-in.md](sign-in.md)). Moving the board to the VPS means changing the
address in the user-level file and adding the token there. No other repo
holds a path to brief-board.

The CLI works out the project tag from the name of the git root directory, so
repos need no setting for it.

## What other repos carry

Each project's CLAUDE.md gets a short section: track brief progress on
brief-board, and run `brief-board guide` before starting a brief. The section
goes in the root CLAUDE.md if the repo has one, otherwise in
`corpus/CLAUDE.md`. The rules themselves are printed by `brief-board guide`
and live only in this repo. See the guide entry in [glossary.md](glossary.md).

## Keys

`<project>-<NN>` (`shared/src/key.ts`). The key splits on the last
`-<digits>`, so a project may itself end in digits (`3D-sandbox-12`), and may
hold letters, digits, `.`, `_` and `-`. `keySchema` normalises the number to
two digits (`trips-4` is `trips-04`).

A todo's ticket (2026-11-03) is `<project>:<slug>`, the todo's file name
without `.md`; a colon is outside a brief key's alphabet, so `parseKey` turns
it down whatever the slug ends in, and `parseTodoKey` reads it. The ticket
routes take either form (`ticketKeySchema`), and such a ticket's `number` is
null. The CLI sends a key with `encodeURIComponent`; the server reads the
colon raw or as `%3A`.

## CLI

`create`, `start`, `move`, `comment`, `release`, `hold`, `drop`, `visit`, `leave`, `answer`,
`show`, `list`, `runs`, `questions`, `needs`, `blocked`, `sync`, `sprint` and `guide`. The project is `--project`, else
the `corpus/board-name` of the nearest `corpus/` from the working directory up to the git root (2026-11-03, for a nested
corpus such as churchix), else the git root's directory name; `create` looks for the brief in that same corpus. The
author is `--author`, else `BRIEF_BOARD_AUTHOR`, else `agent-` and the first four characters of `CLAUDE_CODE_SESSION_ID`
(2026-12-23: two sessions that pass no name are two names), else `agent`.

- `move` and `start` fetch the ticket and run the shared move check locally
  first, so an agent learns the table from the CLI before the board refuses.
- Runs (2026-11-06): `start` posts to `/api/tickets/:key/start`, which moves
  the ticket or, on a resume, passes the open run to the new author; the CLI
  warns on stderr when that run was someone else's. So do `comment`, `hold` and `drop` when the run isn't the caller's
  (2026-12-23), a comment with no run open, and a `start` or `move` after a release; the exit code stays 0. `release --of <agent>`
  ends a stopped agent's run; `runs` lists the open ones, stalest first. A hold that clashes with another run's warns too.
- Questions (2026-11-06): `--question`, repeatable, on `start`, `move` and
  `comment`. `answer` checks locally that the question is open; a closed or
  unknown number exits 1 naming the open ones.
- A status may be given as the id, hyphenated, or the label
  (`ready_for_test`, `ready-for-test`, "Ready for test").
- Exit codes (`cli/src/main.ts`): 0 success, 1 a usage mistake, 2 the board
  or the local check refused (with the allowed moves and their messages), 3
  the board is unreachable, printed as one line. Only a JSON object with the
  call's own field (2026-12-25), or an error `code` when not 2xx, is the board: a proxy's
  page, another service's reply, one cut off or none in 30 s isn't; its own 500 exits 2.
- Tags (2026-11-12): `tag`, `untag` and `list --tag`; see [tags.md](tags.md).
- Sprints (2026-11-10): `sprint` prints the active one; `sprint start <N>`
  starts the next on the owner's ask (a stale N exits 1); `list --sprint
  <n>` lists any sprint, and `list` stays on the board, the active one.
- Visits (2026-12-26): `visit <ticket> <agent>` and `leave <ticket> <agent>` report an agent that works on a ticket without
  a run. A plugin's prefix on the type is dropped. A server from before them answers 404 "no route", which exits 2 and
  says the board needs a deploy. What a visit is: [server.md](server.md).
- `guide` prints `cli/src/guide.md`, read from `src/` at run time, with the
  move table filled in from `shared`; a test holds it at 130 lines, and it is full: a new line there takes the place of an old one.

## Server

The server's files, error codes, runs, sprints and paths: [server.md](server.md).

## Sync

`brief-board sync` runs on this machine, in the CLI, and only when someone runs
it. It reads the briefs in every project under the projects directory and
pushes them to the API in one request, so it works the same after the VPS
move. The rules per brief state: [sync.md](sync.md).

## Board UI

`web/src/`, a read-only Vite + React board: the board, the Older Done page
and the detail panel, how it polls and lays out, and its Tailwind stylesheet
and theme switch. See
[board-ui.md](board-ui.md).

## Build gotchas

- Each compiled package writes `tsconfig.tsbuildinfo` into its `dist/`. Left
  at the package root, deleting `dist/` kept the build info and `tsc -b`
  skipped the emit, so a "clean" build made no CLI.
- Tests compile with the rest, so `tsc -b` typechecks them; Vitest reads only
  `*/src/**`.
- The root `package.json` overrides `shell-quote` (pulled by `concurrently`)
  to 1.11.0 for a critical advisory, and Fastify sits above the 5.12.x
  releases `npm audit` flagged on 2026-10-09.

## Running it

On the VPS (since 2026-11-02, not yet deployed) the API is the
`brief-board-api` container from `infrastructure/`, on loopback port 8806 with
its database in a bind-mounted `/data`, restarted by Docker; Caddy serves the
built board at `/brief-board/` and forwards `/brief-board-api/*` to it.
vps-deploy's `brief-board` stack builds and ships both, and the owner's steps
are in `docs/owner-setup.md`. The CLI points there with `BRIEF_BOARD_URL` and
the token in `~/.config/brief-board/env`.

Locally the owner starts the server by hand with `npm start`. It listens on
127.0.0.1:8806 and serves the API and the built UI from one origin: the
board at `http://127.0.0.1:8806/brief-board/`, the API at `/api` (and at
`/brief-board-api/api`, as the browser asks), behind sign-in: a local account
from `npm run seed -w @brief-board/server`, or Ward. Settings come from the
environment and the repo's `.env` (`.env.example` lists them); `npm start`
needs `PUBLIC_ORIGIN=http://127.0.0.1:8806`. `npm run dev` serves the board
from Vite at `http://localhost:5178/brief-board/` through its proxy. The
database is a SQLite file in the gitignored `data/` directory. Nothing restarts
the local server; a down board never stops agent work, see
[decisions-engineering.md](decisions-engineering.md). The UI polls the API and shows the active
sprint; the Done column shows its last 14 days, its older Done is on its own
page, and closed sprints are on the Sprints page. Lanes with nothing open start collapsed.
