# brief-board guide

## 1. What the board is
A view of brief progress across every project in ~/projects. Each ticket mirrors
one corpus brief and is keyed <project>-<number>, like atrium-82. The corpus is
the record. Do the corpus-flow steps every time, board or no board: move the
brief to done/, write the log entry, update the wiki.
Backlog belongs to sync. It holds open todos' tickets, keyed <project>:<slug>,
and blocked briefs' tickets: never start, move or comment on one; tag freely.
Promoting the todo, or moving the brief back to briefs/todo/, takes it off.
Every ticket sits in a sprint, and the board shows the active one. A Done
ticket in a closed sprint is frozen: only its tags change. `brief-board sprint`
and `brief-board list --sprint <n>` only read.

Run commands from inside the project's repo. A corpus whose folder name isn't
its board name puts the name alone in corpus/board-name. <ticket> is a key, or
a brief number in this project. Exit codes: 0 done, 1 usage mistake, 2 the
board refused (the output says why), 3 the board is down or refused the token.

## 2. Filing a brief
After you write a brief, put it on the board:
  brief-board create <number> --title "<title>" --summary "<summary>"
Write the summary in two to four sentences for the owner glancing at the board:
what the brief does and why. Add --tag <tag>: one kind (feature, fix, redesign,
base-ui, tailwind, server-structure, harness, deps, tracker, docs, research,
infra, skill), and an area if it helps (web, server, corpus, deploy, security).
Later `brief-board tag <ticket> <tag>...` adds tags, and `untag` takes them off.

## 3. Starting or resuming
If the owner named a ticket, run `brief-board show <ticket>` first and read
every comment before you do anything. Earlier sessions and the owner's answers
are there. Then run `brief-board start <ticket>`. Start opens a run, the
board's record that you work the ticket; each start, comment and move keeps it
fresh, and after 4 hours with none it reads as stale. On a ticket already In
Progress, start records the resume and the run passes to you; a -m is optional.
Start a long-lived process, such as a dev server, as your runtime's background
task, so /tasks shows it with its command line, never with & or nohup. Stop
what you started before your end move.
Hold what you start that outlives a command, and drop it when you stop it:
  brief-board hold|drop <ticket> port|pid|container|path <value>

## 4. Blocking
Ask the owner before you block. Most questions get answered in the session;
answer them there and carry on. Move to Blocked only after the owner agrees to
put the work off to another session:
  brief-board move <ticket> blocked -m "<what the owner must do or decide>"
That is for a step the owner takes. When the owner agrees the work waits on
something outside it instead (a stronger machine, a date), git mv the brief to
corpus/briefs/blocked/ with "**Blocked by:** <condition>" under its title (a
todo goes to corpus/todos/blocked/ with blocked-by: in its frontmatter). Word
the condition like others waiting on the same thing. Then end your run:
  brief-board release <ticket> -m "Blocked by: <condition>"
The next sync puts the ticket in Backlog; `brief-board blocked` lists them all.
When the condition is met, move the file back and delete the line.

## 5. Finishing
Make the end move before you move the brief to done/ and before the commit
that moves it: a sync in between closes the ticket under you. Its message ends
with these four lines; the full report goes in the brief's outcome note.
  Commits: <hashes>
  Checks run: <what passed>
  Checks skipped: <what, and why>
  Owner steps: <the exact commands, or none>
If the move is refused because the run is another's, read the ticket, then
agree with the owner who goes on.
Ask each question for the owner with --question "<question>" on that move,
one flag per question, never as prose in the message. Pick one column:
- The owner needs to try it: move to ready_for_test with test notes. Say what
  to try and where: the URL, the command, which account. Never a password.
- It is finished but needs a deploy: move to ready_for_deploy with deploy
  steps, the exact commands the owner runs. Deploys are an owner step. A
  project that ships to the VPS deploys with `node cli.ts <project> deploy`
  from ~/projects/vps-deploy. A project that never deploys never uses it.
- Otherwise move to done. Optional conclusion: what shipped, what is left.

## 6. When the owner reports back
- "Tested, works": move it to done, or to ready_for_deploy if it needs a deploy.
- "Failed: X" or "The deploy broke X": move it back to in_progress, -m saying X.
- "Deployed": move ready_for_deploy to done.
- On a Blocked ticket, "I did X": start it with -m saying what the owner did,
  or move it to done with a confirmation if nothing is left to do.
- An answer to a question: brief-board answer <ticket> <n> -m "<the answer>".
  `brief-board questions` lists the open ones.

## 7. Running other agents
- At a hand-back, show the owner `brief-board needs` first.
- Give each agent a name to pass as --author on every board command.
- Before a sync the owner asks for, run `brief-board runs` and show the list.
- When your runtime reports an agent's token use, add it to the agent's
  ticket: brief-board comment <ticket> -m "Tokens: <count>". Else leave it out.
- To stop an agent, first ask it to wind down if your runtime lets you message
  it: stop what it started, release its run, hand back. Otherwise stop it and
  release its run yourself; the ticket stays In Progress for the owner:
  brief-board release <ticket> --of <agent> -m "<why, and what it left running: a port, a container>"
  Release prints what the run still held; stop those, or tell the owner.
- To make an agent's end move for it, add --of <agent> to the move.
- Report an agent that works on a ticket but opens no run of its own, such as an
  auditor or a judge, as you send it and when it hands back or you stop it. A
  builder's run says it already, and work without a ticket isn't reported:
  brief-board visit <ticket> <agent type>
  brief-board leave <ticket> <agent type>

## 8. When the board is down
A command printing "the board isn't reachable" or "the board refused the token"
exits 3. Tell the owner once, make no more board calls this session, and carry
on. Moves made while it is down are lost; sync restores what the corpus knows.

## 9. Hard rules
- Never write a path to brief-board into any repo. Repos name the command only.
- Never put a secret in a message. Name a secret by its file and key.
- Don't run `brief-board sync` unless the owner asks.
- Don't run `brief-board sprint start` unless the owner asks. It closes the
  active sprint and moves every ticket that is not Done into the next one,
  and nothing undoes it.
- Don't touch another project's tickets unless the owner asks.

## 10. The moves
Any move not listed is refused. A move marked "required" needs -m "<message>".
{{moves}}
