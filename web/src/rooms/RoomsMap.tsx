import { useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type Ref } from "react";
import { TransformComponent, TransformWrapper, type ReactZoomPanPinchRef } from "react-zoom-pan-pinch";
import day from "../assets/rooms/day.png";
import night from "../assets/rooms/night.png";
import { FRAMES } from "./art/frames";
import type { Point } from "./art/types";
import { LOUNGE_SIGHT, lookAt, nearestStep, openingStep, ROOM_SIGHT, stepRange, zoomTo, type View } from "./camera";
import type { Agent } from "./figures";
import { Figures } from "./Figures";
import { layOut, onMap, outline, PICTURE, type Block, type Village } from "./layout";
import { LABEL_END, LoungeLabel, RoomLabel } from "./RoomLabel";
import { RoomPicture } from "./RoomPicture";
import type { Room } from "./rooms";
import type { Answer } from "./stage";
import { usePixelRatio } from "./useScreen";
import { groundOf } from "./ways";

export interface MapHandle {
  /** Null is the lounge. */
  show: (project: string | null) => void;
}

interface MapProps {
  rooms: readonly Room[];
  agents: readonly Agent[];
  answer: Answer;
  /** Nothing moves by itself, and nothing glides. */
  still: boolean;
  onOpen: (key: string) => void;
  ref?: Ref<MapHandle>;
}

const SHEETS = { "--day": `url(${day})`, "--night": `url(${night})` } as CSSProperties;

const CONTROL =
  "min-h-11 min-w-11 cursor-pointer px-3 text-body font-medium text-ink not-first:border-l not-first:border-outline hover:bg-surface-sunk active:bg-line";

const SETTLE_MS = 200;

/** Makes one notch of a mouse wheel one step of the zoom: a browser divides the notch's 100 by the pixel ratio. */
const WHEEL_STEP = 1 / 90;

/** The part of a room's picture that isn't empty, for the pointer. */
const HIT_AREA = "polygon(50% 0, 100% 33%, 100% 63%, 50% 100%, 0 63%, 0 33%)";

const { w: LOUNGE_W, h: LOUNGE_H, ax: LOUNGE_X, ay: LOUNGE_Y } = FRAMES["lounge/shell"];

function middleOf(village: Village, { c, r, w, h }: Block): Point {
  return onMap(village, [c + w / 2, r + h / 2]);
}

function boxOf(camera: ReactZoomPanPinchRef) {
  const box = camera.instance.wrapperComponent;
  return { w: box?.clientWidth ?? 0, h: box?.clientHeight ?? 0 };
}

/** The middle of the fingers or the mouse, counted from the box's corner. */
function anchorOf(camera: ReactZoomPanPinchRef, points: readonly { clientX: number; clientY: number }[]): Point {
  const box = camera.instance.wrapperComponent?.getBoundingClientRect();
  const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
  return [mean(points.map((p) => p.clientX)) - (box?.left ?? 0), mean(points.map((p) => p.clientY)) - (box?.top ?? 0)];
}

