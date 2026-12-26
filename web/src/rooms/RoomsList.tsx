import { cn } from "../lib/cn";
import { BUTTON, COUNT } from "../looks";
import type { Agent } from "./figures";
import { aroundKey, NO_RUNS, type Room, type RoomRun } from "./rooms";

const GROUP = "overflow-hidden rounded-band border border-line bg-surface shadow-card";
const HEADING = "flex items-baseline gap-1 border-b border-line px-4 py-3 text-title font-bold";
const ROW = "px-4 py-3 not-first:border-t not-first:border-line";

export function RoomsList({
  rooms,
  agents,
  onOpen,
  onShow,
}: {
  rooms: readonly Room[];
  agents: readonly Agent[];
  onOpen: (key: string) => void;
  /** Null is the lounge. */
  onShow: (project: string | null) => void;
}) {
  const working = rooms.flatMap((room) =>
    room.runs.filter((run) => run.open).map((run) => ({ project: room.project, run })),
  );
  return (
    <div className="flex min-w-0 flex-col gap-4 phone:gap-3">
      <section className={GROUP} aria-labelledby="rooms-working">
        <h3 id="rooms-working" className={HEADING}>
          Working now <span className={COUNT}>{working.length}</span>
        </h3>
        {working.length === 0 ? (
          <p className="px-4 py-3 text-ink-muted">No run is open.</p>
        ) : (
          <ul>
            {working.map(({ project, run }) => (
              <li key={run.id} className={ROW}>
                <span className="block text-heading font-bold wrap-anywhere">{project}</span>
                <RunText run={run} onOpen={onOpen} />
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className={GROUP} aria-labelledby="rooms-projects">
        <h3 id="rooms-projects" className={HEADING}>
          Projects <span className={COUNT}>{rooms.length}</span>
        </h3>
        <ul>
          {rooms.map((room) => (
            <li key={room.project} className={cn(ROW, "flex items-start justify-between gap-3")}>
              <div className="min-w-0">
                <span className="block text-heading font-bold wrap-anywhere">{room.project}</span>
                {room.runs.map((run) => (
                  <RunText key={run.id} run={run} onOpen={onOpen} />
                ))}
                {room.runs.length === 0 && <p className="text-ink-muted">{NO_RUNS}</p>}
              </div>
              <ShowOnMap name={room.project} onClick={() => onShow(room.project)} />
            </li>
          ))}
        </ul>
      </section>
      <section className={GROUP} aria-labelledby="rooms-lounge">
        <div className={cn(HEADING, "items-center justify-between")}>
          <h3 id="rooms-lounge" className="text-title font-bold">
            Lounge
          </h3>
          <ShowOnMap name="the lounge" onClick={() => onShow(null)} />
        </div>
        <ul>
          {agents.map(({ name, last, text }) => (
            <li key={name} className={ROW}>
              <span className="block font-medium wrap-anywhere">{name}</span>
              {last ? <RunText run={last} onOpen={onOpen} /> : <p className="wrap-anywhere text-ink-muted">{text}</p>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ShowOnMap({ name, onClick }: { name: string; onClick: () => void }) {
  return (
    <button type="button" className={cn(BUTTON, "flex-none")} aria-label={`Show on map: ${name}`} onClick={onClick}>
      Show on map
    </button>
  );
}

/** A run's line with its ticket's key as the button that opens the ticket. */
function RunText({ run, onOpen }: { run: RoomRun; onOpen: (key: string) => void }) {
  const [before, after] = aroundKey(run);
  return (
    <p className={cn("wrap-anywhere", run.open && run.stale ? "font-medium text-warn" : "text-ink-muted")}>
      {before}
      <button
        type="button"
        className="min-h-6 cursor-pointer font-mono text-ink underline underline-offset-[3px] phone:-my-2 phone:py-2"
        aria-label={`${run.key}: ${run.title}`}
        onClick={() => onOpen(run.key)}
      >
        {run.key}
      </button>
      {after}
      {run.text}
    </p>
  );
}
