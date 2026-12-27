import { z } from "zod";
import { TODO_SLUG, ticketKeySchema } from "./key.js";
import { messageRoleSchema, type MoveRule } from "./moves.js";
import { statusSchema } from "./status.js";

const timestamp = z.string().datetime();

export const SUMMARY_SOURCES = ["agent", "sync"] as const;
export const summarySourceSchema = z.enum(SUMMARY_SOURCES);
export type SummarySource = z.infer<typeof summarySourceSchema>;

export const RUN_ENDINGS = ["moved", "released", "stale"] as const;
export const runEndingSchema = z.enum(RUN_ENDINGS);
export type RunEnding = z.infer<typeof runEndingSchema>;

export const runSchema = z.object({
  id: z.number().int(),
  author: z.string(),
  message: z.string().nullable(),
  startedAt: timestamp,
  lastHeardAt: timestamp,
  stale: z.boolean(),
  endedAt: timestamp.nullable(),
  ended: runEndingSchema.nullable(),
  endedTo: statusSchema.nullable(),
});
export type Run = z.infer<typeof runSchema>;

export const HOLD_KINDS = ["port", "pid", "container", "path"] as const;
export const holdKindSchema = z.enum(HOLD_KINDS);
export type HoldKind = z.infer<typeof holdKindSchema>;

export const holdSchema = z.object({
  kind: holdKindSchema,
  value: z.string(),
  heldAt: timestamp,
});
export type Hold = z.infer<typeof holdSchema>;

export const runWithHoldsSchema = runSchema.extend({ holds: z.array(holdSchema) });
export type RunWithHolds = z.infer<typeof runWithHoldsSchema>;

/** An agent, other than the run's own, at work on a ticket, reported by the session that sent it. */
export const visitSchema = z.object({
  id: z.number().int(),
  agent: z.string(),
  author: z.string(),
  startedAt: timestamp,
  endedAt: timestamp.nullable(),
  /** Open for longer than any agent takes: nobody said that it left. */
  stale: z.boolean(),
});
export type Visit = z.infer<typeof visitSchema>;

export const questionSchema = z.object({
  number: z.number().int().positive(),
  text: z.string(),
  author: z.string(),
  askedAt: timestamp,
  answer: z.string().nullable(),
  answeredBy: z.string().nullable(),
  answeredAt: timestamp.nullable(),
});
export type Question = z.infer<typeof questionSchema>;

const calendarDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const sprintSchema = z.object({
  number: z.number().int().positive(),
  startedOn: calendarDay,
  endedOn: calendarDay.nullable(),
  doneCount: z.number().int().nonnegative(),
});
export type Sprint = z.infer<typeof sprintSchema>;

export const ticketSchema = z.object({
  key: z.string(),
  project: z.string(),
  number: z.number().int().nonnegative().nullable(),
  title: z.string(),
  summary: z.string(),
  summarySource: summarySourceSchema,
  briefPath: z.string(),
  tags: z.array(z.string()),
  status: statusSchema,
  hidden: z.boolean(),
  createdAt: timestamp,
  updatedAt: timestamp,
  statusChangedAt: timestamp,
  run: runSchema.nullable(),
  openQuestions: z.number().int().nonnegative(),
  blockedBy: z.string().nullable(),
  sprint: z.number().int().positive(),
});
export type Ticket = z.infer<typeof ticketSchema>;

export function openRun(ticket: Pick<Ticket, "run">): Run | null {
  return ticket.run && ticket.run.endedAt === null ? ticket.run : null;
}

export const commentSchema = z.object({
  id: z.number().int(),
  author: z.string(),
  body: z.string(),
  role: messageRoleSchema.nullable(),
  move: z.object({ from: statusSchema, to: statusSchema }).nullable(),
  createdAt: timestamp,
});
export type Comment = z.infer<typeof commentSchema>;

export const HISTORY_VIA = ["move", "sync"] as const;

export const historyEventSchema = z.object({
  from: statusSchema.nullable(),
  to: statusSchema,
  author: z.string(),
  via: z.enum(HISTORY_VIA),
  at: timestamp,
});
export type HistoryEvent = z.infer<typeof historyEventSchema>;

export const TAG_CHANGES = ["added", "removed"] as const;

export const tagEventSchema = z.object({
  tag: z.string(),
  change: z.enum(TAG_CHANGES),
  author: z.string(),
  at: timestamp,
});
export type TagEvent = z.infer<typeof tagEventSchema>;

