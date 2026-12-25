import { useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type Ref } from "react";
import { TransformComponent, TransformWrapper, type ReactZoomPanPinchRef } from "react-zoom-pan-pinch";
import day from "../assets/rooms/day.png";
import night from "../assets/rooms/night.png";
import type { Point } from "./art/types";
import { lookAt, nearestStep, openingStep, stepRange, zoomTo, type View } from "./camera";
import { layOut, onMap, outline, PICTURE, type Block, type Village } from "./layout";
import { LoungeLabel, RoomLabel } from "./RoomLabel";
import { RoomPicture } from "./RoomPicture";
import type { Room } from "./rooms";
import { usePixelRatio, useStill } from "./useScreen";

export interface MapHandle {
  show: (project: string) => void;
}

interface MapProps {
  rooms: readonly Room[];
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

export function RoomsMap({ rooms, onOpen, ref }: MapProps) {
  const names = rooms.map((room) => room.project).join("\n");
  const village = useMemo(() => layOut(names.split("\n")), [names]);
  const ratio = usePixelRatio();
  const still = useStill();
  const camera = useRef<ReactZoomPanPinchRef>(null);
  const [step, setStep] = useState(() => stepRange(ratio).min);
  const { min, max } = stepRange(ratio);

  function go(to: ReactZoomPanPinchRef, { x, y, scale }: View, ms = SETTLE_MS) {
    setStep(nearestStep(scale, ratio));
    void to.setTransform(x, y, scale, still ? 0 : ms);
  }
  function lookAtBlock(to: ReactZoomPanPinchRef, block: Block, ms?: number) {
    const box = boxOf(to);
    go(to, lookAt(middleOf(village, block), openingStep(box, ratio), box, village.size, ratio), ms);
  }
  const blockOf = (project: string | undefined) => village.rooms.find((room) => room.project === project)?.block;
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
          <LoungeLabel {...labelAt(village, village.lounge, 24)} width={width} />
          {rooms.map((room) => {
            const block = blockOf(room.project);
            return (
              block && (
                <MapRoom key={room.project} room={room} at={onMap(village, [block.c, block.r])} onOpen={onOpen}>
                  <RoomLabel room={room} far={far} x={PICTURE.ax} y={2} width={width} />
                </MapRoom>
              )
            );
          })}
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

function labelAt(village: Village, block: Block, below: number) {
  const [x, y] = middleOf(village, block);
  return { x, y: y + below };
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

function MapRoom({
  room,
  at: [x, y],
  onOpen,
  children,
}: {
  room: Room;
  at: Point;
  onOpen: (key: string) => void;
  children: React.ReactNode;
}) {
  const place = { left: x - PICTURE.ax, top: y - PICTURE.ay, width: PICTURE.w, height: PICTURE.h };
  const [run] = room.runs;
  const inside = (
    <>
      <RoomPicture project={room.project} />
      {run && <span className="pointer-events-auto absolute inset-0" style={{ clipPath: HIT_AREA }} />}
      {children}
    </>
  );
  // The picture's empty corners lie over the neighbours, so only the room itself and its label take the pointer.
  const look = "pointer-events-none absolute block";
  if (!run)
    return (
      <div className={look} style={place} data-room={room.project}>
        {inside}
      </div>
    );
  return (
    <button
      type="button"
      tabIndex={-1}
      className={`group ${look} [&_span]:cursor-pointer`}
      style={place}
      data-room={room.project}
      onClick={() => onOpen(run.key)}
    >
      {inside}
    </button>
  );
}
