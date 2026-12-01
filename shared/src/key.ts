import { z } from "zod";

export interface TicketKey {
  project: string;
  number: number;
}

const KEY = /^([A-Za-z0-9._-]*[A-Za-z0-9._])-(\d+)$/;

export function parseKey(key: string): TicketKey | null {
  const match = KEY.exec(key.trim());
  if (!match) return null;
  const [, project, digits] = match;
  if (!project || !digits) return null;
  const number = Number.parseInt(digits, 10);
  return Number.isSafeInteger(number) ? { project, number } : null;
}

export function formatKey(project: string, number: number): string {
  return `${project}-${String(number).padStart(2, "0")}`;
}

export function normalizeKey(key: string): string | null {
  const parsed = parseKey(key);
  return parsed ? formatKey(parsed.project, parsed.number) : null;
}

export const keySchema = z.string().transform((value, ctx) => {
  const key = normalizeKey(value);
  if (!key) {
    ctx.addIssue({ code: "custom", message: `"${value}" is not a ticket key (<project>-<number>)` });
    return z.NEVER;
  }
  return key;
});

export interface TodoKey {
  project: string;
  slug: string;
}

export const TODO_SLUG = /^[A-Za-z0-9._-]+$/;

const TODO_KEY = /^([A-Za-z0-9._-]*[A-Za-z0-9._]):([A-Za-z0-9._-]+)$/;

export function parseTodoKey(key: string): TodoKey | null {
  const match = TODO_KEY.exec(key.trim());
  if (!match) return null;
  const [, project, slug] = match;
  return project && slug ? { project, slug } : null;
}

export function formatTodoKey(project: string, slug: string): string {
  return `${project}:${slug}`;
}

export function normalizeTicketKey(key: string): string | null {
  const todo = parseTodoKey(key);
  return todo ? formatTodoKey(todo.project, todo.slug) : normalizeKey(key);
}

export const ticketKeySchema = z.string().transform((value, ctx) => {
  const key = normalizeTicketKey(value);
  if (!key) {
    ctx.addIssue({
      code: "custom",
      message: `"${value}" is not a ticket key (<project>-<number>, or <project>:<todo> for a todo's)`,
    });
    return z.NEVER;
  }
  return key;
});
