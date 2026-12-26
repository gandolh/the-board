import { openRun, type Lane, type Run, type Ticket } from "@brief-board/shared";
import { ago, runEnding, runLine } from "../runs";

export interface RoomRun {
  key: string;
  title: string;
  /** Who signed it, as stored. */
  author: string;
  open: boolean;
  stale: boolean;
  /** What the board knows of the run, without the ticket's key. */
  text: string;
}

export interface Room {
  project: string;
  /** Every open run. With none open, the run that ended last. */
  runs: RoomRun[];
}

export const NO_RUNS = "No recent runs.";

/** How many figures a room has a place for. */
export const PLACES_TO_WORK = 4;

const time = (iso: string | null) => (iso === null ? 0 : Date.parse(iso));

export function byName(a: string, b: string): number {
  return a.localeCompare(b, undefined, { sensitivity: "base" }) || (a < b ? -1 : 1);
}

function working(ticket: Ticket, run: Run, now: Date): RoomRun {
  const { text, stale } = runLine(run, now);
  return { key: ticket.key, title: ticket.title, author: run.author, open: true, stale, text };
}

/** The run that ended last on these tickets, if one did. */
export function lastOf(tickets: readonly Ticket[], now: Date): RoomRun[] {
  const [last] = tickets
    .filter((ticket) => ticket.run?.endedAt)
    .sort((a, b) => time(b.run?.endedAt ?? null) - time(a.run?.endedAt ?? null));
  if (!last?.run?.endedAt) return [];
  const text = `${runEnding(last.run)}, ${ago(last.run.endedAt, now)}`;
  return [{ key: last.key, title: last.title, author: last.run.author, open: false, stale: false, text }];
}

export function roomsOf(lanes: readonly Lane[], now: Date): Room[] {
  return lanes
    .map(({ project, tickets }) => {
      const open = tickets
        .flatMap((ticket) => {
          const run = openRun(ticket);
          return run ? [{ ticket, run }] : [];
        })
        .sort((a, b) => time(a.run.startedAt) - time(b.run.startedAt))
        .map(({ ticket, run }) => working(ticket, run, now));
      return { project, runs: open.length > 0 ? open : lastOf(tickets, now) };
    })
    .sort((a, b) => byName(a.project, b.project));
}

export function labelText(run: RoomRun): string {
  return run.open ? run.text : `Last: ${run.key}, ${run.text}`;
}
