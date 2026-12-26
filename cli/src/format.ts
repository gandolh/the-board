import {
  movesFrom,
  openRun,
  parseTodoKey,
  runDurationText,
  STATUS_LABELS,
  visitText,
  type Hold,
  type MessageRole,
  type MoveCheck,
  type OpenQuestionEntry,
  type OpenRunEntry,
  type Run,
  type RunWithHolds,
  type Status,
  type Ticket,
  type TicketDetailResponse,
} from "@brief-board/shared";

const ROLE_WORDS: Record<MessageRole, string> = {
  conclusion: "conclusion",
  block_reason: "block reason",
  test_notes: "test notes",
  deploy_steps: "deploy steps",
  confirmation: "confirmation",
  comment: "comment",
};

export const label = (status: Status) => STATUS_LABELS[status];

export function allowedMoves(from: Status): string[] {
  const rules = movesFrom(from);
  if (rules.length === 0) return [`Nothing moves out of ${label(from)}.`];
  return [
    `From ${label(from)} it can go to:`,
    ...rules.map(
      (rule) =>
        `  ${rule.to.padEnd(17)} ${label(rule.to)}: ${ROLE_WORDS[rule.role]}, ${rule.message === "required" ? "required (-m)" : "optional"}`,
    ),
  ];
}

export function refusal(key: string, from: Status, to: Status, check: Extract<MoveCheck, { ok: false }>): string[] {
  if (from === "backlog") {
    return parseTodoKey(key)
      ? [
          `${key} is a todo's ticket in Backlog, and only sync changes it.`,
          "Promote the todo to a brief instead: the next sync takes this ticket off and files the brief's in To Do.",
        ]
      : [
          `${key} waits in Backlog because its brief is in blocked/, and only sync changes it.`,
          "When its condition is met, move the brief back to briefs/todo/: the next sync puts the ticket in To Do.",
        ];
  }
  if (check.code === "message_required") {
    const rule = movesFrom(from).find((candidate) => candidate.to === to);
    return [
      `${key}: ${label(from)} → ${label(to)} needs a ${ROLE_WORDS[rule?.role ?? "comment"]}. Pass it with -m "...".`,
    ];
  }
  return [`${key} is ${label(from)} and cannot go to ${label(to)}.`, ...allowedMoves(from)];
}

export function ago(iso: string, now: Date): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - Date.parse(iso)) / 60_000));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

const warning = (text: string) => `brief-board: warning: ${text}`;

export function othersRunLines(key: string, run: Run, author: string, heard = ""): string[] {
  if (run.author === author) return [];
  return [
    warning(
      `${key}'s run is ${run.author}'s,${heard} not ${author}'s. If you still work on it, agree with the owner who goes on.`,
    ),
  ];
}

export function commentedLines(ticket: Ticket, author: string, now: Date): string[] {
  const run = openRun(ticket);
  if (!run) return [warning(`${ticket.key} is ${label(ticket.status)} and has no open run.`)];
  return othersRunLines(ticket.key, run, author, ` heard ${ago(run.lastHeardAt, now)} ago,`);
}

export function releasedLines({ key, status, run }: Ticket, now: Date): string[] {
  if (status !== "in_progress" || !run?.endedAt) return [];
  return [
    warning(`${key} had no open run: the last one, by ${run.author}, was released ${ago(run.endedAt, now)} ago.`),
  ];
}

export function takenOverLines(key: string, before: Run | null, author: string, now: Date): string[] {
  if (!before) return [];
  return [
    warning(
      `${key} had ${before.stale ? "a stale run" : "an open run"} by ${before.author}, heard ${ago(before.lastHeardAt, now)} ago. It passes to ${author}; make sure ${before.author} has stopped.`,
    ),
  ];
}

export function openRunText(run: Run, now: Date): string {
  return `${run.stale ? "stale run" : "run"} by ${run.author}, started ${ago(run.startedAt, now)} ago, heard ${ago(run.lastHeardAt, now)} ago, ${runDurationText(run, now)}`;
}

export function holdList(holds: readonly Hold[]): string {
  return holds.map((hold) => `${hold.kind} ${hold.value}`).join(", ");
}

export function leftoverLines(key: string, run: RunWithHolds | null): string[] {
  if (!run?.holds.length) return [];
  return [`${key}: the run ended still holding ${holdList(run.holds)} (kept on the run as leftovers)`];
}

export function runEnding(run: Run): string {
  if (run.ended === "moved") return `moved to ${run.endedTo ? label(run.endedTo) : "another column"}`;
  if (run.ended === "released") return "released, unfinished";
  return run.endedTo === "backlog" ? "stale; sync put the ticket in Backlog" : "stale; sync closed the ticket";
}

export function ticketLine(ticket: Ticket, now: Date = new Date()): string {
  const tags = ticket.tags.length ? `  [${ticket.tags.join(", ")}]` : "";
  const run = openRun(ticket);
  const mark = run
    ? `  (${run.stale ? `stale run by ${run.author}, heard ${ago(run.lastHeardAt, now)} ago` : `run by ${run.author}`})`
    : "";
  const blocked = ticket.blockedBy !== null ? `  (blocked by ${ticket.blockedBy})` : "";
  return `${ticket.key.padEnd(24)} ${label(ticket.status).padEnd(16)} ${ticket.title}${tags}${mark}${blocked}`;
}

