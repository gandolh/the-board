import { HOLD_KINDS, holdKindSchema, NO_OPEN_RUN, NOT_HELD, type HoldKind } from "@brief-board/shared";
import { ApiRejected } from "../client.js";
import { UsageError } from "../errors.js";
import { ago, othersRunLines } from "../format.js";
import type { Runtime } from "../runtime.js";

function holdArgs(
  rt: Runtime,
  verb: "hold" | "drop",
  args: string[],
): { key: string; kind: HoldKind; value: string; author: string } {
  const { values, positionals } = rt.parse(args, {});
  const usage = `${verb} <ticket> ${HOLD_KINDS.join("|")} <value>`;
  const [ticket, kindArg, valueArg] = positionals;
  if (positionals.length !== 3 || kindArg === undefined || valueArg === undefined) throw new UsageError(usage);
  const key = rt.ticketKey(ticket, values.project);
  const kind = holdKindSchema.safeParse(kindArg.trim().toLowerCase());
  if (!kind.success) throw new UsageError(`"${kindArg}" is not a kind to ${verb}. One of: ${HOLD_KINDS.join(", ")}`);
  const value = valueArg.trim();
  if (!value) throw new UsageError(usage);
  return { key, kind: kind.data, value, author: rt.author(values.author) };
}

async function asUsage<T>(call: () => Promise<T>): Promise<T> {
  try {
    return await call();
  } catch (err) {
    if (err instanceof ApiRejected && (err.body.code === NO_OPEN_RUN || err.body.code === NOT_HELD))
      throw new UsageError(err.body.message);
    throw err;
  }
}

export async function hold(rt: Runtime, args: string[]): Promise<void> {
  const { key, kind, value, author } = holdArgs(rt, "hold", args);
  const result = await asUsage(() => rt.client().hold(key, { kind, value }));
  const now = new Date();
  for (const { key: other, run } of result.clashes) {
    rt.ctx.err(
      `brief-board: warning: ${kind} ${value} is also held by the open run on ${other} (${run.author}, heard ${ago(run.lastHeardAt, now)} ago${run.stale ? ", stale" : ""}). The hold goes ahead: it is a record, not a lock.`,
    );
  }
  for (const line of othersRunLines(key, result.run, author)) rt.ctx.err(line);
  rt.out(result.held ? `${key}: the run holds ${kind} ${value}` : `${key}: the run already holds ${kind} ${value}`);
}

export async function drop(rt: Runtime, args: string[]): Promise<void> {
  const { key, kind, value, author } = holdArgs(rt, "drop", args);
  const { run } = await asUsage(() => rt.client().drop(key, { kind, value }));
  for (const line of othersRunLines(key, run, author)) rt.ctx.err(line);
  rt.out(`${key}: dropped ${kind} ${value}`);
}
