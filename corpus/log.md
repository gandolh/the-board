# Log

## [2026-10-08] decision | Corpus bootstrapped, first design round settled

Created the directory and corpus during a grill-me session. Settled: one
ticket per brief keyed `<project>-<NN>` with no hand-made tickets, Blocked
only by agreement with the owner and no notifications, and the messages
required on In Progress to Blocked and Blocked to Done. See
[wiki/decisions.md](wiki/decisions.md). The rest is in
[wiki/open-questions.md](wiki/open-questions.md).

## [2026-10-08] decision | Second design round: name, local first, one CLI

The name is brief-board. The board runs locally first and moves to the VPS
later, so its address is configuration, not code. The only client is a CLI in
this repo, and other repos name brief-board in their CLAUDE.md without a path.
Lanes will come from tags, with the project as a tag. Details are in
[wiki/open-questions.md](wiki/open-questions.md).

## [2026-10-08] decision | Third design round: six columns, corpus wins

Added Ready for test and Ready for deploy before Done, for work the owner has
to try or deploy. To Do can't go straight to Blocked. Blocked to In Progress
needs a comment. The corpus stays the source of truth and the board is a view
of it. See [wiki/decisions.md](wiki/decisions.md).

## [2026-10-08] decision | Fourth design round: read-only UI, tags, CLI on PATH

The UI stays read-only, and the owner asks an agent to make their moves. Each
ticket has one project tag that decides its lane. Other tags are labels. The
CLI goes on PATH with `npm link` and reads the board address from a user-level
file, so no repo holds a path to brief-board. Each project's CLAUDE.md points
at `brief-board guide`. Wrote [wiki/architecture.md](wiki/architecture.md).

## [2026-10-08] decision | Sync only by hand

The owner chose to run `brief-board sync` by hand and accepted that the board
can go stale between runs. Rejected syncing before every CLI command and a
server timer. See [wiki/decisions.md](wiki/decisions.md).

## [2026-10-08] decision | Design settled: move table, board is optional

The owner corrected the server plan: the board may be down, the agent says so
and carries on, and the owner starts it. No container for now. The full move
table and its required messages are locked in
[wiki/decisions.md](wiki/decisions.md). Nothing is left in
[wiki/open-questions.md](wiki/open-questions.md).

## [2026-10-08] todo | Briefs 01 to 08 filed

Filed the eight briefs that build the board: scaffold, shared model and API
contract, API server, CLI, sync, the guide, read-only UI, and the rollout to
every project's CLAUDE.md. Order and one-line states are in
[wiki/status.md](wiki/status.md). Brief 01 waits for the owner to create the
git repo.

## [2026-10-09] done | Brief 01: workspace scaffold

The repo is the owner's `<owner>/the-board`, cloned in place. npm workspaces
`shared`, `server`, `web` and `cli` on Ward's pins, with Fastify 5.12.5 for the
audit's sake and `shell-quote` overridden under `concurrently`. A clean-tree
install, typecheck, lint, test and build pass; the placeholder server answers
on 127.0.0.1:8806 and the CLI prints its version with plain `node`.

## [2026-10-09] done | Brief 02: shared model and API contract

Statuses, the twelve-row move table with `checkMove`, keys that split on the
last `-<digits>`, and zod schemas for all seven routes are in `shared`. One test
per move row, unlisted moves, and the key cases from the brief. Briefs 03, 04
and 07 can now run against it.

## [2026-10-09] done | Brief 03: API server

Fastify + better-sqlite3 on 127.0.0.1:8806 with the seven contract routes,
moves enforced by the shared table, and sync as the one writer that corrects
status without it. 38 inject tests; the board served from a file under
`data/`.

## [2026-10-09] done | Brief 04: the brief-board CLI

`create`, `start` (a resume when already In Progress), `move`, `comment`,
`show` and `list`, with the move checked locally first so agents learn the
table from the CLI. Address from env, repo `.env`, user config, default; exit 3
with one line when the board is down. Ran from atrium's repo against a scratch
board.

## [2026-10-09] done | Brief 07: read-only board UI

A Jira-style board: sticky column headers, a lane per project (open lanes
first, Done-only lanes collapsed), cards with their time in the column, and a
read-only detail panel with markdown, role-labelled comments and history. Polls
every 10 s, pauses when hidden, and keeps the last data behind a banner when the
API is down. Light and dark follow the system; at 390 px only lanes scroll
sideways. `scripts/seed-demo.ts` fills a scratch board.

## [2026-10-09] done | Brief 05: sync

`brief-board sync` reads every project's `corpus/briefs/` under the projects
directory, takes titles from the H1 and summaries from Context or Problem, and
sends one request. `--dry-run` against `~/projects` saw 14 projects. Close and
hide counts fold into "updated", because the contract carries no separate
fields for them.

## [2026-10-09] done | Brief 06: the guide

`brief-board guide` prints the rules in 76 lines: what the board is, filing,
starting and resuming, blocking only by agreement, picking the finishing
column, mapping the owner's reports to moves, the down board, the hard rules,
and the move table rendered from `shared`.

## [2026-10-09] done | Brief 08: roll out to every project

Thirteen repos got the brief-board section in their CLAUDE.md, each in its own
one-file commit; brief-board's own is in this commit. vps-deploy was skipped
because its `corpus/CLAUDE.md` has uncommitted work. The README's owner setup
covers build, `npm link`, start, config and sync. The board is complete, and
waits on the owner's setup.

## [2026-10-23] todo | Brief 09 filed: Base UI for the panel and the lanes

The owner asked for Base UI in the apps that still hand-build their widgets.
Brief 09 moves the detail panel to a
non-modal Base UI `Dialog` and the lanes to `Collapsible`; the tag filter
stays a native select. brief-board is down (since 2026-10-13), so this is
recorded here only.

## [2026-10-23] done | Brief 09: Base UI for the panel and the lanes

The detail panel is a non-modal Base UI `Dialog` and the lanes are
`Collapsible`s (`9012a73`). Focus now returns to the card when the panel
closes. The decision is in [decisions.md](wiki/decisions.md); details are in
brief 09. brief-board is down (since
2026-10-13), so it isn't on the board.

## [2026-10-31] maintenance | README images retaken after brief 09's Base UI move

A README refresh pass with the readme-docs standard. Brief 09 (2026-10-23) put Base UI under the detail panel and the lanes, after the images were taken on 2026-10-09, so `board.webp` and `ticket-detail.webp` were taken again on a throwaway board (port 8807, a temporary database, three made-up projects synced and moved with the CLI) as `docs/images/shots.md` describes. The README is current. Checked: `npm install`, `npm run build` and `npm start`.

## [2026-11-02] maintenance | Briefs reset

Part of an estate-wide reset. The nine briefs in `briefs/done/` are folded
into the wiki and deleted; brief numbering restarts at 01. The old briefs read
like the grilling that fed the first corpus. The last commit that held them is
`acd7f39`: read one with `git show acd7f39:corpus/briefs/done/05-sync.md`.
Brief numbers in the entries above refer to that set.

New page: [sync.md](wiki/sync.md), the sync rules per brief state.
[architecture.md](wiki/architecture.md) gained keys, the CLI's exit codes, the
server's error codes, the board UI's behaviour and the build gotchas.
[status.md](wiki/status.md) is a per-area snapshot instead of a brief list.
New todo: sync after the numbering restart (closed 2026-11-03),
since sync keys tickets by number and every repo now restarts at 01. Code
comments no longer cite brief numbers.

## [2026-11-02] plan | Briefs 01-05: the board moves to the VPS

The owner asked for the board on the VPS. They chose a sub-path on the main
domain (`/brief-board/`, the API at `/brief-board-api`) over a host of its
own, and sign-in like the other apps: "Sign in with Ward", plus a local
account in the board's SQLite for when Ward is down. Five briefs, run in
order: 01 sync finds projects in group folders (since 2026-11-01 it finds
none), 02 the sub-path, 03 the CLI's bearer token, 04 sign-in, 05 the
container, the vps-deploy stack on port 8806 and the owner's docs. The
decisions are recorded as the briefs build them; 05 revisits "A down board
never stops work". None is built.

## [2026-11-02] build | Brief 01 — Sync finds projects in group folders

[Brief 01](briefs/done/01-sync-group-folders.md), `5c66c61`. Sync looks one
group folder down for projects and names them by their own directory; two
projects with one name stop the run. A dry run against the real projects
directory found 21 projects. Deeper corpora (churchix, the scoala-ramna
theme) stay unfound, as [sync.md](wiki/sync.md) says.

## [2026-11-02] build | Brief 02 — The board at /brief-board/

[Brief 02](briefs/done/02-sub-path.md), `534c8d5`. The board builds for
`/brief-board/` and calls the API at `/brief-board-api`; the server strips
that prefix when reached directly, serves the board under `/brief-board/` and
redirects `/` there. [architecture.md](wiki/architecture.md) has the paths.

