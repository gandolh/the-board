import { memo, type Ref } from "react";
import { FRAMES, SHEET } from "./art/frames";
import type { Point } from "./art/types";
import { LOUNGE_THINGS, thingsIn, type FrameName, type Thing } from "./furnish";
import { pixelOf } from "./layout";
import { layerIn } from "./ways";

export function Sprite({
  ref,
  frame,
  corner,
  at,
  z,
  turned = false,
}: {
  ref?: Ref<HTMLDivElement>;
  frame: FrameName;
  /** Where the room's back corner is in what the sprite is placed on: the room's picture, or the map. */
  corner: Point;
  at: Point;
  z: number;
  turned?: boolean;
}) {
  const { x, y, w, h, ax, ay } = FRAMES[frame];
  const [left, top] = pixelOf(at);
  return (
    <div
      ref={ref}
      className="absolute bg-(image:--sheet) [image-rendering:pixelated]"
      style={{
        left: corner[0] + left - (turned ? w - ax : ax),
        top: corner[1] + top - ay,
        width: w,
        height: h,
        backgroundPosition: `${-x}px ${-y}px`,
        backgroundSize: `${SHEET.w}px ${SHEET.h}px`,
        transform: turned ? "scaleX(-1)" : undefined,
        zIndex: z,
      }}
    />
  );
}

/** One room, drawn at one CSS pixel to an art pixel. The map's own scale does the rest. Null is the lounge. */
export const RoomPicture = memo(function RoomPicture({ project, z }: { project: string | null; z: number }) {
  const shell = project === null ? "lounge/shell" : "room/shell";
  const things: readonly Thing[] = project === null ? LOUNGE_THINGS : thingsIn(project);
  const corner = [FRAMES[shell].ax, FRAMES[shell].ay] as const;
  return (
    <>
      <Sprite frame={shell} at={[0, 0]} corner={corner} z={z} />
      {things.map(({ frame, at, turned, flat }) => (
        <Sprite
          key={`${frame} ${at.join()}`}
          {...{ frame, at, corner }}
          turned={turned ?? false}
          z={flat ? z : layerIn(z, at)}
        />
      ))}
    </>
  );
});
