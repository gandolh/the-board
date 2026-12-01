import { z } from "zod";
import type { Status } from "./status.js";

export const MESSAGE_ROLES = [
  "conclusion",
  "block_reason",
  "test_notes",
  "deploy_steps",
  "confirmation",
  "comment",
] as const;
export const messageRoleSchema = z.enum(MESSAGE_ROLES);
export type MessageRole = z.infer<typeof messageRoleSchema>;

export interface MoveRule {
  from: Status;
  to: Status;
  message: "optional" | "required";
  role: MessageRole;
}

export const MOVES: readonly MoveRule[] = [
  { from: "todo", to: "in_progress", message: "optional", role: "comment" },
  { from: "in_progress", to: "blocked", message: "required", role: "block_reason" },
  { from: "in_progress", to: "ready_for_test", message: "required", role: "test_notes" },
  { from: "in_progress", to: "ready_for_deploy", message: "required", role: "deploy_steps" },
  { from: "in_progress", to: "done", message: "optional", role: "conclusion" },
  { from: "blocked", to: "in_progress", message: "required", role: "comment" },
  { from: "blocked", to: "done", message: "required", role: "confirmation" },
  { from: "ready_for_test", to: "in_progress", message: "required", role: "comment" },
  { from: "ready_for_test", to: "ready_for_deploy", message: "optional", role: "comment" },
  { from: "ready_for_test", to: "done", message: "optional", role: "conclusion" },
  { from: "ready_for_deploy", to: "in_progress", message: "required", role: "comment" },
  { from: "ready_for_deploy", to: "done", message: "optional", role: "conclusion" },
];

export function movesFrom(from: Status): MoveRule[] {
  return MOVES.filter((rule) => rule.from === from);
}

export type MoveErrorCode = "move_not_allowed" | "message_required";

export type MoveCheck = { ok: true; rule: MoveRule } | { ok: false; code: MoveErrorCode; allowed: MoveRule[] };

export function checkMove(from: Status, to: Status, message?: string | null): MoveCheck {
  const allowed = movesFrom(from);
  const rule = allowed.find((candidate) => candidate.to === to);
  if (!rule) return { ok: false, code: "move_not_allowed", allowed };
  if (rule.message === "required" && !message?.trim()) return { ok: false, code: "message_required", allowed };
  return { ok: true, rule };
}
