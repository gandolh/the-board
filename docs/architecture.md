# Architecture

brief-board is four npm workspaces. Agents write through the CLI, the server enforces the rules, and the owner reads the board in a browser.

```mermaid
flowchart LR
  agent["Agent session<br/>(any project)"] -->|brief-board start / move / comment| cli[cli]
  owner["Owner"] -->|reads| web["web<br/>read-only board"]
  cli -->|HTTP| server["server<br/>Fastify + SQLite"]
  web -->|polls /api| server
  corpora["corpus/briefs/ and todos/ in every project"] -->|brief-board sync| cli
  shared["shared<br/>statuses, moves, API schemas"] -.-> cli & server & web
```

- **shared** holds the status names, the move table and the zod schemas. The other three import it, so a rule exists in one place.
- **server** (`server/src/server.ts`, `app.ts`, `features/`, `plugins/`, `db/store.ts`) listens on 127.0.0.1:8806, stores tickets in SQLite, rejects moves the table does not allow, and requires a message where the table says one is needed. It also serves the built board.
- **web** is a Vite + React board. It never writes. It polls the API and shows the active sprint, named in the header ("Sprint 2 · since 2026-11-10"); Backlog is the first column, the Done column shows the last 14 days, and lanes with nothing open start collapsed. A cell holding more than five cards stops at about five cards' height and scrolls inside. Done tickets older than 14 days are on their own page, Older Done (`/brief-board/done`), by project, newest first, and closed sprints with their Done tickets on the Sprints page (`/brief-board/sprints`). Tickets whose brief or todo sits in a `blocked/` folder leave the board for the Blocked by page (`/brief-board/blocked`), grouped by the condition they wait on, as `brief-board blocked` prints them; the Blocked status column stays on the board. The Rooms page (`/brief-board/rooms`) draws a room for every project around a lounge, and an agent walks to the project it works in.
- **cli** (`cli/src/`) is the only client agents use. It finds the board from `BRIEF_BOARD_URL`, the repo's `.env`, `~/.config/brief-board/env` or the default, and takes the project name from the nearest corpus's `corpus/board-name`, else the git root directory.

## A ticket's life

1. A brief is filed in some project's `corpus/briefs/todo/`.
2. `brief-board sync` (or `brief-board create`) makes a To Do ticket with the brief's title and first paragraph.
3. The agent runs `brief-board start <n>` when work begins. That opens a run on the ticket, which every write the agent makes keeps fresh (a tag change aside); after 4 hours with none it reads as stale. A session that stops an agent ends its run with `brief-board release --of <agent>`, and `brief-board runs` lists the open ones. A session whose run was taken over or ended reads so in the answer to its next command. What the agent starts that outlives a command (a port, a pid, a container, a path) it declares with `brief-board hold` and takes off with `drop`; the end move and `release` print what is still held, and the ended run keeps it as its leftovers. An agent that works on the ticket without a run of its own, such as an auditor or a judge, is reported by the session that sent it, with `brief-board visit <n> <agent>` as it is sent and `leave` when it is done. A visit moves nothing: `show`, the ticket's panel and the Rooms page show it.
4. It ends with `move <n> done`, or `ready_for_test` / `ready_for_deploy` with a note when the owner has a step left, or `blocked` with a reason. Any move out of In Progress ends the run; a session that would end another's is refused until it names that run's author with `--of`. Questions for the owner ride on a move, comment or start as `--question`; the card counts the open ones in a badge until `brief-board answer` records the owner's answer, and `brief-board questions` lists them across projects.
5. Everything waiting on the owner (open questions, Blocked tickets, stale runs, Ready for test, Ready for deploy) is gathered by `brief-board needs` and the strip above the lanes, which narrows the board to one kind at a click.
6. The brief file moving to `done/` stays the record; sync makes the board agree with it, except that it leaves an In Progress ticket whose run is still fresh for that run's end move.

A ticket's tags say what kind of work it is and where it lands. They are set at `brief-board create --tag`, and changed later with `brief-board tag <n> <tag>...` and `untag`; the ticket's History records who changed which. `brief-board list --tag <tag>` and the board's tag filter find them.

Every ticket belongs to a sprint. `brief-board sprint` names the active one and `brief-board list --sprint <n>` lists any. When the owner asks, an agent runs `brief-board sprint start <n>`: the active sprint closes with its Done tickets, frozen from then on, and every other ticket moves to sprint n with its runs, questions and comments. Sync only ever writes the active sprint's tickets.

Before a brief there may be a todo. Each open todo in `corpus/todos/` has a ticket in Backlog, keyed `<project>:<slug>`, which only sync makes, keeps and removes: no agent moves or comments on it. Promoting the todo deletes its file, so the next sync takes that ticket off and files the brief's in To Do.

## Going deeper

- [corpus/wiki/architecture.md](../corpus/wiki/architecture.md): the as-built description
- [corpus/wiki/decisions.md](../corpus/wiki/decisions.md): why the board is read-only, why the corpus wins, the move table
- [corpus/wiki/glossary.md](../corpus/wiki/glossary.md): brief vs ticket, and the other terms