export const moveRuleSchema = z.object({
  from: statusSchema,
  to: statusSchema,
  message: z.enum(["optional", "required"]),
  role: messageRoleSchema,
}) satisfies z.ZodType<MoveRule>;

export const UNAUTHORIZED = "unauthorized";

export const SYNC_OWNED = "sync_owned";

export const errorBodySchema = z.object({
  code: z.string(),
  message: z.string(),
  allowed: z.array(moveRuleSchema).optional(),
});
export type ErrorBody = z.infer<typeof errorBodySchema>;

const author = z.string().trim().min(1).max(100).optional();

const questions = z.array(z.string().trim().min(1).max(2000)).max(20).optional();

export const healthResponseSchema = z.object({ ok: z.literal(true) });
export type HealthResponse = z.infer<typeof healthResponseSchema>;

export const DEFAULT_DONE_DAYS = 14;

const doneDays = z.coerce.number().int().min(0).max(3650).default(DEFAULT_DONE_DAYS);

export const boardQuerySchema = z.object({
  tag: z.string().min(1).optional(),
  doneDays,
});
export type BoardQuery = z.infer<typeof boardQuerySchema>;

export const laneSchema = z.object({
  project: z.string(),
  tickets: z.array(ticketSchema),
});
export type Lane = z.infer<typeof laneSchema>;

export const boardResponseSchema = z.object({
  sprint: sprintSchema.pick({ number: true, startedOn: true }),
  lanes: z.array(laneSchema),
});
export type BoardResponse = z.infer<typeof boardResponseSchema>;

export const headerResponseSchema = z.object({
  sprint: boardResponseSchema.shape.sprint,
  blocked: z.number().int().nonnegative(),
});
export type HeaderResponse = z.infer<typeof headerResponseSchema>;

export const doneQuerySchema = z.object({
  tag: z.string().min(1).optional(),
  olderThanDays: doneDays,
});
export type DoneQuery = z.infer<typeof doneQuerySchema>;

export const doneResponseSchema = z.object({ tickets: z.array(ticketSchema) });
export type DoneResponse = z.infer<typeof doneResponseSchema>;

export const SPRINT_CLOSED = "sprint_closed";

export const SPRINT_CHANGED = "sprint_changed";

export const sprintsResponseSchema = z.object({
  active: sprintSchema,
  closed: z.array(sprintSchema),
});
export type SprintsResponse = z.infer<typeof sprintsResponseSchema>;

export const sprintParamsSchema = z.object({ number: z.coerce.number().int().positive() });

export const sprintDetailResponseSchema = z.object({
  sprint: sprintSchema,
  tickets: z.array(ticketSchema),
});
export type SprintDetailResponse = z.infer<typeof sprintDetailResponseSchema>;

export const startSprintRequestSchema = z.object({ number: z.number().int().positive() });
export type StartSprintRequest = z.infer<typeof startSprintRequestSchema>;

export const startSprintResponseSchema = z.object({
  sprint: sprintSchema,
  closed: sprintSchema,
  moved: z.number().int().nonnegative(),
});
export type StartSprintResponse = z.infer<typeof startSprintResponseSchema>;

export const ticketParamsSchema = z.object({ key: ticketKeySchema });

export const ticketDetailResponseSchema = z.object({
  ticket: ticketSchema,
  comments: z.array(commentSchema),
  history: z.array(historyEventSchema),
  runs: z.array(runWithHoldsSchema),
  questions: z.array(questionSchema),
  tagEvents: z.array(tagEventSchema).optional(),
  visits: z.array(visitSchema).optional(),
});
export type TicketDetailResponse = z.infer<typeof ticketDetailResponseSchema>;

export const upsertTicketRequestSchema = z.object({
  title: z.string().trim().min(1).max(300),
  summary: z.string().max(2000),
  briefPath: z.string().min(1).max(500),
  tags: z.array(z.string().trim().min(1).max(50)).max(20).optional(),
});
export type UpsertTicketRequest = z.input<typeof upsertTicketRequestSchema>;

export const upsertTicketResponseSchema = z.object({
  created: z.boolean(),
  ticket: ticketSchema,
});
export type UpsertTicketResponse = z.infer<typeof upsertTicketResponseSchema>;

export const moveRequestSchema = z.object({
  to: statusSchema,
  message: z.string().max(10_000).optional(),
  author,
  of: author,
  questions,
});
export type MoveRequest = z.infer<typeof moveRequestSchema>;

