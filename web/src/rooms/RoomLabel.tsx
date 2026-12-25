import { KeepScale } from "react-zoom-pan-pinch";
import { cn } from "../lib/cn";
import { labelText, NO_RUNS, type Room } from "./rooms";

const SIGN =
  "absolute bottom-0 left-0 w-max -translate-x-1/2 rounded-card border border-line bg-surface px-2 py-1 text-center text-ink shadow-card";

/** Stands on a point of the map and keeps its size while the map zooms. */
function Sign({ x, y, width, children }: { x: number; y: number; width: number; children: React.ReactNode }) {
  return (
    <KeepScale className="absolute origin-top-left" style={{ left: x, top: y }}>
      <div className={cn(SIGN, "pointer-events-auto group-hover:border-outline")} style={{ maxWidth: width }}>
        {children}
      </div>
    </KeepScale>
  );
}

const Name = ({ children }: { children: string }) => <span className="block text-small wrap-anywhere">{children}</span>;

export function RoomLabel({ room, far, ...sign }: { room: Room; far: boolean; x: number; y: number; width: number }) {
  return (
    <Sign {...sign}>
      <Name>{room.project}</Name>
      {!far &&
        room.runs.map((run) => (
          <span
            key={run.key}
            className={cn("block text-meta wrap-anywhere", run.stale ? "font-medium text-warn" : "text-ink-muted")}
          >
            {labelText(run)}
          </span>
        ))}
      {!far && room.runs.length === 0 && <span className="block text-meta text-ink-muted">{NO_RUNS}</span>}
    </Sign>
  );
}

export function LoungeLabel(sign: { x: number; y: number; width: number }) {
  return (
    <Sign {...sign}>
      <Name>Lounge</Name>
    </Sign>
  );
}
