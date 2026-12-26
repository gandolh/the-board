import { agentTypeSchema, visitText } from "@brief-board/shared";
import { ApiRejected } from "../client.js";
import { Rejected, UsageError } from "../errors.js";
import type { Runtime } from "../runtime.js";

function visitArgs(rt: Runtime, verb: "visit" | "leave", args: string[]) {
  const { values, positionals } = rt.parse(args, {});
  const [ticket, name] = positionals;
  if (positionals.length !== 2 || name === undefined) throw new UsageError(`${verb} <ticket> <agent>`);
  const key = rt.ticketKey(ticket, values.project);
  // An agent that comes with a plugin is called <plugin>:<agent>.
  const agent = agentTypeSchema.safeParse(name.slice(name.lastIndexOf(":") + 1));
  if (!agent.success) throw new UsageError(`"${name}": ${agent.error.issues[0]?.message}`);
  return { key, agent: agent.data, author: rt.author(values.author) };
}

async function send<T>(key: string, call: () => Promise<T>): Promise<T> {
  try {
    return await call();
  } catch (err) {
    if (err instanceof ApiRejected && err.status === 404 && err.body.message.startsWith("no route "))
      throw new Rejected(
        `brief-board: the board's server doesn't take visits yet; ${key} is unchanged. Tell the owner it needs a deploy.`,
      );
    throw err;
  }
}

const count = (visits: number) => `${visits} ${visits === 1 ? "visit" : "visits"}`;

export async function visit(rt: Runtime, args: string[]): Promise<void> {
  const { key, agent, author } = visitArgs(rt, "visit", args);
  const { open } = await send(key, () => rt.client().visit(key, { agent, author }));
  rt.out(`${key}: ${agent} is visiting${open > 1 ? `; ${count(open)} by ${agent} are open` : ""}`);
}

export async function leave(rt: Runtime, args: string[]): Promise<void> {
  const { key, agent } = visitArgs(rt, "leave", args);
  const { visit: left, open } = await send(key, () => rt.client().leave(key, { agent }));
  if (!left) return rt.out(`${key}: no visit by ${agent} is open`);
  const others = open > 0 ? `; ${count(open)} by ${agent} still open` : "";
  rt.out(`${key}: ${agent} left, ${visitText(left, new Date())}${others}`);
}