## [2026-11-02] build | Brief 03 — The CLI's token

[Brief 03](briefs/done/03-cli-token.md), `98395b1`. With `BRIEF_BOARD_TOKEN`
set, the API wants `Authorization: Bearer <token>` everywhere but health; the
CLI reads it from its environment or the user config and exits 3 when the
board refuses it. New decision: "The CLI authenticates with one shared token"
([decisions.md](wiki/decisions.md)).

## [2026-11-02] build | Brief 04 — Sign-in

[Brief 04](briefs/done/04-sign-in.md), `8922605`. The board sits behind the
vendored ward-auth 0.3.1 guard: a local account from the seed, or Sign in
with Ward; browser sessions only read, and the CLI's token still writes.
ward-auth's source is at 0.7.0; the brief's 0.3.1 was kept. New page:
[sign-in.md](wiki/sign-in.md). New decision: "On the VPS at /brief-board,
behind sign-in like the other apps". The wzd_auth seed entry is an owner step,
since this run could only read that repo.

## [2026-11-02] build | Brief 05 — The container and the VPS stack

[Brief 05](briefs/done/05-vps-deploy.md). `infrastructure/` builds the
`brief-board-api` image, checked locally; vps-deploy's `brief-board` stack
(`9589eab` there) serves the board at `/brief-board/` and the API on loopback
8806, with `BRIEF_BOARD_TOKEN` a required secret beside the Ward client key.
`docs/owner-setup.md` has the owner's steps. Not deployed.

**Revisit:** "A down board never stops work" in
[decisions.md](wiki/decisions.md). The always-on container with a restart
policy, rejected on 2026-10-08, is now what runs; agents still carry on when
the board is down, and sync recovers the moves.

## [2026-11-03] update | ward-auth 0.7.0, and a setup script in vps-deploy

The owner asked to take Ward's library to its latest version and for a script
to configure the board. Both vendored copies (`server/vendor/ward`,
`web/vendor/ward`) moved from 0.3.1 to 0.7.0 with wzd_auth's `npm run vendor`.
The upgrade notes ask for nothing but one call: 0.4.0's `POST /auth/username`
is on by default and sits outside the `/api` read-only rule, so a browser
session could rename itself. `wardAuth` gets `allowRename: false`, with a test
that the route is gone. 0.6.0's migration runs on open; 0.7.0's `returnTo`
already comes from the login page. Typecheck, lint, 140 tests and the build
pass. vps-deploy's `npm run setup:brief-board` now runs the owner's steps
(that repo's log has it); [docs/owner-setup.md](../docs/owner-setup.md) points
at it and keeps each step by hand. Not deployed.

## [2026-11-03] deploy | Live on the VPS

The owner ran vps-deploy's `npm run setup:brief-board`, signed in and linked
Ward. The CLI reads the live board ("No tickets"). `brief-board sync
--dry-run` found 21 projects and three open briefs (imbatranimOS 22, lantern
01, ro-housing 01); done briefs are not backfilled. The board started empty,
so the restarted numbers meet no old tickets on the first sync.

## [2026-11-03] decision | A Backlog column and self-naming corpora; briefs 06-07; the numbering todo closed

From an estate-wide grill with the owner about every open todo. Two calls, recorded in
[decisions.md](wiki/decisions.md) and [glossary.md](wiki/glossary.md): open todos get sync-owned
tickets in a new first column, Backlog (a revisit of "One ticket per brief"), and a corpus nested
one folder deeper names itself, as churchix and scoala-ramna-theme now do in `corpus/board-name`.
[Brief 06](briefs/done/06-a-backlog-column-for-open-todos.md) builds the Backlog column and
[brief 07](briefs/done/07-a-nested-corpus-names-itself.md) the deeper sync and the name. The todo
`sync-after-numbering-restart` is closed, not built: the VPS board started empty, so the first
sync meets no old ticket, and corpus-flow now says brief numbers never restart. It is deleted;
[sync.md](wiki/sync.md) and [status.md](wiki/status.md) say so.

## [2026-11-03] sync | The first sync

`brief-board sync --dry-run`, then `brief-board sync`, from this machine against the VPS board:
23 projects, 78 briefs, 27 created, 0 updated, 3 unchanged (imbatranimOS-22, lantern-01 and
ro-housing-01 already existed). `brief-board list --all` shows 30 tickets, all To Do.
[status.md](wiki/status.md) drops the step from the owner's list.

## [2026-11-03] done | Brief 06, a Backlog column for open todos

[Brief 06](briefs/done/06-a-backlog-column-for-open-todos.md), `93a2f10`. Sync reads each
project's open todos (top level of `corpus/todos/`) and keeps a sync-owned ticket per todo in
Backlog, the new first column, keyed `<project>:<slug>` with no number. Moves, comments and
upserts on one are refused (`sync_owned`) with a pointer to promoting the todo. The schema
migration rebuilds `tickets` with foreign keys off, since the drop would otherwise cascade into
comments and history. A dry run against the live board found imbatranimOS's five open todos.
163 tests; not deployed. The board has to be deployed before the next sync, or it drops the
todos ([status.md](wiki/status.md)).

## [2026-11-03] done | Brief 07, a nested corpus names itself

[Brief 07](briefs/done/07-a-nested-corpus-names-itself.md), `4082bac`. Sync finds projects up to
three folders deep, looking into projects as well as plain folders, and names one by its
`corpus/board-name` when it has one; a name a key can't hold stops the run. Commands that infer
the project read the nearest corpus's `board-name`, and `create` finds the brief in that corpus.
A dry run finds 25 projects, churchix and scoala-ramna-theme among them, and presentation-sites
under its own name. 170 tests; the sync that files them is the owner's, after the deploy.

## [2026-11-06] research | Agent runs on the board, from HyperAgent

The owner asked whether HyperAgent has anything for the board's style or for
managing agents. [research-agent-runs.md](wiki/research-agent-runs.md) holds
the evidence from the five-agent run of 2026-11-05 (sync closed a ticket
mid-run, stopped agents left tickets In Progress and a dev server running,
the hand-backs lived in chat), the four HyperAgents and the pattern each
offers, and the ranking. Brief 08 (a ticket knows the run that works it) is
the first step; two todos, `a-run-lists-what-it-holds` and
`the-hand-back-goes-on-the-board`, wait on it. "Run" is in the glossary as
proposed.


## [2026-11-06] research | Agent runs elsewhere; brief 08 and both todos sharpened

The owner asked to dig deeper than HyperAgent.
[research-agent-runs-elsewhere.md](wiki/research-agent-runs-elsewhere.md)
reads beads, Linear's agent sessions, GitHub's Copilot cloud agent,
vibe-kanban, A2A and MCP tasks, SQS, Temporal and Kubernetes Leases, and
Claude Code, OpenHands, SWE-agent, Taskmaster and LangGraph, and judges five
questions against [decisions.md](wiki/decisions.md). Brief 08 now keeps a run
alive by its own board writes, with no heartbeat command and stale after 4
hours by default; it records how a run ended, adds `brief-board runs` and a
guide section for the session that runs agents, and lists five owner
decisions. The todo `the-hand-back-goes-on-the-board` puts questions on the
ticket as a derived badge, with `brief-board questions`, and can go before 08;
`a-run-lists-what-it-holds` has the smallest `hold` and a guide line that
needs no build. No `next` command and no new todo.
[status.md](wiki/status.md) lists brief 08 and the two todos. Ticket
brief-board-08's summary updated.

## [2026-11-06] decision | Brief 08's five calls; the hand-back becomes brief 09

The owner took brief 08's default on all five: a run is stale after 4
hours without a write, liveness comes from the run's own writes (no
`beat`), the revisit note on "The corpus wins; the board is a view",
`release` by whoever stops an agent, and `--author` asked for, not
required. The todo `the-hand-back-goes-on-the-board` was promoted to brief
09 with the derived badge (not a seventh column) and `brief-board
questions`; it needs no run. The todo `a-run-lists-what-it-holds` stays a
todo for `hold` and `drop`; its no-build guide line (long-lived processes
as background tasks, stopped before the end move) joins brief 08's step 8.

## [2026-11-06] research | Hyperagent, the platform the owner meant

The owner said the HyperAgent they meant is hyperagent.com, the hosted agent
platform from the Airtable team (now Hyperagent, Inc.), seen in ThePrimeagen's
promos. [research-hyperagent-platform.md](wiki/research-hyperagent-platform.md)
has what it is, its fleet patterns against briefs 08 and 09, and three ranked
candidates: run duration and tokens on the board, one needs-you list, and a
Discord nudge from just-a-bot. ThePrimeagen's segments could not be found. No
brief or todo written; [research-agent-runs.md](wiki/research-agent-runs.md)
points to the new page.

## [2026-11-06] decision | Briefs 10 and 11 from the hyperagent.com research

