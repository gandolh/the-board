import type { Point } from "./art/types";

/** The box of a name on the map, in CSS pixels, with its edges. A name too long for it ends in dots. */
export const NAME = { high: 18, widest: 200, letter: 7, edges: 10 };

/** As wide as a name's box may get. Most names take less. */
export const widthOf = (name: string) => Math.min(NAME.widest, NAME.edges + NAME.letter * name.length);

export interface Tag {
  id: string;
  /** The middle of its lower edge, in CSS pixels. */
  at: Point;
  width: number;
  /** The lower edge of the room's label, in CSS pixels. */
  roof: number;
}

/**
 * How much higher each name has to hang so that none covers another. The one furthest to the front stays lowest. Who
 * would come under the label gets none: the label has the name too.
 */
export function liftsOf(tags: readonly Tag[]): Map<string, number> {
  const hung: { x: number; low: number; width: number }[] = [];
  const lifts = new Map<string, number>();
  for (const { id, at, width, roof } of [...tags].sort((a, b) => b.at[1] - a.at[1] || a.at[0] - b.at[0])) {
    const [x, y] = at;
    const inTheWay = hung.filter((other) => Math.abs(other.x - x) < (other.width + width) / 2);
    let low = y;
    for (const other of inTheWay.sort((a, b) => b.low - a.low))
      if (low > other.low - NAME.high && low - NAME.high < other.low) low = other.low - NAME.high;
    if (low - NAME.high < roof) continue;
    hung.push({ x, low, width });
    lifts.set(id, y - low);
  }
  return lifts;
}
