import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { wardClientOptionsFromEnv, type WardClientOptions } from "../vendor/ward/ward-auth.js";

const REPO_ROOT = fileURLToPath(new URL("../../", import.meta.url));

export const DEFAULT_STALE_HOURS = 4;

export const AUTH_ROUTE_PREFIX = "/auth";

export const WARD_CALLBACK_PATH = `${AUTH_ROUTE_PREFIX}/ward/callback`;

export const MIN_TOKEN_LENGTH = 32;

export interface Config {
  host: string;
  port: number;
  dbPath: string | undefined;
  publicOrigin: string;
  apiPrefix: string;
  webBase: string;
  ward: WardClientOptions | undefined;
  trustedProxies: string[];
  token: string | undefined;
  staleHours: number;
}

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (typeof value === "string" && value.trim() === "" ? undefined : value), schema.optional());

const envSchema = z.object({
  HOST: optional(z.string()).transform((value) => value ?? "127.0.0.1"),
  PORT: optional(
    z.coerce.number<string>().int().min(1).max(65535, { message: "PORT must be a port number (1-65535)." }),
  ).transform((value) => value ?? 8806),
  BRIEF_BOARD_DB: optional(z.string()),
  PUBLIC_ORIGIN: optional(
    z.string().refine((value) => URL.canParse(value) && new URL(value).origin === value, {
      message: "PUBLIC_ORIGIN must be a bare origin such as https://example.com: no path and no trailing slash.",
    }),
  ).transform((value) => value ?? "http://localhost:5178"),
  BRIEF_BOARD_API_PREFIX: optional(
    z.string().regex(/^\/[^\s?#]*[^/\s?#]$/, {
      message: "BRIEF_BOARD_API_PREFIX must be a path such as /brief-board-api: a leading slash and no trailing slash.",
    }),
  ).transform((value) => value ?? "/brief-board-api"),
  BRIEF_BOARD_BASE: optional(
    z.string().regex(/^\/([^\s?#]*\/)?$/, {
      message: "BRIEF_BOARD_BASE must be a path such as /brief-board/: a leading and a trailing slash.",
    }),
  ).transform((value) => value ?? "/brief-board/"),
  BRIEF_BOARD_STALE_HOURS: optional(
    z.coerce
      .number<string>()
      .positive({ message: "BRIEF_BOARD_STALE_HOURS must be a number of hours above 0, such as 4." }),
  ).transform((value) => value ?? DEFAULT_STALE_HOURS),
  BRIEF_BOARD_TOKEN: optional(
    z
      .string()
      .transform((value) => value.trim())
      .refine((value) => value.length >= MIN_TOKEN_LENGTH, {
        message: `BRIEF_BOARD_TOKEN is shorter than ${MIN_TOKEN_LENGTH} characters, so it is most likely a placeholder. Make one with \`openssl rand -base64 32\`, or leave it empty.`,
      }),
  ),
});

function describe(issue: z.core.$ZodIssue): string {
  const key = String(issue.path[0] ?? "");
  return issue.message.startsWith(key) ? issue.message : `${key}: ${issue.message}`;
}

function wardSettings(
  env: NodeJS.ProcessEnv,
  apiPrefix: string | undefined,
  problems: string[],
): WardClientOptions | undefined {
  let ward: WardClientOptions | undefined;
  try {
    ward = wardClientOptionsFromEnv(env);
  } catch (error) {
    problems.push(
      `${error instanceof Error ? error.message : String(error)}. Set all of them, or leave WARD_OIDC_ISSUER empty for local accounts only.`,
    );
    return undefined;
  }
  if (ward === undefined || apiPrefix === undefined) return ward;
  const expected = `${apiPrefix}${WARD_CALLBACK_PATH}`;
  if (!URL.canParse(ward.redirectUri) || new URL(ward.redirectUri).pathname !== expected) {
    problems.push(
      `WARD_OIDC_REDIRECT_URI must be the callback as the browser reaches it: the board's origin, then ${expected}.`,
    );
  }
  return ward;
}

function trustedProxies(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter((entry) => entry !== "");
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const problems: string[] = [];
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) problems.push(...parsed.error.issues.map(describe));
  const apiPrefix = parsed.success ? parsed.data.BRIEF_BOARD_API_PREFIX : undefined;
  const ward = wardSettings(env, apiPrefix, problems);
  if (!parsed.success || problems.length > 0) throw new ConfigError(problems.join("\n"));
  const values = parsed.data;
  return {
    host: values.HOST,
    port: values.PORT,
    dbPath: values.BRIEF_BOARD_DB,
    publicOrigin: values.PUBLIC_ORIGIN,
    apiPrefix: values.BRIEF_BOARD_API_PREFIX,
    webBase: values.BRIEF_BOARD_BASE,
    ward,
    trustedProxies: trustedProxies(env.AUTH_TRUSTED_PROXIES),
    token: values.BRIEF_BOARD_TOKEN,
    staleHours: values.BRIEF_BOARD_STALE_HOURS,
  };
}

export const WEB_DIST = resolve(REPO_ROOT, "web/dist");

export function loadEnvFile(): void {
  try {
    process.loadEnvFile(`${REPO_ROOT}.env`);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
  }
}

export function resolveDbPath(configured: string | undefined): string {
  return configured ? resolve(configured) : resolve(REPO_ROOT, "data/brief-board.sqlite");
}

export interface SeedConfig {
  username: string;
  password: string;
  dbPath: string;
}

export function loadSeedConfig(env: NodeJS.ProcessEnv = process.env): SeedConfig {
  return {
    username: env.SEED_USERNAME?.trim() ?? "",
    password: env.SEED_PASSWORD ?? "",
    dbPath: resolveDbPath(env.BRIEF_BOARD_DB?.trim()),
  };
}
