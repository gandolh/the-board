import type { Lane } from "@brief-board/shared";
import { runId } from "./rooms";
import type { Actor, Answer, Stage } from "./stage";

interface Sight {
  still: boolean;
  hidden: boolean;
  /** Nobody could see a cheer: the map is too far away, or its pictures aren't there yet. */
  far: boolean;
}

const NOBODY: ReadonlySet<string> = new Set();

/** Whose run ended by a move, of those who stood at work until this answer. */
function gladOf(actors: readonly Actor[], lanes: readonly Lane[]): ReadonlySet<string> {
  const moved = new Set(
    lanes.flatMap(({ tickets }) =>
      tickets.flatMap(({ key, run }) => (run?.ended === "moved" ? [runId(key, run.author)] : [])),
    ),
  );
  const atWork = actors.filter(({ figure, walk }) => !walk && figure.place.at === "work");
  return new Set(atWork.map(({ figure }) => figure.id).filter((id) => moved.has(id)));
}

/** Passes the board's answers on to the stage. When somebody is glad of one, the stage gets it after the cheer. */
export function createCheers(stage: Stage, ms: number) {
  let glad = NOBODY;
  let last: Answer | null = null;
  /** Something may have happened that nobody saw, as on the stage: that is placed, and nobody is glad of it. */
  let missed = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();

  function set(next: ReadonlySet<string>) {
    if (next === glad) return;
    glad = next;
    for (const listener of listeners) listener();
  }

  return {
    /** The ids of the figures that cheer. */
    glad: () => glad,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    show(answer: Answer, { still, hidden, far }: Sight) {
      clearTimeout(timer);
      const isNew = answer !== last;
      const isSeen = isNew && !missed && !still && !hidden && !far;
      last = answer;
      if (hidden) missed = true;
      else if (isNew) missed = false;
      const next = isSeen ? gladOf(stage.actors(), answer.lanes) : NOBODY;
      const pass = () => {
        set(NOBODY);
        stage.show(answer, { still, hidden });
      };
      if (next.size === 0) return pass();
      set(next);
      timer = setTimeout(pass, ms);
    },
    stop: () => clearTimeout(timer),
  };
}
