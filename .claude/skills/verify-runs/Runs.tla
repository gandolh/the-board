-------------------------------- MODULE Runs --------------------------------
(***************************************************************************)
(* One ticket and the runs on it: agent sessions start, write on, move and *)
(* release it from the command line, a sync brings it in line with its     *)
(* brief, and four hours go by. One action is one request, which is one    *)
(* transaction on the server, or one step on the machine the CLI runs on.  *)
(***************************************************************************)
EXTENDS Naturals

CONSTANTS
  Sessions,          \* the agent sessions that may start the ticket
  Named,             \* TRUE: each passes a name of its own (--author or BRIEF_BOARD_AUTHOR).
                     \* FALSE: none does, and the CLI picks one (cli/src/runtime.ts, author)

  \* The code today has these five TRUE.
  WaitsForFreshRun,  \* a sync leaves a ticket whose run was heard within four hours
  MoveEndsRun,       \* a move out of In Progress ends the open run
  OwnDefaultName,    \* a session that passes no name gets one of its own. FALSE: each is "agent"
  EndsOwnRunOnly,    \* a move or a release by another name than the run's is refused, until --of says
                     \* whose run it means to end (Store.runToEnd)
  SaysWhoHolds       \* the answer to every write says so when the open run is not the caller's, or none is open

VARIABLES
  status,  \* tickets.status
  run,     \* the ticket's open run: n of them, whose name it has, stale after four hours without a write
  brief,   \* the folder under corpus/briefs/ that the brief is in
  read,    \* the folder a sync that is under way has read, "none" when no sync is
  \* The rest is only there for the rules.
  began,   \* the sessions that started the ticket at some time
  holder,  \* the session that started last, and so is at work: "nobody" when no run is open
  quiet,   \* TRUE: the holder itself was not heard for four hours
  lost,    \* the sessions whose run was passed on or ended by another, and that no answer told so yet
  wrongEnd,     \* TRUE once a session has ended the run of another
  untold,       \* TRUE once a session that lost its run got an answer that does not say so
  silentTake,   \* TRUE once a session took a run from one that was heard in time, and was not told
  takenInTime   \* TRUE once a sync took the ticket from a holder that was heard in time

vars == <<status, run, brief, read, began, holder, quiet, lost, wrongEnd, untold, silentTake, takenInTime>>
flags == <<wrongEnd, untold, silentTake, takenInTime>>

(* The table in shared/src/moves.ts. *)
Moves == {
  <<"todo", "in_progress">>,
  <<"in_progress", "blocked">>, <<"in_progress", "ready_for_test">>,
  <<"in_progress", "ready_for_deploy">>, <<"in_progress", "done">>,
  <<"blocked", "in_progress">>, <<"blocked", "done">>,
  <<"ready_for_test", "in_progress">>, <<"ready_for_test", "ready_for_deploy">>, <<"ready_for_test", "done">>,
  <<"ready_for_deploy", "in_progress">>, <<"ready_for_deploy", "done">>}

Folders == {"todo", "blocked", "done"}

Name(s) == IF Named \/ OwnDefaultName THEN s ELSE "agent"

NoRun == [n |-> 0, author |-> "", stale |-> FALSE]
Open == run.n > 0
Theirs(s) == Open /\ run.author # Name(s)

(* Store.openNewRun. The unique index on open runs refuses a second one; here n counts it. *)
OpenNewRun(s) == run' = [n |-> run.n + 1, author |-> Name(s), stale |-> FALSE]

