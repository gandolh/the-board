import { existsSync } from "node:fs";
import fastifyStatic from "@fastify/static";
import { serializerCompiler, validatorCompiler } from "@fastify/type-provider-zod";
import Fastify, { type FastifyInstance, type FastifyServerOptions } from "fastify";
import type { ErrorBody } from "@brief-board/shared";
import type { WardClientOptions } from "../vendor/ward/ward-auth.js";
import { DEFAULT_STALE_HOURS } from "./config.js";
import { openDatabase, type Db } from "./db.js";
import { Store } from "./db/store.js";
import { boardRoutes } from "./features/board/index.js";
import { healthRoutes } from "./features/health/index.js";
import { questionRoutes } from "./features/questions/index.js";
import { runRoutes } from "./features/runs/index.js";
import { sprintRoutes } from "./features/sprints/index.js";
import { syncRoutes } from "./features/sync/index.js";
import { ticketRoutes } from "./features/tickets/index.js";
import { visitRoutes } from "./features/visits/index.js";
import { openAccounts } from "./plugins/auth/accounts.js";
import { auth, pathOf } from "./plugins/auth/index.js";
import { errors } from "./plugins/errors.js";

export const API_PREFIX = "/brief-board-api";
export const BOARD_PATH = "/brief-board/";

export function stripApiPrefix(url: string, prefix: string = API_PREFIX): string {
  if (!url.startsWith(prefix)) return url;
  const rest = url.slice(prefix.length);
  if (rest === "") return "/";
  if (rest.startsWith("/")) return rest;
  if (rest.startsWith("?")) return `/${rest}`;
  return url;
}

export type ServerOptions = Pick<
  FastifyServerOptions,
  "trustProxy" | "connectionTimeout" | "requestTimeout" | "keepAliveTimeout"
>;

export interface AppOptions {
  dbPath: string;
  db?: Db;
  webDist?: string;
  token?: string;
  publicOrigin?: string;
  apiPrefix?: string;
  webBase?: string;
  ward?: WardClientOptions;
  trustedProxies?: readonly string[];
  staleHours?: number;
  now?: () => Date;
  logger?: boolean;
  server?: ServerOptions;
}

interface FeatureContext {
  db: Db;
  store: Store;
}

export async function buildApp(options: AppOptions): Promise<FastifyInstance> {
  const db = options.db ?? openDatabase(options.dbPath);
  const store = new Store(db, options.now, (options.staleHours ?? DEFAULT_STALE_HOURS) * 60 * 60 * 1000);
  const apiPrefix = options.apiPrefix ?? API_PREFIX;
  const webBase = options.webBase ?? BOARD_PATH;
  const app = Fastify({
    ...options.server,
    logger: options.logger ?? false,
    rewriteUrl: (request) => stripApiPrefix(request.url ?? "/", apiPrefix),
  });
  app.addHook("onClose", async () => db.close());

  await app.register(errors);
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  await app.register(auth, {
    accounts: openAccounts(db),
    token: options.token,
    publicOrigin: options.publicOrigin ?? "http://localhost:5178",
    apiPrefix,
    webBase,
    ward: options.ward,
    trustedProxies: options.trustedProxies ?? [],
  });

  const context: FeatureContext = { db, store };
  await app.register(healthRoutes);
  await app.register(boardRoutes, context);
  await app.register(runRoutes, context);
  await app.register(questionRoutes, context);
  await app.register(sprintRoutes, context);
  await app.register(ticketRoutes, context);
  await app.register(visitRoutes, context);
  await app.register(syncRoutes, context);

  const webDist = options.webDist;
  const serving = webDist !== undefined && existsSync(webDist);
  if (serving) {
    await app.register(fastifyStatic, { root: webDist, prefix: webBase });
  }
  if (webBase !== "/") app.get("/", async (_request, reply) => reply.redirect(webBase));
  app.setNotFoundHandler((request, reply) => {
    const path = pathOf(request.url);
    if (serving && request.method === "GET" && webBase !== "/" && path === webBase.slice(0, -1))
      return reply.redirect(webBase);
    if (serving && (request.method === "GET" || request.method === "HEAD") && path.startsWith(webBase)) {
      return reply.sendFile("index.html");
    }
    return reply
      .status(404)
      .send({ code: "not_found", message: `no route ${request.method} ${path}` } satisfies ErrorBody);
  });

  return app;
}
