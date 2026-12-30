import { memo, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import workDay from "../assets/rooms/work-day.png";
import workNight from "../assets/rooms/work-night.png";
import { Body, nameAbove, shiftTo, Strip } from "./Body";
import { FRAMES } from "./art/frames";
import type { Point } from "./art/types";
import { createCheers } from "./cheers";
import type { Figure, Place } from "./figures";
import { busyIn, type Thing } from "./furnish";
import { onMap, PICTURE, type Village } from "./layout";
import { liftsOf, widthOf } from "./names";
import { CHEER_MS, lengthOf, phaseOf, playOf } from "./poses";
import { LABEL_END } from "./RoomLabel";
import { Sprite } from "./RoomPicture";
import { createStage, type Actor, type Answer } from "./stage";
import { useLateSheet } from "./useLateSheet";
import { useHidden } from "./useScreen";
import { Walker } from "./Walker";
import { isTurned, layerIn, standing, type Ground } from "./ways";

/** From which zoom on, in CSS pixels to an art pixel, the names of two who sit side by side fit next to each other. */
const NAMES_FIT = 4.5;

const WORK_SHEETS = { day: workDay, night: workNight };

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
  const [cheers] = useState(() => createCheers(stage, CHEER_MS));
  const hidden = useHidden();
  const scenes = useLateSheet(WORK_SHEETS);
  const isFar = far || scenes === null;
  useLayoutEffect(() => {
    cheers.show(answer, { still, hidden, far: isFar });
    return cheers.stop;
  }, [cheers, answer, still, hidden, isFar]);
  const actors = useSyncExternalStore(stage.subscribe, stage.actors);
  const glad = useSyncExternalStore(cheers.subscribe, cheers.glad);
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
            {...{ village, ground, figure, scenes }}
            // On the furthest zoom a scene is a flicker of a few pixels.
            isMoving={isMoving && !(far && figure.place.at === "work")}
            isCheering={glad.has(figure.id)}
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

const Resting = memo(function Resting({
  village,
  ground,
  figure,
  isNamed,
  lift,
  isMoving,
  isCheering,
  scenes,
}: {
  village: Village;
  ground: Ground;
  figure: Figure;
  isNamed: boolean;
  lift: number;
  isMoving: boolean;
  isCheering: boolean;
  /** The address of the second sheet, once it is there. */
  scenes: string | null;
}) {
  const { from: at, z } = standing(ground, figure.place);
  const strip = useRef<HTMLDivElement>(null);
  const { id, character } = figure;
  const { sheet, wide, cycle, still, once } = playOf(figure, { hasScenes: scenes !== null, isCheering });

  useLayoutEffect(() => {
    if (!isMoving || cycle.length < 2 || !strip.current) return;
    const duration = lengthOf(cycle);
    let at = 0;
    const frames = cycle.map(([pose, ms]) => {
      const frame = { transform: shiftTo(character, pose, sheet), offset: at / duration, easing: "step-end" };
      at += ms;
      return frame;
    });
    const loop = strip.current.animate([...frames, { ...frames.at(once ? -1 : 0), offset: 1 }], {
      duration,
      ...(once ? { fill: "forwards" } : { delay: -phaseOf(id), iterations: Infinity }),
    });
    return () => loop.cancel();
  }, [id, character, cycle, sheet, once, isMoving]);

  return (
    <Body at={onMap(village, at.at)} turned={isTurned(figure.place)} {...{ figure, z, isNamed, lift, wide }}>
      <Strip ref={strip} character={character} pose={still} scenes={sheet === "work" ? scenes : null} />
    </Body>
  );
});