(* A write by s on the ticket. Every one freshens the open run, whoever's it is (Store.touchRun). *)
Touch(s) ==
  /\ run' = [run EXCEPT !.stale = FALSE]
  /\ quiet' = (quiet /\ holder # s)

(* Whether the answer to a write by s says that the open run is another's, or that none is open. *)
Says(s) == SaysWhoHolds /\ (~Open \/ Theirs(s))

(* s got an answer. told: it says that the run is not (or was not) its own. *)
Answered(s, told) == untold' = (untold \/ (s \in lost /\ ~told))

Init ==
  /\ status = "todo"
  /\ run = NoRun
  /\ brief = "todo"
  /\ read = "none"
  /\ began = {}
  /\ holder = "nobody"
  /\ quiet = FALSE
  /\ lost = {}
  /\ wrongEnd = FALSE
  /\ untold = FALSE
  /\ silentTake = FALSE
  /\ takenInTime = FALSE

---------------------------------------------------------------------------
(* What a session does: cli/src/commands/, then server/src/features/tickets/routes.ts. *)

(* `brief-board start` on a ticket that is not In Progress: Store.start calls Store.move. The CLI prints the *)
(* column it comes from, so a session that left it In Progress sees that it moved.                            *)
StartFrom(s) ==
  /\ status # "in_progress" /\ <<status, "in_progress">> \in Moves
  /\ OpenNewRun(s)
  /\ status' = "in_progress"
  /\ began' = began \cup {s}
  /\ holder' = s
  /\ quiet' = FALSE
  /\ lost' = lost \ {s}
  /\ UNCHANGED <<brief, read, flags>>

(* `brief-board start` on a ticket In Progress: Store.start opens a run, passes the open one on (passRun) when *)
(* the name differs, or only freshens it. The CLI warns when it took a run, or found the last one released.   *)
Resume(s) ==
  /\ status = "in_progress"
  /\ IF ~Open THEN OpenNewRun(s) ELSE run' = [run EXCEPT !.author = Name(s), !.stale = FALSE]
  /\ LET warned == (Theirs(s) /\ ~run.stale) \/ Says(s)
     IN /\ Answered(s, warned)
        /\ silentTake' = (silentTake \/ (Open /\ holder # s /\ ~quiet /\ ~warned))
  /\ lost' = (IF Open THEN lost \cup {holder} ELSE lost) \ {s}
  /\ began' = began \cup {s}
  /\ holder' = s
  /\ quiet' = FALSE
  /\ UNCHANGED <<status, brief, read, wrongEnd, takenInTime>>

(* `brief-board comment`: the comment route calls Store.addComment and Store.touchRun. "comment added", and a *)
(* warning by commentedLines in cli/src/format.ts.                                                            *)
Comment(s) ==
  /\ s \in began /\ status # "backlog"
  /\ Touch(s)
  /\ Answered(s, Says(s))
  /\ lost' = lost \ {s}
  /\ UNCHANGED <<status, brief, read, began, holder, wrongEnd, silentTake, takenInTime>>

(* `brief-board hold` and `drop`: Store.hold and Store.drop write on the open run and freshen it. "the run holds *)
(* port 5173", and a warning when the run is another's. With no open run they are refused (Refused).             *)
Hold(s) ==
  /\ s \in began /\ Open
  /\ Touch(s)
  /\ Answered(s, Says(s))
  /\ lost' = lost \ {s}
  /\ UNCHANGED <<status, brief, read, began, holder, wrongEnd, silentTake, takenInTime>>

(* `brief-board move`: Store.move ends the open run, unless it is another's (Refused). The CLI prints the two *)
(* columns, and warns when it found the last run released.                                                   *)
Move(s, to) ==
  /\ s \in began /\ to # "in_progress" /\ <<status, to>> \in Moves
  /\ ~(EndsOwnRunOnly /\ Theirs(s))
  /\ status' = to
  /\ run' = (IF MoveEndsRun THEN NoRun ELSE run)
  /\ wrongEnd' = (wrongEnd \/ (Open /\ holder # s))
  /\ Answered(s, status # "in_progress" \/ Says(s))
  /\ lost' = (IF Open THEN lost \cup {holder} ELSE lost) \ {s}
  /\ holder' = "nobody"
  /\ quiet' = FALSE
  /\ UNCHANGED <<brief, read, began, silentTake, takenInTime>>

(* `brief-board release` by a session that means its own run: Store.release ends the open run, unless it is *)
(* another's (Refused). The CLI prints "released the run by <name>".                                        *)
Release(s) ==
  /\ s \in began /\ Open
  /\ ~(EndsOwnRunOnly /\ Theirs(s))
  /\ run' = NoRun
  /\ wrongEnd' = (wrongEnd \/ holder # s)
  /\ Answered(s, Theirs(s))
  /\ lost' = (lost \cup {holder}) \ {s}
  /\ holder' = "nobody"
  /\ quiet' = FALSE
  /\ UNCHANGED <<status, brief, read, began, silentTake, takenInTime>>

(* A command the board refuses. The refusal names the column the ticket is in, that no run is open, or (with *)
(* EndsOwnRunOnly) whose run it is.                                                                          *)
Refused(s) ==
  /\ s \in lost
  /\ \/ status \in {"backlog", "done"}                                    \* start, move
     \/ ~Open                                                             \* hold, drop, release
     \/ \E to \in {"blocked", "ready_for_test", "ready_for_deploy", "done"} : <<status, to>> \notin Moves
     \/ EndsOwnRunOnly /\ Theirs(s)                                       \* move, release
  /\ lost' = lost \ {s}
  /\ UNCHANGED <<status, run, brief, read, began, holder, quiet, flags>>

---------------------------------------------------------------------------
(* What the owner does, through a session of theirs. *)

(* An agent was stopped, and whoever stopped it releases its run with --of (the guide, section 7): Store.release. *)
OwnerReleases ==
  /\ Open
  /\ run' = NoRun
  /\ lost' = lost \cup {holder}
  /\ holder' = "nobody"
  /\ quiet' = FALSE
  /\ UNCHANGED <<status, brief, read, began, flags>>

(* An agent is done, and whoever started it makes its end move with --of (the guide, section 7): Store.move. *)
OwnerEnds(to) ==
  /\ status = "in_progress" /\ Open /\ <<status, to>> \in Moves
  /\ status' = to
  /\ run' = (IF MoveEndsRun THEN NoRun ELSE run)
  /\ lost' = lost \cup {holder}
  /\ holder' = "nobody"
  /\ quiet' = FALSE
  /\ UNCHANGED <<brief, read, began, flags>>

(* "Tested, works", "deployed": Store.move on a ticket that waits for the owner. No run is open there. *)
OwnerMoves(to) ==
  /\ status \in {"blocked", "ready_for_test", "ready_for_deploy"}
  /\ to # "in_progress" /\ <<status, to>> \in Moves
  /\ status' = to
  /\ UNCHANGED <<run, brief, read, began, holder, quiet, lost, flags>>

(* An answer to a question, or `create` on a ticket that exists: Store.touchRun by neither session. *)
OwnerWrites ==
  /\ Open
  /\ run' = [run EXCEPT !.stale = FALSE]
  /\ UNCHANGED <<status, brief, read, began, holder, quiet, lost, flags>>

---------------------------------------------------------------------------
(* The brief, the sync and the clock. *)

(* `git mv` of the brief, by anyone, at any time. *)
BriefMoves(folder) ==
  /\ brief # folder
  /\ brief' = folder
  /\ UNCHANGED <<status, run, read, began, holder, quiet, lost, flags>>

(* `brief-board sync` reads the corpus first: readProject in cli/src/sync/read.ts. *)
SyncReads ==
  /\ read = "none"
  /\ read' = brief
  /\ UNCHANGED <<status, run, brief, began, holder, quiet, lost, flags>>

(* Then runSync gets what it read, in one transaction. A run heard in time is left with a warning, a stale one *)
(* ends with a comment and a warning that name it.                                                             *)
SyncTo(to) ==
  LET waits == WaitsForFreshRun /\ Open /\ ~run.stale
  IN IF waits
     THEN UNCHANGED <<status, run, holder, quiet, lost, takenInTime>>
     ELSE /\ status' = to
          /\ run' = NoRun
          /\ lost' = (IF Open THEN lost \cup {holder} ELSE lost)
          /\ takenInTime' = (takenInTime \/ (Open /\ ~quiet))
          /\ holder' = "nobody"
          /\ quiet' = FALSE

runSync ==
  /\ read # "none"
  /\ read' = "none"
  /\ CASE read = "blocked" /\ status \in {"todo", "blocked", "in_progress"} -> SyncTo("backlog")
       [] read = "todo" /\ status = "backlog" -> SyncTo("todo")
       [] read = "done" /\ status \in {"backlog", "todo", "in_progress", "blocked"} -> SyncTo("done")
       [] OTHER -> UNCHANGED <<status, run, holder, quiet, lost, takenInTime>>
  /\ UNCHANGED <<brief, began, wrongEnd, untold, silentTake>>

(* More than BRIEF_BOARD_STALE_HOURS go by and nobody writes on the ticket (Store.toRun works stale out). *)
FourHoursPass ==
  /\ Open /\ ~run.stale
  /\ run' = [run EXCEPT !.stale = TRUE]
  /\ quiet' = TRUE
  /\ UNCHANGED <<status, brief, read, began, holder, lost, flags>>

Next ==
  \/ \E s \in Sessions :
       \/ StartFrom(s) \/ Resume(s) \/ Comment(s) \/ Hold(s)
       \/ \E to \in {"blocked", "ready_for_test", "ready_for_deploy", "done"} : Move(s, to)
       \/ Release(s) \/ Refused(s)
  \/ OwnerReleases \/ OwnerWrites
  \/ \E to \in {"blocked", "ready_for_test", "ready_for_deploy", "done"} : OwnerEnds(to)
  \/ \E to \in {"ready_for_deploy", "done"} : OwnerMoves(to)
  \/ \E folder \in Folders : BriefMoves(folder)
  \/ SyncReads \/ runSync
  \/ FourHoursPass

Spec == Init /\ [][Next]_vars

---------------------------------------------------------------------------
(* The rules. *)

(* A ticket has at most one open run, and only while it is In Progress. *)
OneRunInProgress == run.n <= 1 /\ (Open => status = "in_progress")

(* A run is ended by the session that holds it, by the owner, or by a sync that says so. *)
EndedByItsHolder == ~wrongEnd

(* A session that lost its run is told so by its next command. *)
LostRunIsTold == ~untold

(* A sync never takes a ticket from a session that was heard in time. *)
SyncLeavesALiveRun == ~takenInTime

(* A session that takes a run from one that was heard in time is told so. *)
TakeoverIsTold == ~silentTake
=============================================================================
