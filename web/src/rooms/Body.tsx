import type { ReactNode, Ref } from "react";
import type { Point } from "./art/types";
import type { Character, Figure } from "./figures";
import { rowOf, shiftOf, sizeOf, type SheetName } from "./poses";
import { NAMES_LAYER, NameTag } from "./RoomLabel";

/** A figure stands on this point of its frame, 16 pixels from the left in a wider one too. */
const FRAME = { size: 32, x: 16, y: 29 };
/** How high a name hangs over somebody who stands, and over somebody who sits or sleeps, in art pixels. */
const NAME_AT = { high: 31, low: 27 };
export const nameAbove = ({ asleep, place }: Figure) => (asleep || place.at === "desk" ? NAME_AT.low : NAME_AT.high);

const SPOT = "pointer-events-none absolute top-0 left-0";

export const moveTo = ([x, y]: Point) => `translate(${x}px, ${y}px)`;
export const turnTo = (turned: boolean) => `scaleX(${turned ? -1 : 1})`;
export const shiftTo = (character: Character, pose: string, sheet: SheetName = "first") =>
  `translateX(${shiftOf(character, pose, sheet)}px)`;

/** A figure with its feet on `at`, a point of the map, and its name over all the walls, also when it is behind one. */
export function Body({
  body,
  tag,
  frame,
  figure,
  at,
  z,
  turned,
  isNamed,
  lift = 0,
  isWalking = false,
  wide = FRAME.size,
  children,
}: {
  body?: Ref<HTMLDivElement>;
  tag?: Ref<HTMLDivElement>;
  frame?: Ref<HTMLDivElement>;
  figure: Figure;
  at: Point;
  z: number;
  turned: boolean;
  isNamed: boolean;
  /** How much higher its name hangs to leave the others free, in CSS pixels. */
  lift?: number;
  isWalking?: boolean;
  /** The width of its pictures, in art pixels. */
  wide?: number | undefined;
  children: ReactNode;
}) {
  return (
    <>
      <div
        ref={body}
        className={SPOT}
        style={{ transform: moveTo(at), zIndex: z }}
        data-figure={figure.name}
        data-character={figure.character}
        data-doing={isWalking ? "walk" : figure.asleep ? "asleep" : figure.place.at}
      >
        <div
          ref={frame}
          className="absolute overflow-hidden"
          style={{
            left: -FRAME.x,
            top: -FRAME.y,
            width: wide,
            height: FRAME.size,
            transform: turnTo(turned),
            transformOrigin: `${FRAME.x}px 0`,
          }}
        >
          {children}
        </div>
      </div>
      {isNamed && (
        <div ref={tag} className={SPOT} style={{ transform: moveTo(at), zIndex: NAMES_LAYER }}>
          <NameTag name={figure.name} above={isWalking ? NAME_AT.high : nameAbove(figure)} lift={lift} />
        </div>
      )}
    </>
  );
}

/**
 * A character's row of pictures, moved so that one of them is behind the figure's frame. With `scenes`, the address of
 * the second sheet, it is the row on that one.
 */
export function Strip({
  ref,
  character,
  pose,
  scenes,
}: {
  ref: Ref<HTMLDivElement>;
  character: Character;
  pose: string;
  scenes?: string | null;
}) {
  const sheet = scenes ? "work" : "first";
  const { w, h } = sizeOf(sheet);
  return (
    <div
      ref={ref}
      className="bg-(image:--sheet) [image-rendering:pixelated]"
      style={{
        width: w,
        height: FRAME.size,
        backgroundImage: scenes ? `url(${scenes})` : undefined,
        backgroundPosition: `0 ${-rowOf(character, sheet)}px`,
        backgroundSize: `${w}px ${h}px`,
        transform: shiftTo(character, pose, sheet),
      }}
    />
  );
}
