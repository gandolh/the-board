---
summary: The board's vocabulary. Ticket vs brief vs todo, project, lane, project tag and tag, a tag's kind and a tag event (2026-11-12), sync, the guide, a run and a stale run, a hold and a leftover, a question, a sprint and an active or closed one (2026-11-10), the Rooms page's room, lounge and visit (2026-12-22, built 2026-12-26), the statuses (Backlog, To Do, In Progress, Blocked, Ready for test, Ready for deploy, Done) and Blocked by, the condition a file in a blocked/ folder waits on, and the messages a move can carry (conclusion, block reason, confirmation, test notes, deploy steps), each with the words they replace.
updated: 2026-12-26
---

# Glossary

## Work items

**Brief**:
A numbered work spec in a project's `corpus/briefs/`. The brief holds the spec,
and the board never does.
_Avoid_: task, spec (for the file itself)

**Todo**:
A captured idea in a project's `corpus/todos/`, prose, not yet a spec. Open
until it is promoted to a brief, dropped or closed.
_Avoid_: backlog item, idea (for the file); "to do" (that is the status)

**Ticket**:
The board's record of one brief, keyed `<project>-<NN>`, or of one open todo,
keyed by project and slug. It holds a summary, a status and comments, and
points at the brief or todo file.
_Avoid_: issue, card (except for the drawing of a ticket in the UI), story, task

**Project**:
A repo directory with a corpus (a `corpus/briefs/`), directly under the
projects directory, one group folder down (`apps/`, `platform/`), or one more
down. Its name is the first half of every ticket key: its own directory name,
never group/name, unless the corpus names itself (churchix,
scoala-ramna-theme).
_Avoid_: repo, workspace

**Lane**:
The row on the board that holds the tickets of one project tag.
_Avoid_: swimlane, board (there is one board)

**Project tag**:
The one tag on a ticket that names its project. It decides the lane and never
changes.
_Avoid_: category, component

**Tag**:
Any other label on a ticket, shown on the card and usable as a filter. Tags
never make lanes. The list is [tags.md](tags.md).
_Avoid_: label, category

**Kind** (of a tag):
The one tag on a ticket that says what the work is (`feature`, `fix`,
`redesign`...), from [tags.md](tags.md). The other tags are areas.
_Avoid_: type, category

**Tag event**:
A tag added to a ticket or taken off it after it was filed, with its author
and time, shown in the ticket's History. Not a status change.
_Avoid_: tag history, label change

**Guide**:
The rules agents follow when they use the board, printed by `brief-board
guide`. Every project's CLAUDE.md points at it instead of copying it.
_Avoid_: instructions, playbook

**Sync**:
Reading every project's `corpus/briefs/` and open `corpus/todos/`, and
correcting the tickets to match.
_Avoid_: import, scan

**Run**:
One agent session working one ticket, from `brief-board start` to its end
move, or to a `release` by whoever stopped the agent. A record on the
ticket, never a lock; it ends `moved`, `released` or `stale`. A move or a
release that would end another's run has to name its author (`--of`).
_Avoid_: claim, lease, job

**Hold**:
A port, pid, container or path that a run declares it started, recorded
with `brief-board hold` and taken off with `drop`. Free text the board
checks against nothing; a record, never a lock.
_Avoid_: lock, lease, reservation, claim

**Leftover**:
A hold still on a run when the run ended. It stays on that run, printed by
the end move or `release` and listed by `show`; the next run starts with
none.
_Avoid_: orphan, dangling resource

**Question**:
Something only the owner can decide, asked on a ticket with `--question`
and numbered per ticket. It stays open, counted in the card's badge in any
column, until someone records the owner's answer with `brief-board answer`.
_Avoid_: blocker, decision for you, open point

**Sprint**:
A numbered stretch of work on the board (1, 2, 3...), with a start date and,
once closed, an end date. Every ticket belongs to exactly one; the board
shows the active sprint's.
_Avoid_: iteration, cycle, milestone, release

**Active** (of a sprint):
The one sprint with no end date. New tickets join it, sync writes only its
tickets, and `brief-board sprint start` closes it and moves every ticket that
is not Done into the next.
_Avoid_: current, open (for a sprint)

**Closed** (of a sprint):
A sprint that has ended: it keeps the tickets that were Done when it closed,
frozen: no write reaches them but a tag change (2026-11-12). Listed on the
Sprints page.
_Avoid_: archived, finished, past; Done (that is a status)

**Stale** (of a run):
An open run with no write on its ticket for longer than the board's
threshold (4 hours by default), worked out when the board is read. The next
write makes it fresh again.
_Avoid_: dead, expired, abandoned

## The Rooms page (agreed 2026-12-22, built 2026-12-26)

**Room**:
The drawing of one project on the Rooms page. Its label carries the facts; its
object is what characters work on.
_Avoid_: office, desk, lane (that is the board's row)

**Lounge**:
The one room that belongs to no project, where characters with no open run or
visit sit.
_Avoid_: lobby, home, idle room

**Visit**:
An agent, other than the run's own, at work on a ticket, reported by the
session that sent it. A record beside the run, never a run or a move. Stale after an hour.
_Avoid_: sub-run, helper run, assignment

## Statuses

**Backlog**:
The first column: one ticket per open todo. The ticket of each brief or todo in
`blocked/` also has this status in the API (since 2026-11-07), but since
2026-11-30 the board draws it only on the Blocked by page. Only sync puts
tickets there and takes them off; no agent starts or moves one. In the API:
`backlog`.
_Avoid_: icebox, ideas

**To Do**, **In Progress**:
Ready to start, being worked by an agent. In the API: `todo`, `in_progress`.

**Blocked**:
A ticket set aside until the owner does something outside the session. An
agent sets it only after the owner agrees. In the API: `blocked`.
_Avoid_: on hold, deferred, waiting; Blocked by (a file's condition, not a status)

**Blocked by**:
The condition a brief in `corpus/briefs/blocked/` or a todo in
`corpus/todos/blocked/` waits on: one short line someone can check, such as
"a stronger machine" or "2026-11-18". Its ticket waits in Backlog and shows on the
board's Blocked by page, not in a column. In the API:
`blockedBy`.
_Avoid_: parked, waiting on; Blocked (that is the status)

**Ready for test**:
Work the agent has finished that the owner needs to try. In the API:
`ready_for_test`.
_Avoid_: in review, QA, testing

**Ready for deploy**:
Finished work that isn't deployed yet. In the API: `ready_for_deploy`.
_Avoid_: staged, pending deploy, shipped

**Done**:
Finished, with nothing left for the owner to test or deploy. In the API:
`done`.
_Avoid_: closed, resolved, complete

## Messages on a transition

**Conclusion**:
An optional message on a move to Done. It says what shipped and anything left
for later.
_Avoid_: outcome note (that is the text added to a done brief)

**Block reason**:
The message an agent must give when it moves a ticket to Blocked. It says what
the owner needs to do or decide.
_Avoid_: blocked comment, blocker

**Test notes**:
The message an agent must give when it moves a ticket to Ready for test. It
says what to try and where.
_Avoid_: QA notes, test plan (that is a corpus test-plans file)

**Deploy steps**:
The message an agent must give when it moves a ticket from In Progress to Ready
for deploy. It lists the exact commands the owner runs.
_Avoid_: deploy notes, release notes

**Confirmation**:
The message an agent must give when it moves a ticket from Blocked to Done. It
says what the owner did and how the agent checked it.
_Avoid_: unblock note, resolution
