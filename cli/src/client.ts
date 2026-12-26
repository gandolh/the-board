import {
  type AnswerRequest,
  type AnswerResponse,
  type BoardResponse,
  type CommentResponse,
  type DropResponse,
  type ErrorBody,
  type HoldRequest,
  type HoldResponse,
  type LeaveRequest,
  type LeaveResponse,
  type MoveRequest,
  type MoveResponse,
  type NeedsResponse,
  type QuestionsResponse,
  type ReleaseRequest,
  type ReleaseResponse,
  type RunsResponse,
  type SprintDetailResponse,
  type SprintsResponse,
  type StartRequest,
  type StartResponse,
  type StartSprintRequest,
  type StartSprintResponse,
  type SyncRequest,
  type SyncResponse,
  type TagsRequest,
  type TagsResponse,
  type Ticket,
  type TicketDetailResponse,
  type UpsertTicketRequest,
  type UpsertTicketResponse,
  type VisitRequest,
  type VisitResponse,
  UNAUTHORIZED,
} from "@brief-board/shared";
import { Rejected, Unreachable } from "./errors.js";

export const DEFAULT_TIMEOUT_MS = 30_000;

export class ApiRejected extends Rejected {
  readonly status: number;
  readonly body: ErrorBody;

  constructor(status: number, body: ErrorBody) {
    super(body.message);
    this.status = status;
    this.body = body;
  }
}

export class TokenRefused extends Error {
  readonly exitCode = 3;
  constructor() {
    super(
      "brief-board: the board refused the token: set BRIEF_BOARD_TOKEN in ~/.config/brief-board/env. Tell the owner and carry on without it.",
    );
  }
}

function jsonObject(text: string): object | undefined {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return undefined;
  }
  return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed) ? parsed : undefined;
}

export class BoardClient {
  readonly url: string;
  private readonly token: string | undefined;
  private readonly timeoutMs: number;

  constructor(url: string, token?: string, timeoutMs = DEFAULT_TIMEOUT_MS) {
    this.url = url;
    this.token = token;
    this.timeoutMs = timeoutMs;
  }

  /** `field` is one that this reply always has, an older board's too. A 2xx without it isn't the board's. */
  private async call<T>(method: string, path: string, field: keyof T, body?: unknown): Promise<T> {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers["content-type"] = "application/json";
    if (this.token) headers.authorization = `Bearer ${this.token}`;
    let res: Response;
    let text: string;
    try {
      res = await fetch(`${this.url}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      text = await res.text();
    } catch {
      throw new Unreachable(this.url);
    }
    const parsed = jsonObject(text);
    if (res.ok && parsed && Object.hasOwn(parsed, field)) return parsed as T;
    const error = parsed as Partial<ErrorBody> | undefined;
    if (res.ok || !error?.code) throw new Unreachable(this.url);
    if (res.status === 401 && error.code === UNAUTHORIZED) throw new TokenRefused();
    throw new ApiRejected(res.status, error as ErrorBody);
  }

  board(query: { tag?: string; doneDays?: number } = {}): Promise<BoardResponse> {
    const params = new URLSearchParams();
    if (query.tag) params.set("tag", query.tag);
    if (query.doneDays !== undefined) params.set("doneDays", String(query.doneDays));
    const qs = params.toString();
    return this.call("GET", `/api/board${qs ? `?${qs}` : ""}`, "lanes");
  }

  ticket(key: string): Promise<TicketDetailResponse> {
    return this.call("GET", `/api/tickets/${encodeURIComponent(key)}`, "ticket");
  }

  upsert(key: string, body: UpsertTicketRequest): Promise<UpsertTicketResponse> {
    return this.call("PUT", `/api/tickets/${encodeURIComponent(key)}`, "ticket", body);
  }

  tags(key: string, body: TagsRequest): Promise<TagsResponse> {
    return this.call("POST", `/api/tickets/${encodeURIComponent(key)}/tags`, "ticket", body);
  }

  move(key: string, body: MoveRequest): Promise<MoveResponse> {
    return this.call("POST", `/api/tickets/${encodeURIComponent(key)}/moves`, "ticket", body);
  }

  comment(
    key: string,
    body: { body: string; author?: string; questions?: string[] },
  ): Promise<Omit<CommentResponse, "ticket"> & { ticket?: Ticket }> {
    return this.call("POST", `/api/tickets/${encodeURIComponent(key)}/comments`, "comment", body);
  }

  start(key: string, body: StartRequest): Promise<StartResponse> {
    return this.call("POST", `/api/tickets/${encodeURIComponent(key)}/start`, "ticket", body);
  }

  release(key: string, body: ReleaseRequest): Promise<ReleaseResponse> {
    return this.call("POST", `/api/tickets/${encodeURIComponent(key)}/release`, "run", body);
  }

  hold(key: string, body: HoldRequest): Promise<HoldResponse> {
    return this.call("POST", `/api/tickets/${encodeURIComponent(key)}/hold`, "run", body);
  }

  drop(key: string, body: HoldRequest): Promise<DropResponse> {
    return this.call("POST", `/api/tickets/${encodeURIComponent(key)}/drop`, "run", body);
  }

  visit(key: string, body: VisitRequest): Promise<VisitResponse> {
    return this.call("POST", `/api/tickets/${encodeURIComponent(key)}/visit`, "visit", body);
  }

  leave(key: string, body: LeaveRequest): Promise<LeaveResponse> {
    return this.call("POST", `/api/tickets/${encodeURIComponent(key)}/leave`, "visit", body);
  }

  runs(): Promise<RunsResponse> {
    return this.call("GET", "/api/runs", "runs");
  }

  answer(key: string, number: number, body: AnswerRequest): Promise<AnswerResponse> {
    return this.call("POST", `/api/tickets/${encodeURIComponent(key)}/questions/${number}/answer`, "question", body);
  }

  needs(project?: string): Promise<NeedsResponse> {
    return this.call("GET", `/api/needs${project ? `?${new URLSearchParams({ project })}` : ""}`, "needs");
  }

  questions(project?: string): Promise<QuestionsResponse> {
    return this.call("GET", `/api/questions${project ? `?${new URLSearchParams({ project })}` : ""}`, "questions");
  }

  sync(body: SyncRequest): Promise<SyncResponse> {
    return this.call("POST", "/api/sync", "created", body);
  }

  sprints(): Promise<SprintsResponse> {
    return this.call("GET", "/api/sprints", "active");
  }

  sprint(number: number): Promise<SprintDetailResponse> {
    return this.call("GET", `/api/sprints/${number}`, "tickets");
  }

  startSprint(body: StartSprintRequest): Promise<StartSprintResponse> {
    return this.call("POST", "/api/sprints", "sprint", body);
  }
}
