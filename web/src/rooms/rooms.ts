import {
  openRun,
  visitText,
  type Lane,
  type Run,
  type Ticket,
  type VisitEntry,
  type VisitsResponse,
} from "@brief-board/shared";
import { ago, runEnding, runLine } from "../runs";

/** A run on a ticket, or a visit to one. */
export interface RoomRun {
  id: string;
  key: string;
  title: string;
  /** Who signed the run, as stored, or the type of the agent that visits. */
  author: string;
  visit?: true;
  open: boolean;
  /** The ticket has an open question. A visit has none. */
  asking?: true;
  /** Nobody heard of the run for long. A stale visit isn't open: its agent has left, and nobody said so. */
  stale: boolean;
  /** When it began, or when it ended once it has, in ms. */
  at: number;
  /** What the board knows of it, without the ticket's key. */
  text: string;
}

export interface Room {
  project: string;
  /** Every open run and visit. With none open, the run that ended last. */
  runs: RoomRun[];
}

export const NO_VISITS: VisitsResponse = { open: [], latest: [] };

export const NO_RUNS = "No recent runs.";

/** How many figures a room has a place for. */
export const PLACES_TO_WORK = 4;

const time = (iso: string | null) => (iso === null ? 0 : Date.parse(iso));

export function byName(a: string, b: string): number {
  return a.localeCompare(b, undefined, { sensitivity: "base" }) || (a < b ? -1 : 1);
}

/** A ticket has one run, and the figure of a run stays the same for as long as one author has it. */
export const runId = (key: string, author: string) => `${key} ${author}`;

/** A run's line begins with its author, and what it asked comes right after. */
const asked = (line: string, author: string) => `${author} · asked a question${line.slice(author.length)}`;

function working({ key, title, openQuestions }: Ticket, run: Run, now: Date): RoomRun {
  const { text, stale } = runLine(run, now);
  const { author, startedAt } = run;
  const known = { id: runId(key, author), key, title, author, open: true, stale, at: time(startedAt) };
  return openQuestions > 0 ? { ...known, asking: true, text: asked(text, author) } : { ...known, text };
}

const visitId = ({ visit }: VisitEntry) => `visit ${visit.id}`;

function visiting(entry: VisitEntry, now: Date): RoomRun {
  const { key, title, visit } = entry;
  const text = `${visit.agent} · ${visitText(visit, now)}`;
  const [id, at] = [visitId(entry), time(visit.startedAt)];
  return { id, key, title, author: visit.agent, visit: true, open: true, stale: false, at, text };
}

/** What is left of a visit when its agent is back in the lounge. */
export function lastVisit(entry: VisitEntry, now: Date): RoomRun {
  const { key, title, visit } = entry;
  const heard = visit.endedAt ?? visit.startedAt;
  const text = visit.stale ? `without a word, ${ago(heard, now)}` : ago(heard, now);
  const [id, at] = [visitId(entry), time(heard)];
  return { id, key, title, author: visit.agent, visit: true, open: false, stale: visit.stale, at, text };
}

/** The run that ended last on these tickets, if one did. */
export function lastOf(tickets: readonly Ticket[], now: Date): RoomRun[] {
  const [last] = tickets
    .filter((ticket) => ticket.run?.endedAt)
    .sort((a, b) => time(b.run?.endedAt ?? null) - time(a.run?.endedAt ?? null));
  if (!last?.run?.endedAt) return [];
  const { author, endedAt } = last.run;
  const text = `${runEnding(last.run)}, ${ago(endedAt, now)}`;
  const id = runId(last.key, author);
  return [{ id, key: last.key, title: last.title, author, open: false, stale: false, at: time(endedAt), text }];
}

export function roomsOf(lanes: readonly Lane[], now: Date, visits: VisitsResponse = NO_VISITS): Room[] {
  const here = visits.open.filter(({ visit }) => !visit.stale);
  // A visit to an old Done ticket may be all there is of its project: the board leaves such a lane out.
  const projects = new Map<string, readonly Ticket[]>(here.map(({ project }) => [project, []]));
  for (const { project, tickets } of lanes) projects.set(project, tickets);
  return [...projects]
    .map(([project, tickets]) => {
      const runs = tickets.flatMap((ticket) => {
        const run = openRun(ticket);
        return run ? [working(ticket, run, now)] : [];
      });
      const visitors = here.filter((entry) => entry.project === project).map((entry) => visiting(entry, now));
      const open = [...runs, ...visitors].sort((a, b) => a.at - b.at);
      return { project, runs: open.length > 0 ? open : lastOf(tickets, now) };
    })
    .sort((a, b) => byName(a.project, b.project));
}

/** The words before the ticket's key, and the ones between the key and the rest. */
export function aroundKey({ open, stale }: Pick<RoomRun, "open" | "stale">): [before: string, after: string] {
  if (open) return ["", " · "];
  return stale ? ["Left ", " "] : ["Last: ", ", "];
}

export function labelText(run: RoomRun): string {
  const [before, after] = aroundKey(run);
  return run.open ? run.text : `${before}${run.key}${after}${run.text}`;
}
