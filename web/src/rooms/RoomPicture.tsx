import { memo } from "react";
import { FRAMES, SHEET } from "./art/frames";
import type { Point } from "./art/types";
import { thingsIn, type FrameName } from "./furnish";
import { PICTURE, pixelOf } from "./layout";

function Sprite({ frame, at, turned = false }: { frame: FrameName; at: Point; turned?: boolean }) {
  const { x, y, w, h, ax, ay } = FRAMES[frame];
  const [left, top] = pixelOf(at);
  return (
    <div
      className="absolute bg-(image:--sheet) [image-rendering:pixelated]"
      style={{
        left: PICTURE.ax + left - (turned ? w - ax : ax),
        top: PICTURE.ay + top - ay,
        width: w,
        height: h,
        backgroundPosition: `${-x}px ${-y}px`,
        backgroundSize: `${SHEET.w}px ${SHEET.h}px`,
        transform: turned ? "scaleX(-1)" : undefined,
      }}
    />
  );
}

/** One room, drawn at one CSS pixel to an art pixel. The map's own scale does the rest. */
export const RoomPicture = memo(function RoomPicture({ project }: { project: string }) {
  return (
    <>
      <Sprite frame="room/shell" at={[0, 0]} />
      {thingsIn(project).map((thing) => (
        <Sprite key={thing.frame} {...thing} />
      ))}
    </>
  );
});
