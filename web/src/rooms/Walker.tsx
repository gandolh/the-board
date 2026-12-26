import { memo, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Body, moveTo, shiftTo, Strip, turnTo } from "./Body";
import type { Character, Figure } from "./figures";
import { onMap, pixelOf, type Village } from "./layout";
import { stepsOf, stepsOn } from "./poses";
import type { Stage } from "./stage";
import type { Act, Leg, Walk } from "./ways";

const FADE_MS = 200;

/** Somebody on the way. Each act is played by the browser alone, and the next one begins where it ended. */
export const Walker = memo(function Walker({
  actor,
  stage,
  village,
  figure,
  walk,
  isNamed,
}: {
  actor: string;
  stage: Stage;
  village: Village;
  figure: Figure;
  walk: Walk;
  isNamed: boolean;
}) {
  const [n, setN] = useState(0);
  const body = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  /** Where on the page's timeline this act begins: right where the one before it ended. */
  const due = useRef<number | null>(null);
  const walking = useRef<Animation | null>(null);
  const act = walk.acts[n];

  useLayoutEffect(() => {
    if (!act || !body.current || !frame.current || !strip.current) return;
    const play = (el: HTMLElement, id: string, frames: Keyframe[]) => {
      const animation = el.animate(frames, { id, duration: act.ms, fill: "forwards" });
      if (due.current !== null) animation.startTime = due.current;
      return animation;
    };
    const path = play(body.current, "walk", wayOf(act, village));
    walking.current = path;
    const others = [
      play(frame.current, "turn", turnsOf(act)),
      play(strip.current, "steps", feetOf(act, figure.character, (walk.tiles / walk.ms) * 1000)),
      ...act.legs.flatMap((leg) => (leg.fade && body.current ? [fadeOn(body.current, leg)] : [])),
    ];
    const stop = stage.clock(actor, () => act.start + Math.min(act.ms, Number(path.currentTime ?? 0)));
    path.onfinish = () => {
      due.current = Number(path.startTime) + act.ms;
      // In the same frame, or the figure would stand still for one.
      flushSync(() => (n + 1 < walk.acts.length ? setN(n + 1) : stage.arrived(actor)));
    };
    return () => {
      path.onfinish = null;
      for (const animation of [path, ...others]) animation.cancel();
      stop();
    };
  }, [act, actor, figure.character, n, stage, village, walk]);

  // A name comes and goes with the zoom, so it joins a walk that has begun. Without a name there is nothing to move:
  // the browser can't play the way of an empty box by itself, and would lay out the page for it in every frame.
  useLayoutEffect(() => {
    if (!act || !isNamed || !tag.current) return;
    const name = tag.current.animate(wayOf(act, village), { id: "name", duration: act.ms, fill: "forwards" });
    const begun = walking.current?.startTime ?? null;
    if (begun !== null) name.startTime = begun;
    return () => name.cancel();
  }, [act, isNamed, village]);

  const [first] = act?.legs ?? [];
  if (!act || !first) return null;
  const { cycle, turned } = stepsOn(first);
  return (
    <Body {...{ body, tag, frame, figure, isNamed, turned }} at={onMap(village, first.from)} z={act.z} isWalking>
      <Strip ref={strip} character={figure.character} pose={cycle[0]?.[0] ?? "stand"} />
    </Body>
  );
});

/** Every offset is a share of the act. The last frame holds where it ends. */
const shareOf = ({ ms }: Act, at: number) => (ms === 0 ? 0 : Math.min(1, at / ms));

/** Along the legs. A step is a whole art pixel up or down, and two to the side. */
function wayOf(act: Act, village: Village): Keyframe[] {
  const frames = act.legs.map(({ from, to, start }) => {
    const rows = Math.max(1, Math.abs(pixelOf(to)[1] - pixelOf(from)[1]));
    return { transform: moveTo(onMap(village, from)), offset: shareOf(act, start), easing: `steps(${rows})` };
  });
  const end = act.legs.at(-1)?.to ?? [0, 0];
  return [...frames, { transform: moveTo(onMap(village, end)), offset: 1 }];
}

function turnsOf(act: Act): Keyframe[] {
  const frames = act.legs.map((leg) => ({
    transform: turnTo(stepsOn(leg).turned),
    offset: shareOf(act, leg.start),
    easing: "step-end",
  }));
  return [...frames, { ...frames.at(-1), offset: 1 }];
}

function feetOf(act: Act, character: Character, tilesPerSecond: number): Keyframe[] {
  const frames = stepsOf(act, tilesPerSecond).map(({ pose, at }) => ({
    transform: shiftTo(character, pose),
    offset: shareOf(act, at),
    easing: "step-end",
  }));
  return [...frames, { ...frames.at(-1), offset: 1 }];
}

function fadeOn(el: HTMLElement, { fade, ms, start }: Leg): Animation {
  const duration = Math.min(ms, FADE_MS);
  const isIn = fade === "in";
  return el.animate(
    { opacity: isIn ? [0, 1] : [1, 0] },
    { duration, delay: isIn ? start : start + ms - duration, fill: isIn ? "none" : "forwards" },
  );
}