export const moveResponseSchema = z.object({
  ticket: ticketSchema,
  comment: commentSchema.nullable(),
  endedRun: runWithHoldsSchema.nullable(),
  questions: z.array(questionSchema),
});
export type MoveResponse = z.infer<typeof moveResponseSchema>;

export const commentRequestSchema = z.object({
  body: z.string().trim().min(1).max(10_000),
  author,
  questions,
});
export type CommentRequest = z.infer<typeof commentRequestSchema>;

export const commentResponseSchema = z.object({
  ticket: ticketSchema,
  comment: commentSchema,
  questions: z.array(questionSchema),
});
export type CommentResponse = z.infer<typeof commentResponseSchema>;

export const startRequestSchema = z.object({
  message: z.string().max(10_000).optional(),
  author,
  questions,
});
export type StartRequest = z.infer<typeof startRequestSchema>;

export const startResponseSchema = z.object({
  ticket: ticketSchema,
  resumed: z.boolean(),
  comment: commentSchema.nullable(),
  passedFrom: runSchema.nullable(),
  questions: z.array(questionSchema),
});
export type StartResponse = z.infer<typeof startResponseSchema>;

export const TAG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const MAX_TAGS = 20;

const tagToAdd = z
  .string()
  .trim()
  .max(50)
  .regex(TAG_PATTERN, { error: "a tag is lower-case words joined by hyphens, like server-structure" });
const tagToRemove = z.string().trim().min(1).max(50);

export const tagsRequestSchema = z
  .object({
    add: z.array(tagToAdd).max(MAX_TAGS).default([]),
    remove: z.array(tagToRemove).max(MAX_TAGS).default([]),
    author,
  })
  .refine((body) => body.add.length + body.remove.length > 0, { error: "name at least one tag" })
  .refine((body) => !body.add.some((tag) => body.remove.includes(tag)), {
    error: "a tag cannot be added and removed at once",
  });
export type TagsRequest = z.input<typeof tagsRequestSchema>;

export const tagsResponseSchema = z.object({
  ticket: ticketSchema,
  added: z.array(z.string()),
  removed: z.array(z.string()),
});
export type TagsResponse = z.infer<typeof tagsResponseSchema>;

export const TOO_MANY_TAGS = "too_many_tags";

export const NO_OPEN_RUN = "no_open_run";

export const RUN_OF_ANOTHER = "run_of_another";

export const releaseRequestSchema = z.object({
  message: z.string().trim().min(1).max(10_000),
  author,
  of: author,
});
export type ReleaseRequest = z.infer<typeof releaseRequestSchema>;

export const releaseResponseSchema = z.object({
  ticket: ticketSchema,
  run: runWithHoldsSchema,
  comment: commentSchema,
});
export type ReleaseResponse = z.infer<typeof releaseResponseSchema>;

export const openRunEntrySchema = z.object({
  key: z.string(),
  project: z.string(),
  title: z.string(),
  run: runWithHoldsSchema,
});
export type OpenRunEntry = z.infer<typeof openRunEntrySchema>;

export const runsResponseSchema = z.object({ runs: z.array(openRunEntrySchema) });
export type RunsResponse = z.infer<typeof runsResponseSchema>;

export const NOT_HELD = "not_held";

export const holdRequestSchema = z.object({
  kind: holdKindSchema,
  value: z.string().trim().min(1).max(500),
});
export type HoldRequest = z.infer<typeof holdRequestSchema>;

export const holdResponseSchema = z.object({
  held: z.boolean(),
  run: runWithHoldsSchema,
  clashes: z.array(openRunEntrySchema),
});
export type HoldResponse = z.infer<typeof holdResponseSchema>;

export const dropResponseSchema = z.object({
  run: runWithHoldsSchema,
});
export type DropResponse = z.infer<typeof dropResponseSchema>;

export const agentTypeSchema = z
  .string()
  .trim()
  .regex(/^(?=.{1,50}$)[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    error: "an agent type is lower-case words joined by hyphens, 50 characters at most, like design-critic",
  });

export const visitRequestSchema = z.object({ agent: agentTypeSchema, author });
export type VisitRequest = z.infer<typeof visitRequestSchema>;

export const visitResponseSchema = z.object({
  visit: visitSchema,
  /** How many visits by this agent type are open on the ticket now, this one too. */
  open: z.number().int().positive(),
});
export type VisitResponse = z.infer<typeof visitResponseSchema>;