export function openRunLine({ key, run }: OpenRunEntry, now: Date = new Date()): string {
  const duration = runDurationText(run, now).padEnd(16);
  const times = `started ${ago(run.startedAt, now)} ago, heard ${ago(run.lastHeardAt, now)} ago${run.stale ? ", stale" : ""}`;
  return `${key.padEnd(24)} ${run.author.padEnd(16)} ${duration} ${times.padEnd(38)} ${holdList(run.holds)}`.trimEnd();
}

export function openQuestionLine({ key, question }: OpenQuestionEntry, now: Date = new Date()): string {
  const number = `#${question.number}`;
  return `${key.padEnd(24)} ${number.padEnd(4)} ${question.author}, ${ago(question.askedAt, now)} ago: ${question.text.replace(/\s*\n\s*/g, " ")}`;
}

export function ticketDetail(
  { ticket, comments, history, runs = [], questions = [], tagEvents = [], visits = [] }: TicketDetailResponse,
  now: Date = new Date(),
): string[] {
  const open = openRun(ticket);
  const ended = runs.filter((run) => run.endedAt !== null);
  const holds = open ? (runs.find((run) => run.id === open.id)?.holds ?? []) : [];
  const lines = [
    `${ticket.key}: ${ticket.title}`,
    `Status:  ${label(ticket.status)}${ticket.hidden ? " (hidden: the brief was superseded)" : ""}`,
    ...(ticket.blockedBy !== null ? [`Blocked by: ${ticket.blockedBy}`] : []),
    `Run:     ${open ? openRunText(open, now) : "no run"}`,
    ...(open ? [`Holds:   ${holdList(holds) || "nothing"}`] : []),
    `Tags:    ${ticket.tags.length ? ticket.tags.join(", ") : "none"}`,
    `${ticket.number === null ? "Todo: " : "Brief:"}   ${ticket.briefPath}`,
    "",
    "Summary:",
    ticket.summary.trim() ? `  ${ticket.summary.trim().replace(/\n/g, "\n  ")}` : "  (none)",
    "",
  ];
  if (ended.length > 0) {
    lines.push(`Earlier runs (${ended.length}):`);
    for (const run of ended) {
      const leftovers = run.holds.length ? `; leftovers: ${holdList(run.holds)}` : "";
      lines.push(
        `  [${run.startedAt}] ${run.author}: ${runEnding(run)}, ${runDurationText(run, now)}, ended ${run.endedAt}${leftovers}`,
      );
    }
    lines.push("");
  }
  if (visits.length > 0) {
    lines.push(`Visits (${visits.length}):`);
    for (const visit of visits) {
      const ended = visit.endedAt === null ? "" : `, ended ${visit.endedAt}`;
      lines.push(
        `  [${visit.startedAt}] ${visit.agent}: ${visitText(visit, now)}${ended}, reported by ${visit.author}`,
      );
    }
    lines.push("");
  }
  if (questions.length > 0) {
    const open = questions.filter((question) => question.answeredAt === null);
    const answered = questions.filter((question) => question.answeredAt !== null);
    lines.push(`Questions (${open.length} open, ${answered.length} answered):`);
    for (const question of [...open, ...answered]) {
      lines.push(
        `  #${question.number} [${question.askedAt}] ${question.author}: ${question.text.replace(/\n/g, "\n    ")}`,
      );
      lines.push(
        question.answeredAt === null
          ? "    open"
          : `    answered by ${question.answeredBy} [${question.answeredAt}]: ${(question.answer ?? "").replace(/\n/g, "\n    ")}`,
      );
    }
    lines.push("");
  }
  lines.push(`Comments (${comments.length}):`);
  for (const comment of comments) {
    const role = comment.role ? ROLE_WORDS[comment.role] : "comment";
    const move = comment.move ? `, ${label(comment.move.from)} → ${label(comment.move.to)}` : "";
    lines.push(`  [${comment.createdAt}] ${comment.author} (${role}${move}):`);
    lines.push(`    ${comment.body.replace(/\n/g, "\n    ")}`);
  }
  if (comments.length === 0) lines.push("  (none)");
  lines.push("", "History:");
  const events = [
    ...history.map((event) => ({
      at: event.at,
      line: `${event.from ? label(event.from) : "created"} → ${label(event.to)} by ${event.author}${event.via === "sync" ? " (sync)" : ""}`,
    })),
    ...tagEvents.map((event) => ({
      at: event.at,
      line: `${event.change === "added" ? "tagged" : "untagged"} ${event.tag} by ${event.author}`,
    })),
  ];
  events.sort((a, b) => a.at.localeCompare(b.at));
  for (const event of events) lines.push(`  [${event.at}] ${event.line}`);
  return lines;
}
