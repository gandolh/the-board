import { characterFrames, stack, type Look, type Pose } from "../../../vendor/sprites/sprites.js";
import type { Shell } from "./shell";
import type { Frame, Point } from "./types";

interface Art {
  shells: readonly Shell[];
  props: readonly Frame[];
  poses: readonly Pose[];
  looks: readonly Look[];
  standsAt: Point;
}

/** Every picture that goes on the sheet. A character's frames follow each other in the order of the poses. */
export function allFrames({ shells, props, poses, looks, standsAt }: Art): Frame[] {
  return [
    ...looks.flatMap((look) => characterFrames(poses, look, standsAt)),
    ...shells.map(({ name, width, height, anchor, parts }) => {
      const fromCorner = parts.map(({ grid, at: [x, y] }) => ({ grid, at: [x + anchor[0], y + anchor[1]] as const }));
      return { name, grid: stack(width, height, fromCorner), anchor };
    }),
    ...props,
  ];
}
