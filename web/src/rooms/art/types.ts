import type { Frame, Placement } from "../../../vendor/sprites/sprites.js";

export type { Frame, Placement, Point } from "../../../vendor/sprites/sprites.js";

/** A project's object. `busy` is a second look of a part of it, which comes and goes while somebody works on it. */
export interface Drawing extends Pick<Frame, "grid" | "anchor"> {
  busy?: Placement;
}
