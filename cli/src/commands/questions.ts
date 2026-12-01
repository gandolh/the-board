import { QUESTION_NOT_OPEN } from "@brief-board/shared";
import { ApiRejected } from "../client.js";
import { UsageError } from "../errors.js";
import { openQuestionLine } from "../format.js";
import type { Runtime } from "../runtime.js";

function openOnes(numbers: number[]): string {
  return numbers.length ? `open: ${numbers.join(", ")}` : "it has no open questions";
}

export async function answer(rt: Runtime, args: string[]): Promise<void> {
  const { values, positionals } = rt.parse(args, { message: { type: "string", short: "m" } });
  const usage = 'answer <ticket> <number> -m "<the owner\'s answer>"';
  const [ticket, numberArg] = positionals;
  if (positionals.length !== 2 || numberArg === undefined || !/^\d+$/.test(numberArg)) throw new UsageError(usage);
  const key = rt.ticketKey(ticket, values.project);
  const number = Number.parseInt(numberArg, 10);
  if (!values.message?.trim()) throw new UsageError(`answer needs -m: ${usage}`);
  const client = rt.client();
  const { questions = [] } = await client.ticket(key);
  const open = questions.filter((question) => question.answeredAt === null).map((question) => question.number);
  if (!open.includes(number)) throw new UsageError(`${key} has no open question ${number}; ${openOnes(open)}`);
  try {
    await client.answer(key, number, { answer: values.message, author: rt.author(values.author) });
  } catch (err) {
    if (err instanceof ApiRejected && err.body.code === QUESTION_NOT_OPEN) throw new UsageError(err.body.message);
    throw err;
  }
  rt.out(`${key}: question ${number} answered`);
}

export async function questions(rt: Runtime, args: string[]): Promise<void> {
  const { values, positionals } = rt.parse(args, {});
  if (positionals.length > 0) throw new UsageError("questions takes no arguments: questions [--project <name>]");
  const now = new Date();
  const open = (await rt.client().questions(values.project)).questions;
  if (open.length === 0) {
    rt.out(values.project ? `No open questions in ${values.project}.` : "No open questions.");
    return;
  }
  for (const entry of open) rt.out(openQuestionLine(entry, now));
}
