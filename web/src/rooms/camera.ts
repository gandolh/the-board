import { FRAMES } from "./art/frames";
import type { Point } from "./art/types";
import { PICTURE } from "./layout";

export interface Size {
  w: number;
  h: number;
}

/** Where the map's corner is in its box, and how many CSS pixels an art pixel takes. */
export interface View {
  x: number;
  y: number;
  scale: number;
}

/** What has to be seen of a room when the map goes to it. */
interface Sight {
  /** The height of its picture, in art pixels. */
  h: number;
  /** What its label may take above it, in CSS pixels. */
  label: number;
}
export const ROOM_SIGHT: Sight = { h: PICTURE.h, label: 80 };
export const LOUNGE_SIGHT: Sight = { h: FRAMES["lounge/shell"].h, label: 120 };

/** A step is the number of device pixels an art pixel takes: from half a CSS pixel to six. */
export function stepRange(ratio: number): { min: number; max: number } {
  const min = Math.max(1, Math.ceil(ratio / 2));
  return { min, max: Math.max(min, Math.floor(ratio * 6)) };
}

export function nearestStep(scale: number, ratio: number): number {
  const { min, max } = stepRange(ratio);
  return Math.min(max, Math.max(min, Math.round(scale * ratio)));
}

/** The largest step at which one room and its label fit the box. The lounge fits by its height alone. */
export function openingStep(box: Size, ratio: number, { h, label }: Sight = ROOM_SIGHT): number {
  const { min, max } = stepRange(ratio);
  const fits = Math.min(box.w / PICTURE.w, (box.h - label) / h) * ratio;
  return Math.min(max, Math.max(min, Math.floor(fits)));
}

const whole = (n: number, ratio: number) => Math.round(n * ratio) / ratio;

/** Keeps the map over its box, or in the middle of it when the map is the smaller one. */
function within(at: number, box: number, map: number): number {
  return map <= box ? (box - map) / 2 : Math.min(0, Math.max(box - map, at));
}

function placed(x: number, y: number, step: number, box: Size, map: Size, ratio: number): View {
  const scale = step / ratio;
  return {
    x: whole(within(x, box.w, map.w * scale), ratio),
    y: whole(within(y, box.h, map.h * scale), ratio),
    scale,
  };
}

/** Puts a point of the map in the middle of the box, a little lower to leave room for the label above it. */
export function lookAt(
  [x, y]: Point,
  step: number,
  box: Size,
  map: Size,
  ratio: number,
  { label }: Sight = ROOM_SIGHT,
): View {
  const scale = step / ratio;
  return placed(box.w / 2 - x * scale, box.h / 2 + label / 2 - y * scale, step, box, map, ratio);
}

/** Changes the step and holds the point of the map under `anchor`, a place in the box. */
export function zoomTo(view: View, step: number, anchor: Point, box: Size, map: Size, ratio: number): View {
  const grown = step / ratio / view.scale;
  const [x, y] = anchor;
  return placed(x - (x - view.x) * grown, y - (y - view.y) * grown, step, box, map, ratio);
}
