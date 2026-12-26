import { memo, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Body, nameAbove, shiftTo, Strip } from "./Body";
import { FRAMES } from "./art/frames";
import type { Point } from "./art/types";
import type { Figure, Place } from "./figures";
import { busyIn, type Thing } from "./furnish";
import { onMap, PICTURE, type Village } from "./layout";
import { liftsOf, widthOf } from "./names";
import { ASLEEP, SEATED, workOf, type Cycle } from "./poses";
import { LABEL_END } from "./RoomLabel";
import { Sprite } from "./RoomPicture";
import { createStage, type Actor, type Answer } from "./stage";
import { useHidden } from "./useScreen";
import { Walker } from "./Walker";
import { isTurned, layerIn, standing, type Ground } from "./ways";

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
  const shown = actors.filter(({ figure, walk }) => walk || figure.place.at !== "door");
  const hasName = ({ figure, walk }: Actor) => (figure.place.at === "desk" && !walk ? scale >= NAMES_FIT : !far);
  const lifts = liftsOf(
    shown
      .filter((actor) => !actor.walk && hasName(actor))
      .map(({ key, figure }) => {
        const [x, y] = onMap(village, standing(ground, figure.place).from.at);
        const at = [x * scale, (y - nameAbove(figure)) * scale] as const;
        return { id: key, at, width: widthOf(figure.name), roof: labelEnd(village, figure.place) * scale };
      }),
  );

  const worked = shown.flatMap(({ figure: { asleep, place }, walk }) =>
    !walk && !asleep && place.at === "work" ? [place.project] : [],
  );

  return (
    <>
      {isMoving &&
        [...new Set(worked)].map((project) => {
          const [thing, stand] = [busyIn(project), ground.stands.get(project)];
          if (!thing || !stand) return null;
          const { block, z } = stand;
          return <Busy key={project} {...thing} corner={onMap(village, [block.c, block.r])} z={layerIn(z, thing.at)} />;
        })}
      {shown.map((actor) => {
        const { key, figure, trip, walk } = actor;
        return walk ? (
          // A new walk starts with its own first leg.
          <Walker key={`${key} ${trip}`} actor={key} {...{ stage, village, figure, walk }} isNamed={hasName(actor)} />
        ) : (
          <Resting
            key={key}
            {...{ village, ground, figure, isMoving }}
            isNamed={lifts.has(key)}
            lift={lifts.get(key) ?? 0}
          />
        );
      })}
    </>
  );
}

const BUSY_MS = 900;

/** The second look of an object's moving part, over the first. It is there for one half of the time. */
function Busy({ frame, at, corner, z }: Thing & { corner: Point; z: number }) {
  const picture = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const loop = picture.current?.animate(
      { opacity: [1, 0] },
      { id: "busy", duration: BUSY_MS, iterations: Infinity, easing: "steps(2, jump-none)" },
    );
    return () => loop?.cancel();
  }, []);
  return <Sprite ref={picture} {...{ frame, at, corner, z }} />;
}

/** Where the label of a figure's room ends, in art pixels on the map. */
function labelEnd(village: Village, place: Place): number {
  const project = place.at === "desk" ? null : place.project;
  const room = village.rooms.find((candidate) => candidate.project === project);
  const { c, r } = room?.block ?? village.lounge;
  return onMap(village, [c, r])[1] - (room ? PICTURE.ay : FRAMES["lounge/shell"].ay) + LABEL_END;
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
  lift,
  isMoving,
}: {
  village: Village;
  ground: Ground;
  figure: Figure;
  isNamed: boolean;
  lift: number;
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
    <Body at={onMap(village, at.at)} turned={isTurned(figure.place)} {...{ figure, z, isNamed, lift }}>
      <Strip ref={strip} character={character} pose={cycle[0]?.[0] ?? "stand"} />
    </Body>
  );
});
