import type { Lane } from "@brief-board/shared";
import { LOUNGE_PLACES } from "./art/places";
import { lastOf, NO_RUNS, PLACES_TO_WORK, roomsOf, type RoomRun } from "./rooms";

/** Who has a desk in the lounge, by the agent's own name. */
export type AgentName = keyof typeof LOUNGE_PLACES.desks;
/** Who can be drawn. The helper stands for every name that is no agent's. */
export type Character = AgentName | "helper";

export const AGENTS = Object.keys(LOUNGE_PLACES.desks) as AgentName[];

const BUILDER = /^(builder$|builder-|build-|redesign-)/;

export function characterOf(author: string): Character {
  if (author === "controller") return "controller";
  return BUILDER.test(author) ? "brief-builder" : "helper";
}

export type Place =
  | { at: "desk"; agent: AgentName }
  /** One of the four places around a project's object. */
  | { at: "work"; project: string; spot: number }
  /** Behind a room's door, out of sight. Null is the lounge. */
  | { at: "door"; project: string | null };

export interface Figure {
  id: string;
  character: Character;
  /** The run's author as stored, or the agent's own name at its desk. */
  name: string;
  place: Place;
  asleep: boolean;
}

export interface Agent {
  name: AgentName;
  /** The projects where it has an open run. */
  out: string[];
  /** The run of it that ended last. */
  last?: RoomRun;
  /** No run on the board is ever this agent's, so nobody can say what it did. */
  silent?: true;
  text: string;
}

/** These two sign their runs, so the board knows when they last had one. */
const SIGNS_RUNS: readonly Character[] = ["brief-builder", "controller"];

const listed = (names: readonly string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

/** The 14 agents, and what the board knows about each. */
export function agentsOf(lanes: readonly Lane[], now: Date): Agent[] {
  const open = roomsOf(lanes, now).flatMap(({ project, runs }) =>
    runs.filter((run) => run.open).map((run) => ({ project, character: characterOf(run.author) })),
  );
  const tickets = lanes.flatMap((lane) => lane.tickets);
  return AGENTS.map((name) => {
    if (!SIGNS_RUNS.includes(name)) return { name, out: [], text: "Doesn't report yet.", silent: true };
    const mine = open.filter(({ character }) => character === name);
    if (mine.length > 0) {
      const out = [...new Set(mine.map(({ project }) => project))];
      const runs = mine.length === 1 ? "An open run in" : `${mine.length} open runs, in`;
      return { name, out, text: `${runs} ${listed(out)}.` };
    }
    const signed = tickets.filter(({ run }) => run && characterOf(run.author) === name);
    const [last] = lastOf(signed, now);
    return last ? { name, out: [], last, text: `Last: ${last.key}, ${last.text}` } : { name, out: [], text: NO_RUNS };
  });
}

/** The places of a room's first runs: who had one keeps it, and the others take what is free. */
function spotsIn(ids: readonly string[], had: ReadonlyMap<string, number>): number[] {
  const kept = ids.map((id) => had.get(id));
  const free = Array.from({ length: PLACES_TO_WORK }, (_, spot) => spot).filter((spot) => !kept.includes(spot));
  return kept.map((spot) => spot ?? free.shift() ?? 0);
}

/** Who stands where: a figure for every open run, and one at its desk for every agent without one. */
export function figuresOf(lanes: readonly Lane[], now: Date, before: readonly Figure[] = []): Figure[] {
  const had = new Map(before.flatMap(({ id, place }) => (place.at === "work" ? [[id, place.spot] as const] : [])));
  const atWork = roomsOf(lanes, now).flatMap(({ project, runs }) => {
    const open = runs.filter((run) => run.open).map((run) => ({ ...run, id: `${run.key} ${run.author}` }));
    const spots = spotsIn(
      open.slice(0, PLACES_TO_WORK).map((run) => run.id),
      had,
    );
    return open.map(({ id, author, stale }, i): Figure => {
      const spot = spots[i];
      const place: Place = spot === undefined ? { at: "door", project } : { at: "work", project, spot };
      return { id, character: characterOf(author), name: author, place, asleep: stale };
    });
  });
  const out = new Set(atWork.map((figure) => figure.character));
  const seated = AGENTS.filter((agent) => !out.has(agent)).map((agent): Figure => ({
    id: agent,
    character: agent,
    name: agent,
    place: { at: "desk", agent },
    asleep: false,
  }));
  return [...seated, ...atWork];
}
