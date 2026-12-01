import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { corpusRoot, readBoardName } from "./board-name.js";

export const DEFAULT_BOARD_URL = "http://127.0.0.1:8806";

export interface Context {
  env: NodeJS.ProcessEnv;
  cwd: string;
  home: string;
  out: (line: string) => void;
  err: (line: string) => void;
}

export function repoRoot(cwd: string): string | null {
  try {
    return execFileSync("git", ["rev-parse", "--show-toplevel"], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
}

function readVarFrom(file: string, name: "BRIEF_BOARD_URL" | "BRIEF_BOARD_TOKEN"): string | undefined {
  if (!existsSync(file)) return undefined;
  const pattern = new RegExp(`^\\s*(?:export\\s+)?${name}\\s*=\\s*(.*?)\\s*$`);
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = pattern.exec(line);
    if (!match) continue;
    const value = (match[1] ?? "").replace(/^(['"])(.*)\1$/, "$2").trim();
    if (value) return value;
  }
  return undefined;
}

export function readBoardUrlFrom(file: string): string | undefined {
  return readVarFrom(file, "BRIEF_BOARD_URL");
}

function userConfig(ctx: Context): string {
  return join(ctx.home, ".config", "brief-board", "env");
}

export type BoardUrlSource = "environment" | "repo .env" | "user config" | "default";

export function boardUrl(ctx: Context, root: string | null): { url: string; source: BoardUrlSource } {
  const trim = (url: string) => url.replace(/\/+$/, "");
  const fromEnv = ctx.env.BRIEF_BOARD_URL?.trim();
  if (fromEnv) return { url: trim(fromEnv), source: "environment" };
  const fromRepo = root ? readBoardUrlFrom(join(root, ".env")) : undefined;
  if (fromRepo) return { url: trim(fromRepo), source: "repo .env" };
  const fromUser = readBoardUrlFrom(userConfig(ctx));
  if (fromUser) return { url: trim(fromUser), source: "user config" };
  return { url: DEFAULT_BOARD_URL, source: "default" };
}

export function boardToken(ctx: Context): string | undefined {
  return ctx.env.BRIEF_BOARD_TOKEN?.trim() || readVarFrom(userConfig(ctx), "BRIEF_BOARD_TOKEN");
}

export function projectOf(cwd: string, root: string | null, flag: string | undefined): string | null {
  if (flag) return flag;
  if (!root) return null;
  return readBoardName(corpusRoot(cwd, root)) ?? basename(root);
}
