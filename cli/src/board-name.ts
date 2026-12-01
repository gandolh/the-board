import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { formatKey, parseKey } from "@brief-board/shared";
import { UsageError } from "./errors.js";

export const BOARD_NAME_FILE = join("corpus", "board-name");

export function readBoardName(dir: string): string | null {
  const file = join(dir, BOARD_NAME_FILE);
  if (!existsSync(file)) return null;
  const name = readFileSync(file, "utf8").split(/\r?\n/)[0]?.trim() ?? "";
  if (parseKey(formatKey(name, 1))?.project !== name) {
    throw new UsageError(
      `${file}: "${name}" is not a project name; use letters, digits, dots, dashes and underscores, ending in a letter, digit, dot or underscore`,
    );
  }
  return name;
}

function hasCorpus(dir: string): boolean {
  try {
    return statSync(join(dir, "corpus")).isDirectory();
  } catch {
    return false;
  }
}

export function corpusRoot(cwd: string, root: string): string {
  if (relative(root, cwd).startsWith("..")) return root;
  for (let dir = cwd; ; dir = dirname(dir)) {
    if (hasCorpus(dir)) return dir;
    if (dir === root || dirname(dir) === dir) return root;
  }
}
