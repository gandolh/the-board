import { useCallback, useEffect, useState } from "react";
import type { Sprint, Ticket } from "@brief-board/shared";
import { fetchSprint, fetchSprints } from "./api";
import { Collapsible } from "./components/ui/Collapsible";
import { DetailPanel } from "./DetailPanel";
import { DoneList } from "./DonePage";
import { COUNT, EMPTY, MAIN } from "./looks";
import { BottomBar, TopBar } from "./TopBar";
import { usePolling } from "./usePolling";

export function SprintsPage() {
  const sprints = usePolling(fetchSprints);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [toggled, setToggled] = useState<ReadonlySet<number>>(new Set());

  useEffect(() => {
    document.title = "Sprints · brief-board";
  }, []);

  const toggle = useCallback((number: number) => {
    setToggled((current) => {
      const next = new Set(current);
      if (!next.delete(number)) next.add(number);
      return next;
    });
  }, []);
  const close = useCallback(() => setOpenKey(null), []);

  return (
    <div>
      <TopBar page="sprints" polled={sprints} sprint={sprints.data?.active} />

      <main className={MAIN}>
        <h2 className="text-display">Sprints</h2>
        <p className="mt-1 text-ink-muted">
          The closed sprints, newest first, each with the tickets that were Done when it closed.
        </p>
        {sprints.data && (
          <SprintList closed={sprints.data.closed} toggled={toggled} onToggle={toggle} onOpen={setOpenKey} />
        )}
      </main>

      <BottomBar page="sprints" />
      {openKey && <DetailPanel key={openKey} ticketKey={openKey} refreshedAt={sprints.fetchedAt} onClose={close} />}
    </div>
  );
}

export function SprintList({
  closed,
  toggled,
  onToggle,
  onOpen,
}: {
  closed: readonly Sprint[];
  toggled: ReadonlySet<number>;
  onToggle: (number: number) => void;
  onOpen: (key: string) => void;
}) {
  if (closed.length === 0) return <p className={EMPTY}>No sprint has closed yet.</p>;
  const newestFirst = [...closed].sort((a, b) => b.number - a.number);
  return (
    <>
      {newestFirst.map((sprint, index) => {
        const startsOpen = index === 0;
        const open = toggled.has(sprint.number) ? !startsOpen : startsOpen;
        return <SprintSection key={sprint.number} sprint={sprint} open={open} onToggle={onToggle} onOpen={onOpen} />;
      })}
    </>
  );
}

export function sprintDates(sprint: Pick<Sprint, "startedOn" | "endedOn">): string {
  return `${sprint.startedOn} to ${sprint.endedOn ?? "now"}`;
}

function SprintSection({
  sprint,
  open,
  onToggle,
  onOpen,
}: {
  sprint: Sprint;
  open: boolean;
  onToggle: (number: number) => void;
  onOpen: (key: string) => void;
}) {
  const [tickets, setTickets] = useState<Ticket[] | null>(null);
  const [failed, setFailed] = useState(false);
  const needed = open && tickets === null && sprint.doneCount > 0;

  useEffect(() => {
    if (!needed) return;
    const controller = new AbortController();
    fetchSprint(sprint.number, controller.signal).then(
      (detail) => {
        setTickets(detail.tickets);
        setFailed(false);
      },
      (err: Error) => {
        if (err.name !== "AbortError" && err.name !== "Unauthorized") setFailed(true);
      },
    );
    return () => controller.abort();
  }, [needed, sprint.number]);

  return (
    <Collapsible
      open={open}
      onOpenChange={() => onToggle(sprint.number)}
      label={`Sprint ${sprint.number}`}
      className="mt-4 max-w-220 first:mt-5"
      heading="h3"
      headingClassName="text-title"
      triggerClassName="flex min-h-9.5 w-full cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 rounded-t-band rounded-b-badge border border-line bg-surface px-4 text-left shadow-card hover:bg-surface-sunk phone:min-h-13.5"
      panelClassName="mt-2"
      trigger={
        <>
          <span className="font-bold">Sprint {sprint.number}</span>
          <span className="text-body font-normal text-ink-muted tabular-nums">{sprintDates(sprint)}</span>
          <span className={COUNT}>{sprint.doneCount} Done</span>
        </>
      }
    >
      {sprint.doneCount === 0 ? (
        <SprintTickets tickets={[]} onOpen={onOpen} />
      ) : tickets ? (
        <SprintTickets tickets={tickets} onOpen={onOpen} />
      ) : (
        <p className={EMPTY}>
          {failed ? "The board's API didn't answer for this sprint. Close it and open it again to retry." : "Loading…"}
        </p>
      )}
    </Collapsible>
  );
}

export function SprintTickets({ tickets, onOpen }: { tickets: readonly Ticket[]; onOpen: (key: string) => void }) {
  if (tickets.length === 0) return <p className={EMPTY}>No Done tickets.</p>;
  return <DoneList tickets={tickets} tag="" onOpen={onOpen} projectHeading="h4" />;
}
