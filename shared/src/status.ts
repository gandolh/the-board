import { z } from "zod";

export const STATUSES = [
  "backlog",
  "todo",
  "in_progress",
  "blocked",
  "ready_for_test",
  "ready_for_deploy",
  "done",
] as const;
export const statusSchema = z.enum(STATUSES);
export type Status = z.infer<typeof statusSchema>;

export const STATUS_LABELS: Record<Status, string> = {
  backlog: "Backlog",
  todo: "To Do",
  in_progress: "In Progress",
  blocked: "Blocked",
  ready_for_test: "Ready for test",
  ready_for_deploy: "Ready for deploy",
  done: "Done",
};
