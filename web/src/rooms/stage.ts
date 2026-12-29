import type { Lane, VisitsResponse } from "@brief-board/shared";
import { figuresOf, type Figure, type Place } from "./figures";
import { standing, walkTo, whereOn, type Ground, type Walk } from "./ways";

/** Somebody on the map. It keeps its key while it gets up, walks and sits down again. */
export interface Actor {
  key: string;
  figure: Figure;
  /** How many walks it has begun. */
  trip: number;
  walk?: Walk;
  /** On its way to the lounge's door, where it goes out of sight. */
  leaving?: true;
}

const LOUNGE_DOOR: Place = { at: "door", project: null };

const samePlace = (a: Place, b: Place) => JSON.stringify(a) === JSON.stringify(b);

/** The project of a room. The lounge, where the desks are and who leaves goes, has none. */
const roomOf = (place: Place) => (place.at === "desk" ? null : place.project);

const rest = ({ key, figure, trip }: Actor): Actor => ({ key, figure, trip });

/** Everybody where they belong, and nobody walks. */
export function placed(figures: readonly Figure[]): Actor[] {
  return figures.map((figure) => ({ key: figure.id, figure, trip: 0 }));
}

/** Who walks when the board says something new. `elapsed` is how long an actor has walked, in ms. */
export function follow(
  actors: readonly Actor[],
  figures: readonly Figure[],
  ground: Ground,
  elapsed: (actor: Actor) => number,
): Actor[] {
  const keys = new Set(actors.map((actor) => actor.key));
  const staying = new Map(actors.filter((actor) => !actor.leaving).map((actor) => [actor.figure.id, actor]));
  const ids = new Set(figures.map((figure) => figure.id));
  const free = actors.filter((actor) => actor.leaving || !ids.has(actor.figure.id));

  /**
   * Who becomes this figure: an agent gets up from its desk or comes back to it, who was leaving turns round, and whose
   * work has ended goes on to work in another room. Two helpers are two people, so a helper takes over only its own run.
   */
  function take(figure: Figure): Actor | undefined {
    const isSame = (actor: Actor) => actor.figure.character === figure.character;
    const isAtDesk = (actor: Actor) => actor.figure.place.at === "desk";
    const found =
      free.find((actor) => !actor.leaving && isSame(actor) && (isAtDesk(actor) || figure.place.at === "desk")) ??
      free.find((actor) => isSame(actor) && (actor.figure.id === figure.id || figure.place.at === "desk")) ??
      free.find(
        (actor) =>
          isSame(actor) && figure.character !== "helper" && roomOf(actor.figure.place) !== roomOf(figure.place),
      );
    if (found) free.splice(free.indexOf(found), 1);
    return found;
  }

  function send(actor: Actor | undefined, figure: Figure, place: Place): Actor {
    if (actor && samePlace(actor.figure.place, place)) return { ...actor, figure };
    const start = actor?.walk
      ? whereOn(actor.walk, elapsed(actor))
      : standing(ground, actor?.figure.place ?? LOUNGE_DOOR);
    let key = actor?.key ?? figure.id;
    while (!actor && keys.has(key)) key += "+";
    keys.add(key);
    const walk = walkTo(ground, start, place);
    return { key, figure, trip: (actor?.trip ?? 0) + 1, ...(walk && walk.tiles > 0 && { walk }) };
  }

  const here = figures.map((figure) => send(staying.get(figure.id) ?? take(figure), figure, figure.place));
  const gone = free.flatMap((actor): Actor[] => {
    if (actor.leaving) return [actor];
    const leaver = send(actor, { ...actor.figure, place: LOUNGE_DOOR }, LOUNGE_DOOR);
    return leaver.walk ? [{ ...leaver, leaving: true }] : [];
  });
  return [...here, ...gone];
}

/** What the board said, and when. */
export interface Answer {
  lanes: readonly Lane[];
  visits: VisitsResponse;
  now: Date;
}

/** Keeps who is on the map from one answer of the board to the next. */
export function createStage(ground: Ground) {
  let actors: readonly Actor[] = [];
  let figures: readonly Figure[] = [];
  let last: Answer | null = null;
  /** Something may have happened that nobody saw: before the first answer, and while the tab was hidden. */
  let missed = true;
  const clocks = new Map<string, () => number>();
  const listeners = new Set<() => void>();

  function set(next: readonly Actor[]) {
    actors = next;
    for (const listener of listeners) listener();
  }

  return {
    actors: () => actors,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    /** Shows an answer. Changes are walked only when somebody looks and may see things move. */
    show(answer: Answer, { still, hidden }: { still: boolean; hidden: boolean }) {
      const isNew = answer !== last;
      last = answer;
      if (hidden) missed = true;
      const isWalked = !still && !missed;
      if (isNew) figures = figuresOf(answer.lanes, answer.now, figures, answer.visits);
      if (isNew && !hidden) missed = false;
      if (!isWalked) set(placed(figures));
      else if (isNew) set(follow(actors, figures, ground, ({ key }) => clocks.get(key)?.() ?? 0));
    },
    /** The one clock of a walk is the walk's own animation, so a figure turns round where it is seen. */
    clock(key: string, elapsed: () => number) {
      clocks.set(key, elapsed);
      return () => void clocks.delete(key);
    },
    arrived(key: string) {
      set(actors.flatMap((actor) => (actor.key !== key ? [actor] : actor.leaving ? [] : [rest(actor)])));
    },
  };
}

export type Stage = ReturnType<typeof createStage>;
