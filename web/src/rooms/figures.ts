import type { Lane, VisitsResponse } from "@brief-board/shared";
import { LOUNGE_PLACES } from "./art/places";
import { labelText, lastOf, lastVisit, NO_RUNS, NO_VISITS, PLACES_TO_WORK, roomsOf, type RoomRun } from "./rooms";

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

/** A visit names the agent's own type, so it needs no guess. */
export function visitorOf(type: string): Character {
  return AGENTS.find((agent) => agent === type) ?? "helper";
}

const whoIs = ({ visit, author }: RoomRun) => (visit ? visitorOf(author) : characterOf(author));

export type Place =
  | { at: "desk"; agent: AgentName }
  /** One of the four places around a project's object. */
  | { at: "work"; project: string; spot: number }
  /** Behind a room's door, out of sight. Null is the lounge. */
  | { at: "door"; project: string | null };

export interface Figure {
  id: string;
  character: Character;
  /** The run's author as stored, the type of the agent that visits, or the agent's own name at its desk. */
  name: string;
  place: Place;
  asleep: boolean;
  /** The ticket of its run has an open question. */
  asking?: true;
}

export interface Agent {
  name: AgentName;
  /** The projects where it has an open run or visit. */
  out: string[];
  /** The run or the visit of it that ended last. */
  last?: RoomRun;
  /** It signs no runs, and no visit of it was ever reported: nobody can say what it did. */
  silent?: true;
  text: string;
}

/** These two sign their runs, so the board knows when they last had one. */
const SIGNS_RUNS: readonly Character[] = ["brief-builder", "controller"];

const listed = (names: readonly string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

/** What an agent has open, such as "An open run" or "2 visits". */
function openOf(runs: readonly RoomRun[]): string {
  const visits = runs.filter((run) => run.visit).length;
  const count = (n: number, one: string, many: string) => (n === 0 ? [] : [n === 1 ? one : `${n} ${many}`]);
  const parts = [...count(runs.length - visits, "an open run", "open runs"), ...count(visits, "a visit", "visits")];
  const words = parts.join(" and ");
  return `${words.charAt(0).toUpperCase()}${words.slice(1)}${runs.length > 1 ? "," : ""}`;
}

/** The 16 agents and the main session, and what the board knows about each. */
export function agentsOf(lanes: readonly Lane[], now: Date, visits: VisitsResponse = NO_VISITS): Agent[] {
  const open = roomsOf(lanes, now, visits).flatMap(({ project, runs }) =>
    runs.filter((run) => run.open).map((run) => ({ project, run })),
  );
  const tickets = lanes.flatMap((lane) => lane.tickets);
  return AGENTS.map((name) => {
    const mine = open.filter(({ run }) => whoIs(run) === name);
    if (mine.length > 0) {
      const out = [...new Set(mine.map(({ project }) => project))];
      return { name, out, text: `${openOf(mine.map(({ run }) => run))} in ${listed(out)}.` };
    }
    const signsRuns = SIGNS_RUNS.includes(name);
    const signed = tickets.filter(({ run }) => signsRuns && run && characterOf(run.author) === name);
    const visited = visits.latest.filter(({ visit }) => visit.agent === name).map((entry) => lastVisit(entry, now));
    const [last] = [...lastOf(signed, now), ...visited].sort((a, b) => b.at - a.at);
    if (last) return { name, out: [], last, text: labelText(last) };
    return signsRuns ? { name, out: [], text: NO_RUNS } : { name, out: [], text: "Never reported.", silent: true };
  });
}

/** The places of a room's first runs: who had one keeps it, and the others take what is free. */
function spotsIn(ids: readonly string[], had: ReadonlyMap<string, number>): number[] {
  const kept = ids.map((id) => had.get(id));
  const free = Array.from({ length: PLACES_TO_WORK }, (_, spot) => spot).filter((spot) => !kept.includes(spot));
  return kept.map((spot) => spot ?? free.shift() ?? 0);
}

/** Who stands where: a figure for every open run and visit, and one at its desk for every agent without either. */
export function figuresOf(
  lanes: readonly Lane[],
  now: Date,
  before: readonly Figure[] = [],
  visits: VisitsResponse = NO_VISITS,
): Figure[] {
  const had = new Map(before.flatMap(({ id, place }) => (place.at === "work" ? [[id, place.spot] as const] : [])));
  const atWork = roomsOf(lanes, now, visits).flatMap(({ project, runs }) => {
    const open = runs.filter((run) => run.open);
    const spots = spotsIn(
      open.slice(0, PLACES_TO_WORK).map((run) => run.id),
      had,
    );
    return open.map((run, i): Figure => {
      const spot = spots[i];
      const place: Place = spot === undefined ? { at: "door", project } : { at: "work", project, spot };
      const { id, author: name, stale: asleep, asking } = run;
      return { id, character: whoIs(run), name, place, asleep, ...(asking && { asking }) };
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
