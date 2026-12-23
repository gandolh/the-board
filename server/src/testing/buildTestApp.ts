import type {
  BoardResponse,
  DoneResponse,
  Status,
  SyncBrief,
  SyncResponse,
  TicketDetailResponse,
} from "@brief-board/shared";
import type { FastifyInstance, InjectOptions, LightMyRequestResponse } from "fastify";
import { afterEach, beforeEach, expect } from "vitest";
import type { Accounts } from "../../vendor/ward/ward-auth.js";
import { buildApp, type AppOptions } from "../app.js";
import { openDatabase } from "../db.js";
import { openAccounts } from "../plugins/auth/accounts.js";

const TOKEN = "s".repeat(44);
export const BEARER = { authorization: `Bearer ${TOKEN}` };

const START = "2026-10-09T12:00:00.000Z";

export async function buildTestApp(
  overrides: Partial<AppOptions> = {},
): Promise<{ app: FastifyInstance; accounts: Accounts }> {
  const db = openDatabase(":memory:");
  const accounts = openAccounts(db);
  const app = await buildApp({ dbPath: ":memory:", db, token: TOKEN, ...overrides });
  return { app, accounts };
}

export let app: FastifyInstance;
export let accounts: Accounts;
export let clock: Date;

export function setClock(next: Date): void {
  clock = next;
}

export function useTestBoard(): void {
  beforeEach(async () => {
    clock = new Date(START);
    ({ app, accounts } = await buildTestApp({ now: () => clock }));
  });
  afterEach(async () => {
    await app.close();
  });
}

export function call(options: InjectOptions): Promise<LightMyRequestResponse> {
  return app.inject({ ...options, headers: { ...BEARER, ...options.headers } });
}

export const put = (
  key: string,
  fields: Partial<{ title: string; summary: string; briefPath: string; tags: string[] }> = {},
) =>
  call({
    method: "PUT",
    url: `/api/tickets/${key}`,
    payload: { title: "A brief", summary: "", briefPath: "corpus/briefs/todo/01-a.md", ...fields },
  });
export const move = (key: string, to: Status, message?: string, author?: string) =>
  call({ method: "POST", url: `/api/tickets/${key}/moves`, payload: { to, message, author } });
export const detail = async (key: string) => (await call({ url: `/api/tickets/${key}` })).json<TicketDetailResponse>();
export const board = async (query = "") => (await call({ url: `/api/board${query}` })).json<BoardResponse>();
export const olderDone = async (query = "") => (await call({ url: `/api/done${query}` })).json<DoneResponse>();
export const sync = async (project: string, briefs: Partial<SyncBrief>[]) =>
  (
    await call({
      method: "POST",
      url: "/api/sync",
      payload: {
        projects: [
          {
            project,
            briefs: briefs.map((b) => ({
              title: `Brief ${b.number}`,
              summary: `Summary ${b.number}`,
              briefPath: `corpus/briefs/${b.state ?? "todo"}/${b.number}-x.md`,
              state: "todo",
              ...b,
            })),
          },
        ],
      },
    })
  ).json<SyncResponse>();

export const PATH_TO: Record<Status, [Status, string?][]> = {
  backlog: [],
  todo: [],
  in_progress: [["in_progress"]],
  blocked: [["in_progress"], ["blocked", "owner decides"]],
  ready_for_test: [["in_progress"], ["ready_for_test", "try it"]],
  ready_for_deploy: [["in_progress"], ["ready_for_deploy", "npm run deploy"]],
  done: [["in_progress"], ["done"]],
};

export async function ticketIn(key: string, status: Status) {
  await put(key);
  for (const [to, message] of PATH_TO[status]) expect((await move(key, to, message)).statusCode).toBe(200);
}