The owner picked two of the three candidates: brief 10, a run shows how
long it took (derived from brief 08's times, nothing stored), with a
`Tokens:` report line added to brief 09's guide step; and brief 11, one
derived list of what needs the owner (open questions, Blocked, stale runs,
Ready for test and deploy) as `brief-board needs` and a strip on the board.
The Discord nudge from just-a-bot wasn't picked.

## [2026-11-06] decision | Briefs 10 and 11 decided

A stale run's duration reads as at least start to last heard; the needs-you
list holds open questions, Blocked tickets, stale runs, Ready for test and
Ready for deploy, shown as a strip of counts above the lanes, hidden at all
zeros. All as written.

## [2026-11-06] done | Brief 08, a ticket knows the run that works it

[Brief 08](briefs/done/08-a-ticket-knows-the-run-that-works-it.md),
`44a1222` on the branch `briefs-2026-11-06`. A ticket now records its runs:
any move into In Progress opens one, any move out ends it, every write keeps
it fresh, and after 4 hours with none it reads as stale. `start` passes an
open run to a new author and warns when it was fresh; `release` and `runs`
are new; sync leaves a ticket whose run is fresh and closes one whose run
is stale. The guide puts the end move before the brief goes to `done/` and
has a section for a session that runs other agents.
[decisions.md](wiki/decisions.md) has the revisit note on "The corpus wins";
[glossary.md](wiki/glossary.md) has Run and Stale; [sync.md](wiki/sync.md)
and [status.md](wiki/status.md) are updated. 199 tests. Not deployed: the
server goes first, then the local CLI rebuild.

## [2026-11-06] done | Brief 09, the hand-back goes on the board

[Brief 09](briefs/done/09-the-hand-back-goes-on-the-board.md), `f5d0712`
on the branch `briefs-2026-11-06`. Agents ask the owner with `--question`
on a move, comment or start; each question is numbered on its ticket, the
card counts the open ones in a badge in any column, `brief-board answer`
closes one with the owner's answer, and `brief-board questions` lists the
open ones across projects. The guide asks the end move for four report
lines and questions as `--question`; the controller adds `Tokens:` as a
comment when its runtime reports usage. [glossary.md](wiki/glossary.md)
has Question. 213 tests. Not deployed; it goes with brief 08's deploy.

## [2026-11-06] done | Brief 10, a run shows how long it took

[Brief 10](briefs/done/10-a-run-shows-how-long-it-took.md), `cd173e8` on
the branch `briefs-2026-11-06`. A run's duration is worked out from the
times the board keeps, nothing stored: "running 40m" on an In Progress
card, "took 1h 20m" for a run that ended, and at least start to last heard
for a stale one ("ran ≥ 3h 10m"). One formatter in `shared` serves the
board and the CLI's `show` and `runs`. 218 tests. Not deployed; it goes
with briefs 08 and 09.

## [2026-11-06] done | Brief 11, one list of what needs the owner

[Brief 11](briefs/done/11-one-list-of-what-needs-the-owner.md), `88ffb13`
on the branch `briefs-2026-11-06`. One derived list of what waits on the
owner: open questions, Blocked tickets, stale runs, Ready for test and
Ready for deploy, oldest first in each, from a new read route. `brief-board
needs` prints it; a strip above the lanes counts each kind and narrows the
board to one at a click, and hides when nothing waits. The guide tells a
session that runs agents to show `needs` first at a hand-back. Briefs 08 to
11 are all built on that branch, 229 tests, and go out in one deploy: the
server first, then the local CLI rebuild.

## [2026-11-06] todo | Brief 12: a run lists what it holds

Promoted from the todo at the owner's ask: `hold` and `drop` on a run's
ports, pids, containers and paths, a warning (never a lock) on a clash, and
the leftovers printed and kept when the run ends or is released. Built after
brief 08, deployed with it if 08-11 aren't live yet.

## [2026-11-06] done | Brief 12, a run lists what it holds

[Brief 12](briefs/done/12-a-run-lists-what-it-holds.md), `b4aafc0` on the
branch `brief-12-2026-11-06`. `brief-board hold <ticket>
port|pid|container|path <value>` and `drop` record what a run started that
outlives a command, in a `holds` table keyed by run. A hold on what another
open run holds warns and goes ahead. The end move and `release` print what
the run still held, and the ended run keeps it as its leftovers; `show` and
`runs` list holds. Two guide lines: hold what outlives a command and drop it
when you stop it, and a release's holds are what to clean up.
[glossary.md](wiki/glossary.md) has Hold and Leftover. 243 tests. Not
deployed; it goes out with briefs 08 to 11, the server first, then the local
CLI rebuild.

## [2026-11-06] todo | Brief 13: @fastify/static to 10.1.9, not before 2026-11-18

Filed with Wicket's brief 09 for the same bump, at the owner's ask: the fix
came out on 2026-11-04 and waits until 2026-11-18, and the build waits for
the deploy of briefs 08-12, since a typecheck here rebuilds the CLI every
agent uses.

## [2026-11-07] done | Brief 13, @fastify/static at 10.1.10

[Brief 13](briefs/done/13-fastify-static-moves-to-10-1-9.md), `aa9e921`, built at the
owner's ask on 2026-11-07, before its 2026-11-18 date. `@fastify/static`
10.1.10 (the current 10.1.x) pinned in `server/package.json`; `glob` 14.0.4
in the lockfile, and GHSA-3g3m-2fjr-6pw4 no longer in `npm audit`. The
audit's other findings are new since 2026-11-06 and were left: `zod`
(high, direct), `fast-uri` (moderate, under Fastify), `minimatch` (moderate,
dev only, through eslint). 243 tests, typecheck and lint pass; the built
server serves the page. Deploys with briefs 08-12.

## [2026-11-07] done | Brief 14, a blocked brief or todo waits in Backlog

[Brief 14](briefs/done/14-a-blocked-brief-or-todo-waits-in-backlog.md),
`bacab80`, after a grill where the owner took every default: Backlog with a
badge, `brief-board blocked`, off the needs list, the folder named
`blocked/` with Blocked and Blocked by kept apart. Two calls settled there:
an agent whose brief waits mid-run moves the file and releases its run, and
sync treats an In Progress ticket with no open run like a stale one. Sync
reads `briefs/blocked/` and `todos/blocked/`; a ticket keeps its condition
in a new `blocked_by` column (migration 6). Outside the file list: the
Backlog refusal in `app.ts` and its CLI twin, and the stale-run wording in
`web/src/runs.ts`. [sync.md](wiki/sync.md), [glossary.md](wiki/glossary.md)
(Blocked by), [decisions.md](wiki/decisions.md) (one ticket per brief
revisited; Blocked by agreement stands) and [status.md](wiki/status.md)
follow. 270 tests. Not deployed; it goes out with briefs 08-13.

## [2026-11-09] todo | Brief 15: a long cell scrolls and older Done gets a page

[Brief 15](briefs/done/15-a-long-cell-scrolls-and-older-done-gets-a-page.md),
written at the owner's ask: the Done column grows too tall. The 14-day Done
window already exists (`DEFAULT_DONE_DAYS`), but the board went live on
2026-11-03, so all 108 Done cards were inside it (imbatranimOS 32). The brief
caps every cell at about five cards with a scroll and adds an "Older Done" page
behind `GET /api/done`. Its four calls are the writer's defaults; the owner
can change them before the build. It waits for the deploy of briefs 08-14.

## [2026-11-09] done | Brief 15, a long cell scrolls and older Done gets a page

[Brief 15](briefs/done/15-a-long-cell-scrolls-and-older-done-gets-a-page.md),
`d061f22`, built on main once the owner confirmed briefs 08-14 were
deployed; the four owner decisions stood as written. A cell holding more
than five cards gets `.cell-long`, which stops it at 600px (about five Done
cards) and scrolls it inside; one of five or fewer is unchanged. `GET
/api/done` (`tag`, `olderThanDays`) lists Done tickets past the board's
cutoff (strictly before it, where the board keeps at-or-after), by project,
newest first, and the Older Done page at `<base>done` shows them with the
board's detail panel and tag filter, which carries between the two pages.
The header moved to `web/src/TopBar.tsx`, shared by both pages. The Board
UI section of [architecture.md](wiki/architecture.md) went to its own page,
[board-ui.md](wiki/board-ui.md), past the 200-line cap.
[status.md](wiki/status.md) follows and now records 08-14 as deployed.
Found: `scripts/seed-demo.ts` sends no token and gets a 401 (in status.md,
Open). 283 tests. Not deployed.

## [2026-11-10] todo | Briefs 16-19: house style, Base UI conventions, Tailwind, server structure

The owner's calls of 2026-11-09 for every web app (Base UI 1.9.0 everywhere,
whole apps on Tailwind v4, the researched conventions enforced in each repo)
are filed as four briefs, in run order. 16 adopts the house style and the
quality harness: brief-board's lines run wide, so Prettier at 130 changes 681
lines in 35 files (its least churn is 150: 176 lines in 20 files, and the
estate width is open); `erasableSyntaxOnly` finds 9 parameter properties,
`verbatimModuleSyntax` none; 65 non-null `!` are over brief 27's bar of about
20; `npm test` fails on a fresh clone for want of a `pretest` (8 of 15 files
cannot load `shared/dist`); there is no root `CLAUDE.md`. 17 audits Base UI
against rules 1-13: two imports outside a `ui/` folder, a panel with no
`Dialog.Title`, and one hand-built widget (the needs strip). 18 moves the 909
line stylesheet (20 token names, dark by `prefers-color-scheme`) to Tailwind;
five class names are built from data and need whole-string `Record`s, and
`max-[1100px]:` is not the stylesheet's inclusive `max-width: 1100px`. 19
splits `app.ts` (539 lines, all 16 routes) and `store.ts` (685) into feature
folders by `Store`'s call graph, wires the 16 existing response schemas
through the zod provider, and fixes a second zod copy the provider resolves
(4.6.5 beside 4.5.4); no response schema has a transform. No bump brief.
`.planned-roots` gained `.claude`.

