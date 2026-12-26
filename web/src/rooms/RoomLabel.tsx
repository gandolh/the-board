import { KeepScale } from "react-zoom-pan-pinch";
import { cn } from "../lib/cn";
import type { Agent } from "./figures";
import { NAME, widthOf } from "./names";
import { labelText, NO_RUNS, PLACES_TO_WORK, type Room } from "./rooms";

/** Over every figure and every wall: first the names of figures, then the labels of rooms. */
export const NAMES_LAYER = 1_000_000;
const LABELS_LAYER = NAMES_LAYER + 1;

const SIGN =
  "absolute bottom-0 left-0 w-max -translate-x-1/2 rounded-card border border-line bg-surface px-2 py-1 text-center text-ink shadow-card";

/** Stands on a point of the map and keeps its size while the map zooms. */
function Sign({ x, y, width, children }: { x: number; y: number; width: number; children: React.ReactNode }) {
  return (
    <KeepScale className="absolute origin-top-left" style={{ left: x, top: y, zIndex: LABELS_LAYER }}>
      <div className={cn(SIGN, "pointer-events-auto group-hover:border-outline")} style={{ maxWidth: width }}>
        {children}
      </div>
    </KeepScale>
  );
}

const Line = ({ children }: { children: string }) => (
  <span className="block text-meta wrap-anywhere text-ink-muted">{children}</span>
);
const Name = ({ children }: { children: string }) => <span className="block text-small wrap-anywhere">{children}</span>;

export function RoomLabel({ room, far, ...sign }: { room: Room; far: boolean; x: number; y: number; width: number }) {
  return (
    <Sign {...sign}>
      <Name>{room.project}</Name>
      {!far &&
        room.runs.slice(0, PLACES_TO_WORK).map((run) => (
          <span
            key={run.id}
            className={cn("block text-meta wrap-anywhere", run.stale ? "font-medium text-warn" : "text-ink-muted")}
          >
            {labelText(run)}
          </span>
        ))}
      {!far && room.runs.length > PLACES_TO_WORK && <Line>{`+${room.runs.length - PLACES_TO_WORK}`}</Line>}
      {!far && room.runs.length === 0 && <Line>{NO_RUNS}</Line>}
    </Sign>
  );
}

/** Where a label ends, in art pixels from the top of its room's picture. */
export const LABEL_END = 2;

/** How many agents the lounge's label names, as many as fit over the lounge when the map opens on it. */
const AGENTS_NAMED = 2;

/** One label for everybody who is in: a line for each of the last ones heard of, and one for who never reported. */
export function LoungeLabel({
  agents,
  far,
  ...sign
}: {
  agents: readonly Agent[];
  far: boolean;
  x: number;
  y: number;
  width: number;
}) {
  const known = agents
    .filter((agent) => !agent.silent && agent.out.length === 0)
    .sort((a, b) => (b.last?.at ?? 0) - (a.last?.at ?? 0));
  const silent = agents.filter((agent) => agent.silent).length;
  const others = [
    known.length > AGENTS_NAMED && `+${known.length - AGENTS_NAMED}`,
    silent > 0 && `${silent} ${silent === 1 ? "agent" : "agents"} never reported.`,
  ].filter(Boolean);
  return (
    <Sign {...sign}>
      <Name>Lounge</Name>
      {!far && known.slice(0, AGENTS_NAMED).map(({ name, text }) => <Line key={name}>{`${name} · ${text}`}</Line>)}
      {!far && others.length > 0 && <Line>{others.join(" · ")}</Line>}
    </Sign>
  );
}

/** The name over a figure's head, on one line. `above` is in art pixels, `lift` in CSS pixels. */
export function NameTag({ name, above, lift }: { name: string; above: number; lift: number }) {
  return (
    <KeepScale className="absolute origin-top-left" style={{ left: 0, top: -above }}>
      <div
        className="absolute left-0 w-max -translate-x-1/2 truncate rounded-badge border border-line bg-surface px-1 text-center text-meta text-ink"
        style={{ bottom: lift, height: NAME.high, maxWidth: widthOf(name) }}
      >
        {name}
      </div>
    </KeepScale>
  );
}
