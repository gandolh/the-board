import {
  boardResponseSchema,
  doneResponseSchema,
  headerResponseSchema,
  needsResponseSchema,
  sprintDetailResponseSchema,
  sprintsResponseSchema,
  ticketDetailResponseSchema,
  visitsResponseSchema,
  type BoardResponse,
  type DoneResponse,
  type HeaderResponse,
  type NeedsResponse,
  type SprintDetailResponse,
  type SprintsResponse,
  type TicketDetailResponse,
  type VisitsResponse,
} from "@brief-board/shared";
import { API_BASE } from "./base";

export class Unauthorized extends Error {
  override readonly name = "Unauthorized";
}

const unauthorizedListeners = new Set<() => void>();

export function onUnauthorized(listener: () => void): () => void {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

async function get<T>(path: string, parse: (value: unknown) => T, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { method: "GET", headers: { accept: "application/json" }, signal });
  if (res.status === 401) {
    for (const listener of unauthorizedListeners) listener();
    throw new Unauthorized(`${path} needs a session`);
  }
  if (!res.ok) throw new Error(`${path} answered ${res.status}`);
  return parse(await res.json());
}

export function fetchBoard(signal?: AbortSignal): Promise<BoardResponse> {
  return get("/api/board", (v) => boardResponseSchema.parse(v), signal);
}

/** The board and its visits as one answer, so that whoever moves in either walks at the same time. */
export async function fetchRooms(signal?: AbortSignal): Promise<BoardResponse & { visits: VisitsResponse }> {
  const [board, visits] = await Promise.all([
    fetchBoard(signal),
    get("/api/visits", (v) => visitsResponseSchema.parse(v), signal),
  ]);
  return { ...board, visits };
}

export function fetchDone(signal?: AbortSignal): Promise<DoneResponse> {
  return get("/api/done", (v) => doneResponseSchema.parse(v), signal);
}

export function fetchHeader(signal?: AbortSignal): Promise<HeaderResponse> {
  return get("/api/header", (v) => headerResponseSchema.parse(v), signal);
}

export function fetchNeeds(signal?: AbortSignal): Promise<NeedsResponse> {
  return get("/api/needs", (v) => needsResponseSchema.parse(v), signal);
}

export function fetchSprints(signal?: AbortSignal): Promise<SprintsResponse> {
  return get("/api/sprints", (v) => sprintsResponseSchema.parse(v), signal);
}

export function fetchSprint(number: number, signal?: AbortSignal): Promise<SprintDetailResponse> {
  return get(`/api/sprints/${number}`, (v) => sprintDetailResponseSchema.parse(v), signal);
}

export function fetchTicket(key: string, signal?: AbortSignal): Promise<TicketDetailResponse> {
  return get(`/api/tickets/${encodeURIComponent(key)}`, (v) => ticketDetailResponseSchema.parse(v), signal);
}
