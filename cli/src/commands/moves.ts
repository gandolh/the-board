import { checkMove, type Question, type Status } from "@brief-board/shared";
import { Rejected, UsageError } from "../errors.js";
import { commentedLines, label, leftoverLines, refusal, releasedLines, takenOverLines } from "../format.js";
import { statusArg, type Runtime } from "../runtime.js";

const MESSAGE_OPTIONS = {
  message: { type: "string", short: "m" },
  question: { type: "string", multiple: true },
} as const;

function asked(rt: Runtime, key: string, questions: Question[] | undefined): void {
  if (!questions?.length) return;
  rt.out(`${key}: asked question${questions.length === 1 ? "" : "s"} ${questions.map((q) => q.number).join(", ")}`);
}

async function moveTo(
  rt: Runtime,
  key: string,
  to: Status,
  message: string | undefined,
  author: string,
  of?: string,
  questions?: string[],
): Promise<void> {
  const client = rt.client();
  const { ticket } = await client.ticket(key);
  const check = checkMove(ticket.status, to, message);
  if (!check.ok) throw new Rejected(refusal(key, ticket.status, to, check).join("\n"));
  const result = await client.move(key, { to, message, author, of, questions });
  for (const line of releasedLines(ticket, new Date())) rt.ctx.err(line);
  rt.out(`${key}: ${label(ticket.status)} → ${label(result.ticket.status)}`);
  for (const line of leftoverLines(key, result.endedRun)) rt.out(line);
  asked(rt, key, result.questions);
}

export async function start(rt: Runtime, args: string[]): Promise<void> {
  const { values, positionals } = rt.parse(args, MESSAGE_OPTIONS);
  const key = rt.ticketKey(positionals[0], values.project);
  const author = rt.author(values.author);
  const client = rt.client();
  const { ticket } = await client.ticket(key);
  if (ticket.status !== "in_progress") {
    const check = checkMove(ticket.status, "in_progress", values.message);
    if (!check.ok) throw new Rejected(refusal(key, ticket.status, "in_progress", check).join("\n"));
  }
  const result = await client.start(key, { message: values.message, author, questions: values.question });
  const now = new Date();
  for (const line of [...releasedLines(ticket, now), ...takenOverLines(key, result.passedFrom, author, now)])
    rt.ctx.err(line);
  rt.out(
    result.resumed
      ? `${key}: resumed (already In Progress)`
      : `${key}: ${label(ticket.status)} → ${label(result.ticket.status)}`,
  );
  asked(rt, key, result.questions);
}

export async function move(rt: Runtime, args: string[]): Promise<void> {
  const { values, positionals } = rt.parse(args, { ...MESSAGE_OPTIONS, of: { type: "string" } });
  if (positionals.length < 2)
    throw new UsageError("move <ticket> <status> [-m <message>] [--of <name>] [--question <q>]...");
  const key = rt.ticketKey(positionals[0], values.project);
  const author = rt.author(values.author);
  await moveTo(rt, key, statusArg(positionals[1]), values.message, author, values.of, values.question);
}

export async function comment(rt: Runtime, args: string[]): Promise<void> {
  const { values, positionals } = rt.parse(args, MESSAGE_OPTIONS);
  const key = rt.ticketKey(positionals[0], values.project);
  if (!values.message?.trim()) throw new UsageError("comment needs -m <message>");
  const author = rt.author(values.author);
  const result = await rt.client().comment(key, { body: values.message, author, questions: values.question });
  const lines = result.ticket ? commentedLines(result.ticket, author, new Date()) : [];
  for (const line of lines) rt.ctx.err(line);
  rt.out(`${key}: comment added`);
  asked(rt, key, result.questions);
}
