import { memo, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Body, shiftTo, Strip } from "./Body";
import type { Figure } from "./figures";
import { onMap, type Village } from "./layout";
import { ASLEEP, SEATED, workOf, type Cycle } from "./poses";
import { createStage, type Answer } from "./stage";
import { useHidden } from "./useScreen";
import { Walker } from "./Walker";
import { isTurned, standing, type Ground } from "./ways";

/** From which zoom on, in CSS pixels to an art pixel, the names of two who sit side by side fit next to each other. */
const NAMES_FIT = 4.5;

/** Everybody on the map. They live as long as one map of rooms does: another map places them anew. */
export function Figures({
  village,
  ground,
  answer,
  still,
  far,
  scale,
}: {
  village: Village;
  ground: Ground;
  answer: Answer;
  still: boolean;
  far: boolean;
  scale: number;
}) {
  const [stage] = useState(() => createStage(ground));
  const hidden = useHidden();
  useLayoutEffect(() => stage.show(answer, { still, hidden }), [stage, answer, still, hidden]);
  const actors = useSyncExternalStore(stage.subscribe, stage.actors);
  const isMoving = !still && !hidden;

  return actors.map(({ key, figure, trip, walk }) => {
    if (figure.place.at === "door" && !walk) return null;
    const isNamed = figure.place.at === "desk" && !walk ? scale >= NAMES_FIT : !far;
    return walk ? (
      // A new walk starts with its own first leg.
      <Walker key={`${key} ${trip}`} actor={key} {...{ stage, village, figure, walk, isNamed }} />
    ) : (
      <Resting key={key} {...{ village, ground, figure, isNamed, isMoving }} />
    );
  });
}

function restOf({ asleep, place, character }: Figure): Cycle {
  if (asleep) return ASLEEP;
  return place.at === "desk" ? SEATED : workOf(character);
}

/** The same name always starts at the same point of its loop, and two names seldom at the same one. */
const phaseOf = (id: string) => [...id].reduce((sum, letter) => (sum * 31 + (letter.codePointAt(0) ?? 0)) % 20_011, 7);

const Resting = memo(function Resting({
  village,
  ground,
  figure,
  isNamed,
  isMoving,
}: {
  village: Village;
  ground: Ground;
  figure: Figure;
  isNamed: boolean;
  isMoving: boolean;
}) {
  const { from: at, z } = standing(ground, figure.place);
  const strip = useRef<HTMLDivElement>(null);
  const { id, character } = figure;
  const cycle = restOf(figure);

  useLayoutEffect(() => {
    if (!isMoving || cycle.length < 2 || !strip.current) return;
    const duration = cycle.reduce((sum, [, ms]) => sum + ms, 0);
    let at = 0;
    const frames = cycle.map(([pose, ms]) => {
      const frame = { transform: shiftTo(character, pose), offset: at / duration, easing: "step-end" };
      at += ms;
      return frame;
    });
    const loop = strip.current.animate([...frames, { ...frames[0], offset: 1 }], {
      duration,
      delay: -phaseOf(id),
      iterations: Infinity,
    });
    return () => loop.cancel();
  }, [id, character, cycle, isMoving]);

  return (
    <Body at={onMap(village, at.at)} turned={isTurned(figure.place)} {...{ figure, z, isNamed }}>
      <Strip ref={strip} character={character} pose={cycle[0]?.[0] ?? "stand"} />
    </Body>
  );
});