export function RoomsMap({ rooms, agents, answer, still, onOpen, ref }: MapProps) {
  const names = rooms.map((room) => room.project).join("\n");
  const village = useMemo(() => layOut(names.split("\n")), [names]);
  const ground = useMemo(() => groundOf(village), [village]);
  const ratio = usePixelRatio();
  const camera = useRef<ReactZoomPanPinchRef>(null);
  const [step, setStep] = useState(() => stepRange(ratio).min);
  const { min, max } = stepRange(ratio);

  function go(to: ReactZoomPanPinchRef, { x, y, scale }: View, ms = SETTLE_MS) {
    setStep(nearestStep(scale, ratio));
    void to.setTransform(x, y, scale, still ? 0 : ms);
  }
  function lookAtBlock(to: ReactZoomPanPinchRef, block: Block, ms?: number) {
    const box = boxOf(to);
    const sight = block === village.lounge ? LOUNGE_SIGHT : ROOM_SIGHT;
    const step = openingStep(box, ratio, sight);
    go(to, lookAt(middleOf(village, block), step, box, village.size, ratio, sight), ms);
  }
  const blockOf = (project: string | null | undefined) =>
    project === null ? village.lounge : village.rooms.find((room) => room.project === project)?.block;
  function home(to: ReactZoomPanPinchRef, ms?: number) {
    const working = rooms.find((room) => room.runs.some((run) => run.open));
    lookAtBlock(to, blockOf(working?.project) ?? village.lounge, ms);
  }
  /** Moves to a whole step, and holds what is under the anchor. */
  function settle(to: ReactZoomPanPinchRef, anchor?: Point, by = 0) {
    const { positionX: x, positionY: y, scale } = to.instance.state;
    const next = Math.min(max, Math.max(min, nearestStep(scale, ratio) + by));
    const box = boxOf(to);
    go(to, zoomTo({ x, y, scale }, next, anchor ?? [box.w / 2, box.h / 2], box, village.size, ratio));
  }

  /** A finger or a click can stop a zoom halfway. */
  function finish(to: ReactZoomPanPinchRef) {
    const { scale } = to.instance.state;
    if (Math.abs(scale - nearestStep(scale, ratio) / ratio) > 1e-6) settle(to);
  }

  useImperativeHandle(ref, () => ({
    show(project) {
      const block = blockOf(project);
      if (!camera.current || !block) return;
      lookAtBlock(camera.current, block);
      camera.current.instance.wrapperComponent?.scrollIntoView({ block: "nearest" });
    },
  }));

  // React writes the map's place without the rounding below, so it is put back before the browser paints.
  useLayoutEffect(() => camera.current?.instance.applyTransformation());

  const layerOf = (project: string | null) => ground.stands.get(project)?.z ?? 0;
  /** Where a room's picture goes on the map, from the place of its back corner in it. */
  const plotAt = ({ c, r }: Block, ax: number, ay: number, width: number, height: number) => {
    const [x, y] = onMap(village, [c, r]);
    return { left: x - ax, top: y - ay, width, height };
  };

  const whole = (n: number) => Math.round(n * ratio) / ratio;
  const far = step === min;
  // Narrow enough to leave the middle of the two rooms behind it free. A name alone may be as wide as its room.
  const width = Math.min(280, ((far ? 208 : 140) * step) / ratio);

  return (
    <div
      aria-hidden="true"
      data-testid="rooms-map"
      className="relative h-[min(70svh,640px)] overflow-hidden rounded-band border border-line bg-page select-none [--sheet:var(--day)] dark:[--sheet:var(--night)]"
      style={SHEETS}
    >
      <TransformWrapper
        // Other projects make another map, and the old place on it may be empty ground. So it opens again.
        key={`${ratio}\n${names}`}
        ref={camera}
        minScale={min / ratio}
        maxScale={max / ratio}
        centerZoomedOut
        customTransform={(x, y, scale) => `translate(${whole(x)}px, ${whole(y)}px) scale(${scale})`}
        wheel={{ step: WHEEL_STEP }}
        doubleClick={{ disabled: true }}
        zoomAnimation={{ disabled: true }}
        velocityAnimation={{ disabled: still }}
        autoAlignment={{ disabled: still }}
        onInit={(to) => home(to, 0)}
        onPanningStop={finish}
        onWheelStop={(to, event) => settle(to, anchorOf(to, [event]))}
        onPinchStop={(to, event) => settle(to, anchorOf(to, [...event.touches, ...event.changedTouches]))}
      >
        <TransformComponent
          disableStyleInjection
          wrapperClass="relative size-full cursor-grab touch-none overflow-hidden active:cursor-grabbing"
          contentStyle={{ width: village.size.w, height: village.size.h, position: "relative" }}
        >
          <Ground village={village} />
          <div
            className={PLOT}
            style={plotAt(village.lounge, LOUNGE_X, LOUNGE_Y, LOUNGE_W, LOUNGE_H)}
            data-testid="lounge"
          >
            <RoomPicture project={null} z={layerOf(null)} />
            <LoungeLabel agents={agents} far={far} x={LOUNGE_X} y={LABEL_END} width={width} />
          </div>
          {rooms.map((room) => {
            const block = blockOf(room.project);
            return (
              block && (
                <MapRoom
                  key={room.project}
                  room={room}
                  z={layerOf(room.project)}
                  place={plotAt(block, PICTURE.ax, PICTURE.ay, PICTURE.w, PICTURE.h)}
                  onOpen={onOpen}
                >
                  <RoomLabel room={room} far={far} x={PICTURE.ax} y={LABEL_END} width={width} />
                </MapRoom>
              )
            );
          })}
          <Figures {...{ village, ground, answer, still, far }} scale={step / ratio} />
        </TransformComponent>
      </TransformWrapper>
      <div
        className="absolute right-3 bottom-3 flex overflow-hidden rounded-card border border-outline bg-surface"
        // A click would take the focus into a part of the page that is hidden from screen readers.
        onMouseDown={(event) => event.preventDefault()}
      >
        <button
          type="button"
          tabIndex={-1}
          className={CONTROL}
          title="Zoom out"
          onClick={() => camera.current && settle(camera.current, undefined, -1)}
        >
          −
        </button>
        <button
          type="button"
          tabIndex={-1}
          className={CONTROL}
          title="Zoom in"
          onClick={() => camera.current && settle(camera.current, undefined, 1)}
        >
          +
        </button>
        <button type="button" tabIndex={-1} className={CONTROL} onClick={() => camera.current && home(camera.current)}>
          Center
        </button>
      </div>
    </div>
  );
}

function Ground({ village }: { village: Village }) {
  const path = useMemo(() => outline(village, [...village.streets, village.lounge]), [village]);
  return (
    <svg
      className="absolute inset-0 fill-well-edge"
      width={village.size.w}
      height={village.size.h}
      shapeRendering="crispEdges"
    >
      <path d={path} />
    </svg>
  );
}

// The picture's empty corners lie over the neighbours, so only the room itself and its label take the pointer.
const PLOT = "pointer-events-none absolute block";

function MapRoom({
  room,
  z,
  place,
  onOpen,
  children,
}: {
  room: Room;
  z: number;
  place: CSSProperties;
  onOpen: (key: string) => void;
  children: React.ReactNode;
}) {
  const [run] = room.runs;
  const inside = (
    <>
      <RoomPicture project={room.project} z={z} />
      {run && <span className="pointer-events-auto absolute inset-0" style={{ clipPath: HIT_AREA }} />}
      {children}
    </>
  );
  if (!run)
    return (
      <div className={PLOT} style={place} data-room={room.project}>
        {inside}
      </div>
    );
  return (
    <button
      type="button"
      tabIndex={-1}
      className={`group ${PLOT} [&_span]:cursor-pointer`}
      style={place}
      data-room={room.project}
      onClick={() => onOpen(run.key)}
    >
      {inside}
    </button>
  );
}
