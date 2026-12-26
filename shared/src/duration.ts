import type { Run, Visit } from "./api.js";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function formatDuration(ms: number): string {
  const span = Math.max(0, ms);
  if (span < MINUTE) return "<1m";
  if (span < HOUR) return `${Math.floor(span / MINUTE)}m`;
  if (span < DAY) {
    const hours = Math.floor(span / HOUR);
    const minutes = Math.floor((span % HOUR) / MINUTE);
    return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  const days = Math.floor(span / DAY);
  const hours = Math.floor((span % DAY) / HOUR);
  return hours ? `${days}d ${hours}h` : `${days}d`;
}

export function runDuration(run: Run, now: Date): { ms: number; atLeast: boolean } {
  const start = Date.parse(run.startedAt);
  if (run.stale || run.ended === "stale") return { ms: Date.parse(run.lastHeardAt) - start, atLeast: true };
  if (run.endedAt !== null) return { ms: Date.parse(run.endedAt) - start, atLeast: false };
  return { ms: now.getTime() - start, atLeast: false };
}

export function runDurationText(run: Run, now: Date): string {
  const { ms, atLeast } = runDuration(run, now);
  const span = `${atLeast ? "≥ " : ""}${formatDuration(ms)}`;
  if (run.endedAt !== null) return `took ${span}`;
  return run.stale ? `ran ${span}` : `running ${span}`;
}

/** A stale visit's length is nobody's to say. */
export function visitText(visit: Visit, now: Date): string {
  if (visit.stale) return "left without a word";
  const span = formatDuration(
    (visit.endedAt === null ? now.getTime() : Date.parse(visit.endedAt)) - Date.parse(visit.startedAt),
  );
  return visit.endedAt === null ? `visiting for ${span}` : `stayed ${span}`;
}
