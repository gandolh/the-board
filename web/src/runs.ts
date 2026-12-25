import { runDurationText, STATUS_LABELS, type Run } from "@brief-board/shared";
import { since } from "./time";

export function ago(iso: string, now: Date): string {
  const span = since(iso, now);
  return span === "now" ? "just now" : `${span} ago`;
}

export function runLine(run: Run | null, now: Date): { text: string; stale: boolean } {
  if (!run) return { text: "no run", stale: false };
  if (run.stale)
    return {
      text: `${run.author} · stale run, heard ${ago(run.lastHeardAt, now)} · ${runDurationText(run, now)}`,
      stale: true,
    };
  return { text: `${run.author} · ${runDurationText(run, now)} · heard ${ago(run.lastHeardAt, now)}`, stale: false };
}

export function endedRunLine(run: Run, now: Date): string {
  return `${run.author} · ${runDurationText(run, now)}`;
}

export function runEnding(run: Run): string {
  if (run.ended === "moved") return run.endedTo ? `moved to ${STATUS_LABELS[run.endedTo]}` : "moved";
  if (run.ended === "released") return "released, unfinished";
  return run.endedTo === "backlog" ? "stale; sync put the ticket in Backlog" : "stale; sync closed the ticket";
}