export const leaveRequestSchema = z.object({ agent: agentTypeSchema });
export type LeaveRequest = z.infer<typeof leaveRequestSchema>;

export const leaveResponseSchema = z.object({
  /** Null when none was open. */
  visit: visitSchema.nullable(),
  open: z.number().int().nonnegative(),
});
export type LeaveResponse = z.infer<typeof leaveResponseSchema>;

export const visitEntrySchema = z.object({
  key: z.string(),
  project: z.string(),
  title: z.string(),
  visit: visitSchema,
});
export type VisitEntry = z.infer<typeof visitEntrySchema>;

export const visitsResponseSchema = z.object({
  /** Every open visit in the active sprint, the longest first. */
  open: z.array(visitEntrySchema),
  /** For each agent type the visit it was last heard of on, in any sprint. */
  latest: z.array(visitEntrySchema),
});
export type VisitsResponse = z.infer<typeof visitsResponseSchema>;

export const QUESTION_NOT_OPEN = "question_not_open";

export const questionParamsSchema = z.object({ key: ticketKeySchema, number: z.coerce.number().int().positive() });

export const answerRequestSchema = z.object({
  answer: z.string().trim().min(1).max(10_000),
  author,
});
export type AnswerRequest = z.infer<typeof answerRequestSchema>;

export const answerResponseSchema = z.object({
  ticket: ticketSchema,
  question: questionSchema,
  comment: commentSchema,
});
export type AnswerResponse = z.infer<typeof answerResponseSchema>;

export const questionsQuerySchema = z.object({
  project: z.string().min(1).optional(),
});

export const openQuestionEntrySchema = z.object({
  key: z.string(),
  project: z.string(),
  title: z.string(),
  status: statusSchema,
  question: questionSchema,
});
export type OpenQuestionEntry = z.infer<typeof openQuestionEntrySchema>;

export const questionsResponseSchema = z.object({ questions: z.array(openQuestionEntrySchema) });
export type QuestionsResponse = z.infer<typeof questionsResponseSchema>;

export const NEED_KINDS = ["question", "blocked", "stale_run", "ready_for_test", "ready_for_deploy"] as const;
export const needKindSchema = z.enum(NEED_KINDS);
export type NeedKind = z.infer<typeof needKindSchema>;

export const needsQuerySchema = z.object({
  project: z.string().min(1).optional(),
});

export const needSchema = z.object({
  kind: needKindSchema,
  key: z.string(),
  project: z.string(),
  title: z.string(),
  status: statusSchema,
  reason: z.string(),
  by: z.string(),
  since: timestamp,
});
export type Need = z.infer<typeof needSchema>;

export const needsResponseSchema = z.object({ needs: z.array(needSchema) });
export type NeedsResponse = z.infer<typeof needsResponseSchema>;

export const BRIEF_STATES = ["todo", "blocked", "done", "superseded"] as const;
export const briefStateSchema = z.enum(BRIEF_STATES);
export type BriefState = z.infer<typeof briefStateSchema>;

export const syncBriefSchema = z.object({
  number: z.number().int().nonnegative(),
  title: z.string().min(1),
  summary: z.string(),
  briefPath: z.string().min(1),
  state: briefStateSchema,
  blockedBy: z.string().nullable().optional(),
});
export type SyncBrief = z.infer<typeof syncBriefSchema>;

export const BLOCKED_BY_NOT_GIVEN = "not given";

export const syncTodoSchema = z.object({
  slug: z.string().regex(TODO_SLUG),
  title: z.string().min(1),
  summary: z.string(),
  path: z.string().min(1),
  blockedBy: z.string().nullable().optional(),
});
export type SyncTodo = z.infer<typeof syncTodoSchema>;

export const syncProjectSchema = z.object({
  project: z.string().min(1),
  briefs: z.array(syncBriefSchema),
  todos: z.array(syncTodoSchema).optional(),
});
export type SyncProject = z.infer<typeof syncProjectSchema>;

export const syncRequestSchema = z.object({ projects: z.array(syncProjectSchema) });
export type SyncRequest = z.infer<typeof syncRequestSchema>;

const count = z.number().int().nonnegative();

export const syncResponseSchema = z.object({
  created: count,
  updated: count,
  unchanged: count,
  todos: z.object({ created: count, updated: count, unchanged: count, removed: count }),
  warnings: z.array(z.string()),
});
export type SyncResponse = z.infer<typeof syncResponseSchema>;