## [2026-11-10] revise | Briefs 16-20 follow the owner's grilling

The owner's answers and the technical calls of 2026-11-10 are folded into the
briefs. 16: `house-style` is vendored (a copy with a version header and a
`house-style:sync` script), so no git dependency and no Dockerfile change;
Prettier width 120 instead of 150, at the measured cost of 1,088 lines (11.6%)
in 43 files; `!` is a warning in tests (30 errors in source, 35 warnings in
tests). 17: the needs strip becomes a `RadioGroup` (Q41/Q57: a filter), so
clicking the chosen count no longer clears it and "Show all" does; no
jsdom, since the wrappers hold no logic (Q60); parity is "close enough"
(Q19). 18: token names follow the family (`surface`, `ink`, `accent`, `line`,
`danger`; `--blocked` and `--danger` become one token); a Light / Dark /
System switch, light on a first visit, dark tokens under `data-theme`, kept on
the device (Q18); the 14 px root moves onto `body` (Q44); the six font sizes
become a named scale (Q62). 19: the store stays whole in `server/src/db/store.ts`
(Q54), so features are route groups with no cross-feature imports; the
accounts decorator goes (Q56); the entry rename changes the Dockerfile's `CMD`
and needs no vps-deploy edit (Q1); the error handler keeps the flat body
(Q43). New brief 20, a redesign with Hallmark on the estate board (Q39). No
measurement changed.

## [2026-11-10] done | Brief 21, sprints

