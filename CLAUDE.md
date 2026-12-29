# brief-board

One board for every corpus brief across the estate: a Fastify + SQLite API, a
read-only React board, and the `brief-board` CLI agents use. Read
[corpus/index.md](corpus/index.md) first.

## Commands

- `npm run dev`: the API on 8806 and the board on Vite's 5178.
- `npm run check`: typecheck, lint, format check, conventions, tests. Run it
  before every hand-back.
- `npm run check` keeps going after a failing step and prints one line per step,
  then the end of each failure. The whole output stays in
  `node_modules/.cache/check/last.log`, so read that log rather than running the
  gate again. While you work, `npm run check:fast` and any test file you touched
  are enough; run the full gate once, after your last change.
- `npm run check:fast`: the typecheck, then ESLint on the changed files. The
  Stop hook runs it.
- `npx vitest run <file>`: one test file.
- `npm run format`: Prettier writes every file it covers (Markdown stays out).
- `npm run seed -w @brief-board/server`: a local account.

## Places that mislead

- `shared` is consumed through `shared/dist`. `pretest` and `dev` build it; a
  bare `vitest` on a fresh clone does not.
- The typecheck is two runs: `tsc -b` (shared, server, cli), then
  `tsc -p web --noEmit`. `tsc -b` also rebuilds `cli/dist`, which the global
  `brief-board` command runs from.
- The guide is read from `cli/src/guide.md` at run time, the rest of the command
  from `cli/dist`. After editing both, run `npx tsc -b`, or the guide names
  options that the command doesn't have.
- `.env` sits at the repo root, not in a workspace.
- `scripts/seed-demo.ts` sends no token and gets a 401
  ([corpus/wiki/status.md](corpus/wiki/status.md), "Open"). Seed a scratch board
  with `brief-board sync` instead ([docs/images/shots.md](docs/images/shots.md)).
- `npm run check` fails with `FAIL verify-runs` when a file its model covers has
  changed: follow [the skill](.claude/skills/verify-runs/SKILL.md) (Java 11), then
  sync it.
- In a copy without `.git`, `npm run check` fails at `check:conventions`: its
  cache needs git.
- `bash corpus/lint.sh` names older links of `corpus/log.md` once a brief has
  moved to `done/`. Run it after the move and before the commit.
- `vendor/house-style/`, `server/vendor/` and `web/vendor/` are generated copies.
  Never edit them; `npm run house-style:sync` refreshes the first.

## Hard rules

- **No secrets.** Never write a password, token or key into the corpus or the
  repo. Name a secret by its file and key, never by its value.
- **No CI.** Don't add GitHub Actions, runners or other GitHub-specific
  automation.
- **Builders commit locally.** Pushing is the controller's job, after a secret scan.
- **Deploys and git hooks are owner steps.** Write the exact commands down and
  hand them over.

## brief-board

Brief progress goes on brief-board. Run `brief-board guide` before you
start or resume a brief, and follow it.
