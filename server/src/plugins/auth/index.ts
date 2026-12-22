import { createHash, timingSafeEqual } from "node:crypto";
import { UNAUTHORIZED, type ErrorBody } from "@brief-board/shared";
import type { FastifyRequest } from "fastify";
import fp from "fastify-plugin";
import { createWardClient, wardAuth, type Accounts, type WardClientOptions } from "../../../vendor/ward/ward-auth.js";
import { AUTH_ROUTE_PREFIX } from "../../config.js";
import { USER_ROLE } from "./accounts.js";

export const SESSION_COOKIE = "brief_board_session";

export interface AuthOptions {
  accounts: Accounts;
  token: string | undefined;
  publicOrigin: string;
  apiPrefix: string;
  webBase: string;
  ward: WardClientOptions | undefined;
  trustedProxies: readonly string[];
}

function isUnder(path: string, prefix: string): boolean {
  return path === prefix || path.startsWith(`${prefix}/`);
}

export function pathOf(url: string): string {
  return url.split("?")[0] ?? "";
}

const GUARDED_PREFIXES: readonly string[] = ["/api", AUTH_ROUTE_PREFIX];

function guardedPath(request: FastifyRequest): string {
  const route = request.routeOptions.url;
  if (route !== undefined && GUARDED_PREFIXES.some((prefix) => isUnder(route, prefix))) return route;
  return pathOf(request.url);
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

function bearerMatches(header: string | undefined, expected: Buffer): boolean {
  const match = /^Bearer\s+(\S+)\s*$/i.exec(header ?? "");
  const token = match?.[1];
  if (token === undefined) return false;
  return timingSafeEqual(digest(token), expected);
}

const PUBLIC_ROUTES: readonly string[] = ["GET /api/health"];

const SESSION_METHODS: ReadonlySet<string> = new Set(["GET", "HEAD"]);

export const auth = fp<AuthOptions>(
  async (app, options) => {
    const ward = options.ward && (await createWardClient(options.ward));
    const expected = options.token ? digest(options.token) : undefined;
    await app.register(wardAuth, {
      accounts: options.accounts,
      cookieName: SESSION_COOKIE,
      cookiePath: options.apiPrefix,
      publicOrigin: options.publicOrigin,
      routePrefix: AUTH_ROUTE_PREFIX,
      publicRoutes: PUBLIC_ROUTES,
      allowRename: false,
      isPublic: (request) => {
        const path = guardedPath(request);
        if (isUnder(path, "/api"))
          return expected !== undefined && bearerMatches(request.headers.authorization, expected);
        if (isUnder(path, AUTH_ROUTE_PREFIX)) return false;
        return true;
      },
      validateSession: (_resolved, request) =>
        isUnder(guardedPath(request), "/api") && !SESSION_METHODS.has(request.method)
          ? { ok: false, reason: "read_only_session" }
          : { ok: true },
      trustedProxies: options.trustedProxies,
      ...(ward && {
        ward: {
          client: ward,
          loginPath: `${options.webBase}login`,
          settingsPath: `${options.webBase}account`,
          afterSignInPath: options.webBase,
          roleFor: () => USER_ROLE,
        },
      }),
    });

    app.addHook("onSend", async (request, reply, payload) => {
      if (reply.statusCode !== 401 || typeof payload !== "string" || !isUnder(guardedPath(request), "/api"))
        return payload;
      let body: unknown;
      try {
        body = JSON.parse(payload);
      } catch {
        return payload;
      }
      if (typeof body !== "object" || body === null || !("error" in body) || "code" in body) return payload;
      const reason = (body as { reason?: unknown }).reason;
      const refused: ErrorBody & { reason?: string } = {
        code: UNAUTHORIZED,
        message:
          reason === "read_only_session"
            ? "a signed-in browser only reads the board; writes need the CLI's token"
            : "sign in, or send the CLI's token as Authorization: Bearer <token>",
        ...(typeof reason === "string" ? { reason } : {}),
      };
      return JSON.stringify(refused);
    });
  },
  { name: "auth" },
);