[Brief 21](briefs/done/21-sprints.md), built on main in seven commits
(`5b6919d` to `ab7d1ae`), before brief 19 as the brief says; the owner's
decisions 1-14 stood as written. Migration 7 adds a `sprints` table and
`tickets.sprint`: Sprint 1 closes on the migration day with every ticket
Done then, hidden ones too, and Sprint 2 starts with the rest; a fresh board
gets the same two, Sprint 1 empty. The board, older Done, needs, runs and
questions read the active sprint; a closed sprint's ticket is frozen, every
write on it 409 `sprint_closed`. `brief-board sprint`, `sprint start <N>`
(the owner's call, like sync, in the guide) and `list --sprint <n>`; sync
writes only the active sprint's tickets. The header names the active sprint
and a Sprints page lists the closed ones. A decisions entry records the
calls; [decisions.md](wiki/decisions.md) is now at the 200-line cap, so the
next entry needs a split. Walked on a synthetic version-6 scratch board.
311 tests. Not deployed: the migration runs on the live database at the
first start after the owner's deploy, so the SQLite file is backed up first.

## [2026-11-11] done | Brief 16, the house style and the quality harness

[Brief 16](briefs/done/16-the-house-style-and-the-quality-harness.md): the
house-style harness at `house-style-v1.1.0`, vendored in `vendor/house-style/`
with `npm run house-style:sync`. Prettier at width 120 reformatted 50 files
(1,208 lines) in one commit, listed in `.git-blame-ignore-revs`; the esbuild
bundle compare found no difference in 94 files. `verbatimModuleSyntax` and
`erasableSyntaxOnly` on (10 parameter properties became declared fields), the
house ESLint with typed rules, knip, dependency-cruiser (clean), and the two
convention checkers, both `--warn-only`. 33 `!` in source fixed by narrowing,
43 in tests down to 20 warnings. `pretest` builds `shared`. `check` runs in
30 s warm, `check:fast` in 6 s. A root `CLAUDE.md` and `.claude/rules/` carry
the commands and the area rules; the hard rules moved out of this corpus's
CLAUDE.md. `wiki/decisions.md` was split: the CLI, token, deploy, Base UI and
house-style entries are in `wiki/decisions-engineering.md`. Not deployed.

## [2026-11-11] done | Brief 17, Base UI by the conventions

[Brief 17](briefs/done/17-base-ui-by-the-conventions.md): Base UI is imported only under `web/src/components/ui/`.
`Panel` and `PanelTitle` (the detail panel, now with a `Dialog.Title`), `Collapsible` (lanes, and the sprints on the
Sprints page, which the audit missed) and `RadioGroup`, which the needs strip became: one Tab stop, arrow keys, "Show
all" clears. `check-base-ui` strict reads 0 except rule 5 (the stylesheet's place), left for brief 18, so it stays
`--warn-only`. No visible change at 1280 and 390 px, light and dark. Not deployed.

## [2026-11-11] done | Brief 18, the web app to Tailwind

[Brief 18](briefs/done/18-the-web-app-to-tailwind.md): `web/src/styles.css` is gone; the whole web app is Tailwind 4 from
`web/src/styles/index.css`, with the estate's token names, a named type scale, `narrow:` and `phone:` variants that match
the old queries, and `Record`s of whole class strings for the data-driven colours. Light / Dark / System on the account
page, light on a first visit, kept on the device. `check-base-ui` runs strict and `better-tailwindcss` is an error. The
decision "Base UI for the UI's widgets, styled by our own CSS" is revisited in `wiki/decisions-engineering.md`: Tailwind
is in, shadcn stays out. No visible change at 1280 and 390 px or at the breakpoints' edges, light and dark, except the
account page's new theme row. Not deployed.

## [2026-11-11] done | Brief 19, the server in the house code structure

[Brief 19](briefs/done/19-the-server-in-the-code-structure.md): `server/src/` is now `server.ts` (the entry, with
close-with-grace, timeouts and `trustProxy`; the container's `CMD` runs `server/dist/server.js`), `app.ts`, `config.ts`
(the one reader of the environment), `plugins/errors.ts` and `plugins/auth/`, `features/` (health, board, runs,
questions, sprints, tickets, sync) and `db/store.ts`, kept whole. Every one of the 19 routes declares its schemas from
`shared/` through the zod type provider, so the 13 hand `parse()` calls and `keyOf()` are gone. zod is 4.6.7 with one
copy (root `overrides`), which closes the audit's zod finding. `app.test.ts` was split by feature onto
`buildTestApp`, and the accounts decorator is gone. `check-structure` runs strict (41 errors before, 0 after, one
accepted: the `/` redirect). Before and after: 100 replies captured through the real app, 94 identical, 4 with the
same JSON in another key order (`moves`: `endedRun` before `questions`) and 2 with "received null" for "received
undefined" in a missing body's message; no dropped field. Not deployed; docker was not run.

## [2026-11-12] done | Brief 22, tags on existing tickets

[Brief 22](briefs/done/22-tags-on-existing-tickets.md), from the owner's ask of 2026-11-12 ("could you also add tags?"):
`brief-board tag` and `untag` change an existing ticket's tags through a new `POST /api/tickets/:key/tags`, idempotent,
each real change a row in `tag_events` (migration 8) that `show` prints in History. `list --tag` filters, and `create`
without `--tag` now keeps a ticket's tags. A tag change leaves the open run alone. The web app already showed tags and is
unchanged. [wiki/tags.md](wiki/tags.md) holds the taxonomy (one kind per ticket, `skill` added for the skills library,
optional areas), and `scripts/tag-tickets.mjs` plans a kind for each active-sprint ticket, writing only with `--apply`.
Not deployed; the linked global CLI already has the commands.

## [2026-11-12] done | Brief 23, tags reach closed sprints and Backlog

[Brief 23](briefs/done/23-tags-reach-closed-sprints-and-backlog.md), the owner's answer to brief 22's question: a tag
change is the one write a closed sprint's ticket and a Backlog ticket take ("tags are pretty cool to understand how
they were grouped by features"); every other write keeps 409 `sprint_closed` or 400 `sync_owned`. Sync never sets or
clears a tag; a promoted todo's ticket still goes with its tags. Revisits in [wiki/decisions.md](wiki/decisions.md)
(the frozen sprint and the sync-owned Backlog). `scripts/tag-tickets.mjs` covers every sprint and Backlog: 274 tickets
planned on 2026-11-12. Not deployed; ships with brief 22.

## [2026-11-13] decision | Brief 20, the redesign direction approved

The owner approved the redesign direction "The queue and the lanes" on the estate redesign board, with every question on
the board standing as proposed. [Brief 20](briefs/done/20-a-redesign-with-hallmark-on-the-estate-board.md) builds it:
tokens first, then one screen per commit.

## [2026-11-13] done | Brief 20, the redesign "The queue and the lanes"

[Brief 20](briefs/done/20-a-redesign-with-hallmark-on-the-estate-board.md): the approved direction built as a token
change and one commit per screen. The tokens and fonts (Atkinson Hyperlegible, self-hosted), a header with tabs and a
phone bottom bar, Needs you as a queue (still a `RadioGroup` by kind), one sticky status row over lanes that stack
below 1100 px and never scroll sideways, the cards, the detail panel (a bottom sheet under 720 px), Older Done, and
the undrawn Sprints, account, sign-in and gate. Revisits one line of [wiki/board-ui.md](wiki/board-ui.md)
([decisions.md](wiki/decisions.md), "Nothing on the board scrolls sideways"). `web/DESIGN.md` records the result;
Playwright floor specs and `npm run check:contrast` are new. Web-only deploy; no server change.

## [2026-11-19] done | Brief 24, ward-auth 1.1.0 and Link Ward asks for the password

[Brief 24](briefs/done/24-linking-ward-asks-for-the-password.md): both vendored copies moved from 0.7.0 to 1.1.0, rename still off. The account page's Link Ward is a form that asks for the password again and keeps a refusal beside the field. Migration 5 (a username look-alike key) runs at the first boot; the board has no register or rename route, so only the seed meets the look-alike rule. Server and web both change: not deployed, with a backup of the SQLite file first ([sign-in.md](wiki/sign-in.md)).

## [2026-11-20] research | A flow view for the board: not worth it, two small additions are

The owner asked whether a statechart-like view would make the board easier to watch. 394 tickets and 1,268 history events, read through the CLI: 95% of moves follow four arrows, a run takes a median 15 min (In Progress time understates it: some moves were recorded after the work), and the wait is the owner's deploy rollout. No diagram; the web Needs strip could show ages and a sprint summary line could give the medians and the tickets closed by sync. Nothing filed. See [wiki/research-flow-view.md](wiki/research-flow-view.md).

## [2026-11-24] todo | Briefs 25 and 26 from the infra review of 2026-11-24

Filed from the estate's infra review. Brief 25: the image's `deps` stage installs only the server's closure
instead of every workspace (about 73 MB less build cache per cold build on the box), and every base is pinned to
`node:24.22.1-alpine`; ships with `node cli.ts brief-board server`. Brief 26: the owner agreed on 2026-11-24 that
the board may sleep; the CLI gives a call 30 s instead of 2 s so the first call after a sleep waits for the start
instead of reporting the board unreachable. Nothing deploys for 26; the `sleep` setting is vps-deploy's.

## [2026-11-24] done | Brief 26: the CLI gives the board 30 s instead of 2 s, so a sleeping board can wake (Sablier blocking holds the first request); live in the linked CLI, nothing deploys

## [2026-11-24] brief | 25 The image's build stage installs only the server, on a pinned base

Built. `deps` runs `npm ci -w @brief-board/server --include-workspace-root` (327 → 255 MB of `node_modules`;
the `deps` stage image 924 → 857 MB), and every stage is on `node:24.22.1-alpine`. The final image is 209 MB (208
before) and turned healthy on scratch data. Ready for deploy: `node cli.ts brief-board server`. See
[briefs/done/25-the-images-build-stage-installs-only-the-server.md](briefs/done/25-the-images-build-stage-installs-only-the-server.md).

## [2026-11-25] todo | Brief 27: the colour mode is kept under brief-board's own key

Filed from the owner's report that the colour-mode picker acts across apps. brief-board and six other apps on the shared
domain keep the choice under the bare `theme` key; it moves to `brief-board.theme`, carrying the old value over once.
Ships with `node cli.ts brief-board deploy`.

## [2026-11-26] done | Brief 27: the colour mode is kept under brief-board.theme

[Brief 27](briefs/done/27-the-colour-mode-is-kept-under-its-own-key.md): the boot script and the store use
`brief-board.theme` and read the bare `theme` once to carry an old choice over, never writing or deleting it. The
e2e specs seed the new key. Web build only: `node cli.ts brief-board deploy`. The board was not updated because
brief-board was not available in this session.

## [2026-11-30] todo | Briefs 28-29: blocked briefs on their own page; Needs you folds away

Filed from the owner's ask. [Brief 28](briefs/done/28-blocked-briefs-on-a-page-of-their-own.md): tickets whose brief or
todo sits in a `blocked/` folder (18 on the live board, most of Backlog) leave the board for a "Blocked by" page grouped
by condition, as `brief-board blocked` prints them. The owner chose to keep the Blocked status column on the board.
[Brief 29](briefs/done/29-needs-you-folds-away.md): the Needs you head line's chevron folds the rows away, the totals
stay, and the choice is kept under `brief-board.needs-open`. Both are web builds only and can ship in one deploy.

## [2026-11-30] done | Brief 28: blocked briefs on a page of their own

[Brief 28](briefs/done/28-blocked-briefs-on-a-page-of-their-own.md): tickets with a `blockedBy` condition no longer
appear on the board; a "Blocked by" page (tab and bottom bar item) lists them by condition under the CLI's summary
line. `groupBlocked` and `conditionKey` moved to shared, with `blockedSummary`. The API is unchanged and the Blocked
status column stays. Decisions and glossary revisited. Web build only: `node cli.ts brief-board deploy`. The board was
not updated because brief-board was not available in this session.

## [2026-11-30] done | Brief 29: Needs you folds away

[Brief 29](briefs/done/29-needs-you-folds-away.md): the Needs you head line's chevron is now a button that folds the
rows and the phone's "Show all N"; the totals and "Show all" stay and still narrow the board. The choice is kept on the
device under `brief-board.needs-open`, starting open. Web build only; it can ship with brief 28. The board was not
updated because brief-board was not available in this session.

## [2026-12-01] todo | Brief 30: Find the AI tells in brief-board's UI text

Filed from the owner's ask of 2026-12-01 to unslop the UIs, one research brief per project with an interface. It reads the UI text against the unslop skill's patterns, presents the findings in `wiki/ui-text.md`, and puts the proposed changes in a todo for the owner's go. No code changes. See [briefs/done/30-find-the-ai-tells-in-the-ui-text.md](briefs/done/30-find-the-ai-tells-in-the-ui-text.md).

## [2026-12-01] todo | Brief 30 widened to the look

The owner asked for the look as well as the words. The brief now also runs impeccable's detector over the UI source and reads the main screens against its product slop test; a change to an approved look is an Owner call. Its output moves to `wiki/ai-tells.md` and `todos/unslop-the-ui.md`. See [briefs/done/30-find-the-ai-tells-in-the-ui-text.md](briefs/done/30-find-the-ai-tells-in-the-ui-text.md).

## [2026-12-01] done | Brief 30: Find the AI tells in brief-board's text and look

[Brief 30](briefs/done/30-find-the-ai-tells-in-the-ui-text.md): research only. [ai-tells](wiki/ai-tells.md) holds the findings (words: 4 Change, 2 Owner, 17 Keep; look: detector 2 hits on 47 files, 13 judged, all Keep) and [the todo](todos/unslop-the-ui.md) holds the four Change rows for the owner's go. Nothing outside `corpus/` changed.

## [2026-12-05] done | Brief 31: the theme store comes from the vendored theme library

[Brief 31](briefs/done/31-the-theme-store-comes-from-the-vendored-theme-library.md): `web/vendor/theme/` holds theme
1.0.0, `theme.ts` is its store with `{ app: "brief-board", carryOverBareKey: true }`, and the boot script comes from
its Vite plugin instead of `index.html`. Same key, same switch, light on a first visit; the e2e theme test passed
unchanged. The copy is wicket's, as the libraries repository was not reachable; the owner re-vendors to confirm it.
Web build only. The board was not updated because brief-board was not available in this session.

## [2026-12-05] done | Brief 32: Unslop brief-board's UI text

The owner approved the unslop pass on 2026-12-05, each owner call at its recommendation. Four strings changed: Ward's paused sign-in says Ward "isn't answering right now", the linked note drops "from now on", and the two Backlog notes say "while its todo is open" and "while its brief is in blocked/". "carry the tag" and "Showing what it said at" stay. Web build only. See [briefs/done/32-unslop-the-ui.md](briefs/done/32-unslop-the-ui.md).

## [2026-12-11] done | Brief 33: dependency install scripts run only when approved

1ec3129. house-style 1.7.0: `npm ci` fails on an install script `package.json` has not reviewed. root: approved `better-sqlite3@13.0.3`; denied `esbuild`. See [the brief](briefs/done/33-house-style-1-7-0-install-scripts-run-only-when-approved.md).

## [2026-12-12] todo | Brief 34 filed: security updates: Node 24.24.0, SQLite and the request parser

The owner asked for an audit of every dependency, not only npm's, with upgrades where there is a known fault, the end of support or a fix we need. brief-board's image runs a Node two security releases old, and `npm audit` reports 12 findings. [Brief 34](briefs/done/34-security-updates-node-24-24-0-sqlite-and-the-request-parser.md) has the versions, the reasons and the checks. The new versions were only resolved in a copy of the lockfile; nothing was installed or changed here.

## [2026-12-12] todo | Brief 35 filed: Node 26.15.0 and npm 11.21.3

The owner asked to move every repo to Node 26, and npm with it. [Brief 35](briefs/done/35-node-26-15-0-and-npm-11-21-3-in-the-image-and-locally.md) has the files and the versions; it comes after Brief 34. npm 11.21.3 comes with Node 26, and npm 12 waits for Node 27. A trial run in a container passed. No code or version changed here.

## [2026-12-14] done | Brief 34: security updates

Built in 162247e, 3837a78 and 121abe6. house-style 1.9.0, `better-sqlite3` 13.2.0, the request parser and glob/minimatch moved in the lockfile, image Node 24.24.0. `npm audit` 0 (was 12); 414 tests in 36 files. Owner step: deploy `brief-board`, with Brief 35. See [the brief](briefs/done/34-security-updates-node-24-24-0-sqlite-and-the-request-parser.md).

## [2026-12-14] done | Brief 35: Node 26.15.0 and npm 11.21.3

Built in 8422bbb. `.nvmrc`, `engines`, `@types/node` 26.6.12 and the image on Node 26.15.0. `npm ci` and `npm run check` pass on it, 414 tests as before Brief 34's count. Owner step: deploy `brief-board`, with Brief 34. See [the brief](briefs/done/35-node-26-15-0-and-npm-11-21-3-in-the-image-and-locally.md).

## [2026-12-21] done | Brief 36: the sign-in words and the sign-in form come from Ward 1.3.0

Built in 4e55005. ward-auth 1.3.0 vendored in server and web; `messages.ts` is `authMessages("brief-board")`, `LoginPage.tsx` uses `useSignInForm`. One sentence changed: a wrong current password on the account page reads "That isn't your current password.". 414 tests in 36 files. Owner step: `node cli.ts brief-board all` from the vps-deploy checkout. See [the brief](briefs/done/36-the-sign-in-words-and-the-sign-in-form-come-from-ward-1-3-0.md).

## [2026-12-21] done | Brief 37: house-style 1.10.0, the vendored check and fast check

`vendor/house-style/` synced to 1.10.0; `check` and `check:fast` call the vendored runners, and the repo's own `scripts/check.mjs` and `scripts/check-fast.mjs` are gone. The gate's result is unchanged. See [the brief](briefs/done/37-house-style-1-10-0-the-vendored-check-and-fast-check.md).

## [2026-12-22] security | Vite 8.3.8

From 8.3.5. GHSA-p4f5-76q4-ffq7 (critical): a dev server reachable from the network could be made to run code. Only the dev server and the build use Vite, so nothing needs a deploy. `npm run check` and the build pass.

## [2026-12-22] todo | Brief 38 filed: a checked model of tickets and runs, and charts of the main flows

My-personal-skills read this repo for code whose steps can happen in more than one order. What qualifies: tickets and runs. The reading left two suspicions, none run yet. The brief also asks for `docs/user-flows.md` and takes house-style 1.11.0. See [the brief](briefs/done/38-a-checked-model-of-tickets-and-runs.md).

## [2026-12-22] todo | Briefs 39 to 44 filed: the Rooms page

The owner saw a streamer's pixel-art page of AI agents in office rooms and asked for one here. Research
([research-agent-rooms.md](wiki/research-agent-rooms.md)) showed that a room per agent would leave 12 of 14 empty, so the
grill settled on a room per project, a lounge, and characters that walk between them. The design and its decisions are in
[rooms.md](wiki/rooms.md); Room, Lounge and Visit are in the glossary. Brief 39 draws one room and waits for the
owner's yes. The page goes live with 41. Brief 81 in my-personal-skills makes the skills report visits after 42. No code
changed.

## [2026-12-22] todo | Brief 45 filed: an improvements sweep

Agents read this repo on 2026-12-22 for faults, dead code and structure, and each finding was read again in the code
before it became a brief. Nothing was built.

- [Brief 45](briefs/done/45-create-finds-a-brief-that-is-blocked.md), create finds a brief that is blocked: the CLI's
  `create` looked in three of the four brief folders.

## [2026-12-22] maintenance | The guard reads the matched route

`guardedPath` in `server/src/plugins/auth/index.ts` answers with the route the server matched when that route is under `/api` or `/auth`, and with the request's own path otherwise. The session guard, the read-only rule and the 401 in the API's shape all ask it. 419 tests, up from 414. Owner step: `node cli.ts brief-board all` from vps-deploy; `all` because the page of 2026-12-21 waits for a deploy too.

## [2026-12-23] done | Brief 45: create finds a brief that is blocked

`brief-board create` looks in all four brief folders, by the list the sync uses. Before, it refused a brief in `blocked/` with "no brief numbered N". Live in the linked CLI, nothing to deploy. See [the brief](briefs/done/45-create-finds-a-brief-that-is-blocked.md).

## [2026-12-23] done | Brief 38: a checked model of tickets and runs, and charts of the main flows

house-style 1.11.2 (the newest tag; the brief names 1.11.0), with no new finding. The skill `verify-runs` holds the model: 13 configs, half a minute. Two rules hold: one open run at most, and a sync never takes a live one. Both suspicions are true, and the third fault came out beside them. Each is replayed as an expected failure in `server/src/db/runs.replay.test.ts` and has a brief: [46](briefs/done/46-a-session-without-a-name-gets-its-own.md), two sessions without a name look like one; [47](briefs/done/47-a-move-ends-only-the-run-it-means.md), a move or a release ends another session's run; [48](briefs/done/48-a-session-that-lost-its-run-is-told.md), a session that lost its run isn't told. `check-models.mjs` is in `check:conventions`. Five charts in `docs/user-flows.md`. No product code changed. See [the brief](briefs/done/38-a-checked-model-of-tickets-and-runs.md).

## [2026-12-23] done | Brief 46: a session without a name gets one of its own

A session that passes no name writes as `agent-` and the first four characters of its session's id, so a second session's `start` warns about the first. Live in the linked CLI, nothing to deploy. `verify-runs` has one finding less; its old code stays as `old-takeover`. The CLI's tests that compare times have a minute's margin for a clock that steps back. See [the brief](briefs/done/46-a-session-without-a-name-gets-its-own.md).

## [2026-12-23] done | Brief 47: a move ends only the run it means

A move or a release that would end another's run is refused with a 409, `run_of_another`, fresh or stale, until `--of <name>` names the run's author. `start` still takes any run over. This revisits "a run is a record, never a lock" in [decisions.md](wiki/decisions.md). The guide's release is `--of <agent>` now. The CLI is live and the old board ignores `of`. Owner step: `node cli.ts brief-board server` from the vps-deploy checkout. See [the brief](briefs/done/47-a-move-ends-only-the-run-it-means.md).

## [2026-12-23] done | Brief 48: a session that lost its run is told by its next command

`comment`, `hold` and `drop` warn on stderr when the open run is another's, a comment also when none is open, and `start` and `move` when the last run was released. `start` names a stale run it takes over. The exit code stays 0. A comment's answer has the ticket now, its run as it was last heard before the comment. All five rules of `verify-runs` hold, and no finding is open. Owner step: `node cli.ts brief-board server` from the vps-deploy checkout, with 47. See [the brief](briefs/done/48-a-session-that-lost-its-run-is-told.md).

## [2026-12-23] todo | Briefs 49 to 51 filed: the third improvements sweep

This repo was read and run on made-up data, and each finding was checked again in the code before it became a brief.
Nothing was built.

- [Brief 49](briefs/done/49-a-board-that-is-down-exits-3.md), A board that is down exits 3, whatever answers for it: a
  502 or 530 page from a proxy now reads as "the board isn't reachable", so an agent carries on without the board.
- [Brief 50](briefs/done/50-an-answered-question-leaves-the-queue.md), An answered question leaves the queue: "Needs
  you" no longer keeps answered questions on the page until a reload, and a long path no longer runs out of its
  column.
- [Brief 51](briefs/done/51-a-hand-back-keeps-its-lines.md), drawn first and approved the same day, A hand-back keeps its lines on
  the ticket: a comment's line breaks show on the ticket, so deploy commands stand one per line.

## [2026-12-23] unblocked | Brief 51: the drawing is approved

The owner saw the ticket panel today and as proposed on the design board and said: "every comment keeps its lines, as
drawn". The pictures and their README are in `design/51-a-hand-back-keeps-its-lines/`.
[Brief 51](briefs/done/51-a-hand-back-keeps-its-lines.md) moved from `blocked/` to `todo/` and names the drawing.


## [2026-12-24] done | Brief 49: a board that is down exits 3

A proxy's page for a stopped board, a reply cut off or stalled halfway and a 200 that is no JSON object now count as
unreachable: one line, exit 3. The board's own 500 stays exit 2 with its message. Live once `npx tsc -b` runs in the
linked checkout; nothing to deploy. [Brief 49](briefs/done/49-a-board-that-is-down-exits-3.md).

## [2026-12-24] done | Brief 50: an answered question leaves the queue

Two open questions on one ticket gave two rows the same key, so answered rows stayed on screen until a reload. The key
now holds the reason, and long words wrap inside the row. Web-only deploy, the owner's.
[Brief 50](briefs/done/50-an-answered-question-leaves-the-queue.md).

## [2026-12-24] done | Brief 51: a hand-back keeps its lines on the ticket

A comment's line breaks now show in the ticket panel, so the four report lines and two deploy commands stand one per
line. Summaries, questions and answers are as before. Web-only deploy, the owner's.
[Brief 51](briefs/done/51-a-hand-back-keeps-its-lines.md).

## [2026-12-24] todo | What the down-board, queue and lines briefs left

Six items, among them a reply from another service that still passes as the board.
[Todo](todos/what-the-down-board-queue-and-lines-briefs-left.md).

## [2026-12-24] done | Dependencies: semver moves past its advisory

From the estate's dependency audit of 2026-12-22. `semver` 6.3.1 to 6.3.2 and 7.8.5 to 7.8.6 (GHSA-rfgr-cjwv-66j6, slow
range parsing), in the lockfile only. The 7.x copy is under `fastify`, which compares plugin versions with it, not outside
input, so it ships with the next deploy. The other one is under a lint plugin's Babel. The gate and the build pass.

## [2026-12-24] todo | Briefs 52 to 55 filed: the open todos become briefs

The owner had the Backlog's open todos read on 2026-12-24 and asked for every item to be built, with two rules: stored
data stays as it is, and a person sees no difference without an approved drawing. Each item was checked again in the
code before it became a brief. Nothing was built.

- [Brief 52](briefs/done/52-only-the-boards-own-reply-counts-as-the-board.md), Only the board's own reply counts as
  the board: a 200 from another service at the board's address counts as a board that can't be reached, exit 3, and no
  longer as a fault of the command.
- [Brief 53](briefs/done/53-a-test-holds-that-the-panel-keeps-a-comments-lines.md), A test holds that the panel keeps
  a comment's lines: the gate fails when the ticket's panel stops keeping the lines of a comment.
- [Brief 54](briefs/done/54-quotes-and-lists-in-a-comment-look-as-they-did.md), Quotes and lists in a comment look as
  they did: only a comment's own paragraphs keep their line breaks, and quotes and lists look as before, as the
  drawing of brief 51 says.
- [Brief 55](briefs/done/55-housekeeping-two-full-wiki-pages-get-room.md), Housekeeping: two full wiki pages get room:
  the server has its own wiki page and so do the briefs built before December, and the two full pages have room again.

## [2026-12-25] maintenance | ward-auth 1.4.0

`server/vendor/ward/` and `web/vendor/ward/` hold ward-auth 1.4.0, byte for byte the libraries repository's copy. No
code of the board changed. The guard keeps its own `guardedPath`, which answers 401 for an unknown API path also when
the page is served at `/` ([sign-in.md](wiki/sign-in.md)). A session answer that isn't JSON, such as a proxy's own page,
shows "brief-board can't be reached" with Try again. It deploys with the next change.

## [2026-12-25] done | Brief 55: two full wiki pages get room

`architecture.md` and `status.md` were at the corpus check's limit of 200 lines. The section on the server is now
[server.md](wiki/server.md), and the paragraphs on briefs 08 to 31 are [built-briefs.md](wiki/built-briefs.md), word for
word. Nothing to deploy. [Brief 55](briefs/done/55-housekeeping-two-full-wiki-pages-get-room.md).

## [2026-12-25] done | Brief 52: only the board's own reply counts as the board

A 200 with some other service's JSON object is now a board that can't be reached: one line, exit 3. Each call names one
field that its reply always has. Before, a comment sent to such a service printed "comment added" and was lost. Live once
the CLI is rebuilt; nothing to deploy.
[Brief 52](briefs/done/52-only-the-boards-own-reply-counts-as-the-board.md).

## [2026-12-25] done | Brief 53: a test holds that the panel keeps a comment's lines

One comment of the ticket's panel is a component of its own, `TicketComment`, and a unit test fails when it stops
keeping the lines its author broke. No difference on the screen, nothing to deploy.
[Brief 53](briefs/done/53-a-test-holds-that-the-panel-keeps-a-comments-lines.md).

## [2026-12-25] done | Brief 54: quotes and lists in a comment look as they did

Only a comment's own paragraphs keep their line breaks. A quote and a list with blank lines join their hand-wrapped lines
again, as the drawing of brief 51 says. Web-only deploy, the owner's.
[Brief 54](briefs/done/54-quotes-and-lists-in-a-comment-look-as-they-did.md).

## [2026-12-26] built, waits for the owner | Brief 39: one finished room, day and night

The Rooms page's first room is drawn: game-engine's, with an arcade cabinet and the builder, who walks in, hammers,
sleeps and leaves. The art is text grids in `web/src/rooms/art/`; `npm run bake:rooms` makes the day and the night sheet,
8.3 KB together, and refuses art that breaks the rules in [rooms.md](wiki/rooms.md). The sample page is
[design/rooms/](../design/rooms/README.md). The board itself doesn't change and nothing is deployed. The brief stays in
`todo/` until the owner has judged the page on the phone and read the frame rate with "29 rooms" on.
[Brief 39](briefs/done/39-one-finished-room-day-and-night.md).

## [2026-12-26] done | Brief 39 approved: the sample room is the look

The owner took the recommended answers on the sample page: the room by day and by night, the builder and the map with
29 rooms. No frame rate was read on the phone, so briefs 40 and 41 look at it on the real page. Briefs 40 to 44 are
free to build.

## [2026-12-26] done | Brief 40: the Rooms page, a map of every project

`<base>rooms` has a map that is dragged and zoomed, with a room for every project of the active sprint. A room's label says
who works there or which run ended last, and a list beside the map says the same for the keyboard and screen readers. The
rooms are empty, and nothing links to the page until brief 41. New in `web/`: `react-zoom-pan-pinch` 4.4.0. How the page
works: [rooms.md](wiki/rooms.md), "The page". It goes live with brief 41's deploy.
[Brief 40](briefs/done/40-the-rooms-page-a-map-of-every-project.md).

## [2026-12-26] part 1 built | Brief 41: the cast and the lounge are drawn

The 14 agents and the helper are drawn as looks over the builder's body, with frames to sit, drink and read, and the
lounge has its room, 14 desks, a sofa and a cat. The page doesn't show them yet: who stands where, the walks and the tab
are part 2, so the brief stays in `todo/`. Nothing to deploy.
[Brief 41](briefs/done/41-the-lounge-and-the-first-two-characters.md), "Part 1, built".

## [2026-12-26] built, ready for the web-only deploy | Brief 41: the lounge and the first two characters

The Rooms page is alive: whoever starts a run gets up in the lounge, walks to the project's room and works there, and goes
home when the run ends. The lounge has the 14 agents at their desks, the list says what each one's label says, and "Pause
motion" stops it all. The way in is a "Rooms" tab, and on a phone a door icon in the header. Below 1400 px the header's
tabs stand closer together to make room. How the walks work: [rooms.md](wiki/rooms.md), "Who is on it, and how they walk".
[Brief 41](briefs/done/41-the-lounge-and-the-first-two-characters.md).

## [2026-12-26] built, ready for the full deploy | Brief 42: visits, an agent on a ticket without a run

`brief-board visit <ticket> <agent>` and `leave` report an auditor or a judge that works on a ticket and opens no run. It
walks to the project's room on the Rooms page, and `show` and the ticket's panel list it. A visit moves nothing, and an
hour without a `leave` makes it stale. The database gets a table `visits` (migration 9), so this deploy is the full one,
`brief-board all`. Names over the figures no longer cover each other. How visits work: [server.md](wiki/server.md) and
[rooms.md](wiki/rooms.md). The art's section of `rooms.md` is a page now, [rooms-art.md](wiki/rooms-art.md).
[Brief 42](briefs/done/42-visits-an-agent-on-a-ticket-without-a-run.md).

## [2026-12-26] part 1 built | Brief 44: fourteen projects get an object of their own

Batches 1 and 2 are drawn: from prism-rust's glass prism to almanac's calendar on its easel, 14 objects stand where the
crate stood. One table, `OBJECTS`, says whose room shows which. Nine of them have a part that moves while somebody awake
works there, and it lies still under reduced motion and while motion is paused. No place around the object moved: every
object is drawn to fit between the two figures who work behind it, and a test holds that. How to add one:
[rooms-art.md](wiki/rooms-art.md). Batches 3 and 4 are part 2, so the brief stays in `todo/`. A web-only deploy shows them.
[Brief 44](briefs/done/44-each-project-gets-its-own-object.md), "Part 1, built".

## [2026-12-26] built, ready for the web-only deploy | Brief 44: every project has an object of its own

Batches 3 and 4 are drawn: a vault door, a ticket counter, a jukebox, a market stall, a model house, a blackboard, a lunar
rover, a film projector, a vending machine, a flip chart, a lectern, a cork board, a globe and a bell. With part 1 that is
all 28 and the cabinet; a project that isn't in the table still shows the crate. The plant no longer stands behind the
object, and the calendar's page is as light at night as other paper. The README's picture of the Rooms page shows objects
now. What was learned while drawing: [rooms-art.md](wiki/rooms-art.md), "How to add an object".
[Brief 44](briefs/done/44-each-project-gets-its-own-object.md).

## [2026-12-26] built, ready for the deploy | Brief 43: every agent has a gesture

The other twelve agents do their own job at a project's object: the director points with the plan open, the critic leans in
with the glass, the capturer takes a picture with a soft flash, the reviewer dusts. Each moves for less than two seconds and
rests, and holds its first picture under reduced motion and while motion is paused. The judge's score card is blank, because
the board knows no score. Two of the plant's four places moved, since a plant covered part of whoever worked at the fourth
place in seven rooms. How to add one: [rooms-art.md](wiki/rooms-art.md), "How to add a gesture".
[Brief 43](briefs/done/43-the-other-agents-get-their-gestures.md).

## [2026-12-27] brief | Brief 56 filed: the header is the same on every page

The owner asked for a header that doesn't change its layout from page to page. Each page hands the header a different
set of items today, and a missing one takes no room, so the tabs slide. Two orders were sketched and measured on a
throwaway board, and both hold every item still at 1440, 1000 and 390 px. The brief waits for the owner's pick on the
design board. [Brief 56](briefs/done/56-the-header-is-the-same-on-every-page.md).

## [2026-12-27] decision | Brief 56: the owner picked order B

The owner saw both orders on the design board and picked B, the pages right after the name. The drawing is in
[design/56-the-header-is-the-same-on-every-page/](../design/56-the-header-is-the-same-on-every-page/README.md), with the
sketch as a patch. [Brief 56](briefs/done/56-the-header-is-the-same-on-every-page.md) is free to build.

## [2026-12-27] built, ready for the full deploy | Brief 56: the header is the same on every page

One header stands above all six signed-in pages, Account too, and nothing in it moves when the page changes: the name, the
tabs, the tag filter where a page filters, the sprint, the blocked count, the clock, the account. The sprint and the count
come from a new route, `GET /api/header`, and stay on the screen from page to page. Account lost its link back. The row
folds by the header's own width, because a desktop scrollbar takes 15 px that the full row needs. How it works:
[board-ui.md](wiki/board-ui.md), "The header".
[Brief 56](briefs/done/56-the-header-is-the-same-on-every-page.md).

## [2026-12-29] todo | Briefs 57 to 61 filed: trades, a walk from room to room, joined rooms

The owner asked for rooms joined by hallways or wall to wall, for a figure that walks from one room to the next, and
for the typical gestures of each agent's trade, drawn in a library that the session-panel mod and Oriel can use too.
Researched in [research-rooms-trades-and-ways.md](wiki/research-rooms-trades-and-ways.md); the library is researched
in my-personal-skills, where its tasks 159 to 162 are. Nothing was built.

- [Brief 57](briefs/done/57-a-figure-walks-straight-to-its-next-room.md): work that ends in one room and begins in
  another in the same answer is one figure's walk. Today the old figure goes home and a new one comes.
- [Brief 58](briefs/done/58-the-cast-comes-from-the-sprites-library.md): the people are vendored from the `sprites`
  library, and the two sheets stay the same to the byte.
- [Brief 59](briefs/done/59-a-figure-at-work-plays-its-trade.md): a figure plays the scenes of its trade, raises a
  hand while its ticket has an open question, and cheers once when its run ends by a move. It waits for the owner's yes
  to the sample of task 160.
- [Brief 60](briefs/blocked/60-the-rooms-are-joined.md) waits for the owner's yes to its drawing: hallways, or wall
  to wall.
- [Brief 61](briefs/done/61-three-more-characters-in-the-lounge.md): desks for `brief-writer`, `code-finder` and a
  researcher.

Open with the owner: how long a figure may wait in a room after its work has ended. No brief covers it yet.

## [2026-12-29] built, ready for the web-only deploy | Brief 57: a figure walks straight to its next room

Work that ends in one room of the Rooms page and work of the same character that begins in another, in one answer of the
board, are one figure's walk, under the new run's name. Before, the old figure went home and another one came out of the
lounge's door. A figure on its way out turns to new work too, and helpers never take over from each other. The rule is one
more search in `take`; [rooms.md](wiki/rooms.md), "Who is on it, and how they walk", has it.
[Brief 57](briefs/done/57-a-figure-walks-straight-to-its-next-room.md).

## [2026-12-29] built, nothing to deploy | Brief 58: the cast comes from the sprites library

The people of the Rooms page, their palette and the bake's checks are read from the `sprites` library 1.0.0, vendored in
`web/vendor/sprites/`, and the board's own files of them are gone. The rooms and the objects stay here. Both sheets and
the frame table are the same to the byte. A new look or pose is now drawn in the library:
[rooms-art.md](wiki/rooms-art.md). [Brief 58](briefs/done/58-the-cast-comes-from-the-sprites-library.md).

## [2026-12-30] todo | Briefs 62 to 68 filed: a room shows what its project does

The owner asked that each room of the Rooms page be dressed for what its project does: gatehouse as the gate at the
edge of the map with two halls, for the sites anyone can open and the ones that ask for a sign-in, prism-rust as a room
of blocks, scoala-ramna-theme as a classroom. [room-themes.md](wiki/room-themes.md) has a theme for each of the 29
projects, picked from their READMEs, and what a decor is: a floor, one piece on a wall, two things and a light, around
the project's object, with no new colour. The art is our own, and no game's or product's picture, figure, mark or name
is copied. Nothing was built, and every brief waits for the owner's yes to its drawing.

- [Brief 62](briefs/blocked/62-a-room-shows-what-its-project-does.md): the way to give a room a decor, and the three
  sample rooms. The owner judges the look on these.
- [Brief 63](briefs/blocked/63-the-rooms-of-books-and-papers.md),
  [64](briefs/blocked/64-the-rooms-of-the-other-apps.md),
  [65](briefs/blocked/65-the-rooms-of-the-websites-and-the-thesis.md),
  [66](briefs/blocked/66-the-rooms-of-the-games-and-the-desktop.md) and
  [67](briefs/blocked/67-the-rooms-of-the-platform.md): the other 26 rooms, in five groups, built one after another.
- [Brief 68](briefs/blocked/68-the-gate-stands-at-the-edge-of-the-map.md): the gate at the front edge and its two
  halls, after brief 60.

## [2026-12-30] decision | Brief 59: the owner said yes to the sample of the trades

The sample of my-personal-skills task 160 was approved on the design board, with one change: the sketcher's "swatch"
scene is drawn again as a hand-held palette, in `sprites` 1.2.0. So
[brief 59](briefs/done/59-a-figure-at-work-plays-its-trade.md) is in To Do and builds on 1.2.0, after task 161.

## [2026-12-30] built, ready for the web-only deploy | Brief 59: a figure at work plays its trade, asks and cheers

A figure at work on the Rooms page plays the scenes of its trade in one loop, with thoughts and rests between them. Two things it
does are facts: a raised hand while its ticket has an open question, which the label and the list say too, and a cheer when its run
ends by a move. The scenes come from `sprites` 1.2.0, on a second pair of sheets that the page asks for after its first paint; the
first pair is the same to the byte. [rooms.md](wiki/rooms.md), "At work", has the rules, [rooms-art.md](wiki/rooms-art.md) the
sheets. [Brief 59](briefs/done/59-a-figure-at-work-plays-its-trade.md).

## [2026-12-30] built, ready for the web-only deploy | Brief 61: three more characters in the lounge

The lounge has 17 desks: `brief-writer`, `code-finder` and `researcher` sit beside the 14, and a visit under one of these
names is drawn as that character instead of the helper. Nobody reports `researcher` yet, so its desk says "Never
reported". The lounge's size, the sofa, the cat and the door are as they were.
[Brief 61](briefs/done/61-three-more-characters-in-the-lounge.md).

## [2026-12-31] maintenance | mise.toml beside .nvmrc

`mise.toml` names Node 26.15.0 beside `.nvmrc`, because mise doesn't read that file by itself. `mise install` and
`nvm install` now give the same Node, and a change of the version changes both files.
