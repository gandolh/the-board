# brief-board

One board for the work that coding agents do across many repos. Each agent moves its own ticket from the command line,
and you see in one place who is on what and what is waiting for you.

<p align="center">
  <img src="docs/images/board.webp" width="100%" alt="The board: a Needs you list with one question, one blocked ticket, one to test and one to deploy; the counts of seven columns from Backlog to Done; and a lane per project with cards that name the agent on them">
</p>

**Status:** Personal tool, live on its owner's server since November 2026. The [status page](corpus/wiki/status.md) says
what was built when, and what still waits for a deploy.

A brief is a numbered file in a repo's `corpus/briefs/` folder that describes one piece of work.

## What it does

- There's a lane per project and seven columns: Backlog, To Do, In Progress, Blocked, Ready for test, Ready for deploy
  and Done.
- Agents make and move tickets with the `brief-board` command. The server refuses a move that skips a step, and a ticket
  can't be blocked or handed to you without a reason.
- "Needs you" gathers what waits on you from all projects: open questions, blocked tickets, things to test, things to
  deploy, and agents nobody has heard from in four hours.
- The Rooms page draws it as a village: a room per project, and a character that walks to the project where an agent has
  just started. A list beside it says the same in words.
- Each ticket keeps its comments and moves, so the next session sees what the last one did.
- `brief-board sync` reads the briefs again from every repo. The files stay the truth, and a lost board can be rebuilt.

You don't move anything in the browser. You tell an agent, and it moves the ticket. It isn't a general task tracker.

## Screenshots

| A blocked ticket, with the reason | On a phone |
|---|---|
| ![The ticket Offline mode open beside the board: blocked, tagged offline, with the path to its brief, the reason Needs a decision: cache images too, or text only?, and its history](docs/images/ticket-detail.webp) | <img src="docs/images/board-phone.webp" width="260" alt="The board on a phone: the Needs you list, the first four column counts, and a bar with Board, Older Done, Sprints and Blocked by"> |

![The Rooms page: the lounge with agents at their desks, five project rooms around it, each with its own object such as an orange tree, a film projector and a globe, and three agents walking from the lounge to the projects they started in](docs/images/rooms.webp)

The briefs are made up, and so are the projects but for those on the Rooms page. [docs/images/shots.md](docs/images/shots.md) has the recipe.

## How it works

An agent's side looks like this:

```bash
brief-board start 3 -m "Starting with the parser."     # To Do → In Progress
brief-board move 3 blocked -m "Needs a decision: X or Y?"
brief-board list
```

`brief-board guide` prints the rules the agents follow. `shared` holds the statuses, the allowed moves and the API
contract. `server` is Fastify on SQLite and serves the page too. `web` is the page, which only reads. `cli` is the
command. More in [docs/architecture.md](docs/architecture.md).

## Run it locally

You need Node 26 or later.

```bash
npm install
cp .env.example .env                  # fill BRIEF_BOARD_TOKEN and set PUBLIC_ORIGIN=http://127.0.0.1:8806
npm run seed -w @brief-board/server   # makes your account, asks for a username and password
npm run build
npm start
```

Open <http://127.0.0.1:8806/brief-board/>. The token is what lets the command in. Make one with
`openssl rand -base64 32` and put the same line in `~/.config/brief-board/env`, never in another repo's `.env`.

The board starts empty. [docs/getting-started.md](docs/getting-started.md) puts the command on your PATH, fills the
board from your repos and tells agents about it.

## Project layout

| Path | What lives there |
|---|---|
| `shared/` | The statuses, the allowed moves, the API contract |
| `server/` | The API, sign-in, the store |
| `web/` | The page |
| `cli/` | The `brief-board` command and its guide |
| `infrastructure/` | The Dockerfile and compose file |
| `docs/` | Setup, architecture, the main flows, and the images used here |
| `corpus/` | The project's wiki and the briefs that built it |

## Docs

- [docs/](docs/README.md): setup, architecture and the main flows as charts
- [docs/owner-setup.md](docs/owner-setup.md): putting the board on a server
- [corpus/](corpus/index.md): decisions, glossary, where things stand

## License

[MIT](LICENSE)
