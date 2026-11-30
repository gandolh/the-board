import { useCallback, useEffect, useMemo, useState } from "react";
import { blockedSummary, groupBlocked, type Ticket } from "@brief-board/shared";
import { fetchBoard } from "./api";
import { DetailPanel } from "./DetailPanel";
import { COUNT, EMPTY, MAIN } from "./looks";
import { BottomBar, TopBar } from "./TopBar";
import { usePolling } from "./usePolling";

/**
 * Blocked by: the tickets waiting on a condition outside the work, which the board does not draw.
 * It reads the board's own response, so it is the active sprint's tickets, and lists them as
 * `brief-board blocked` does. A row opens the board's detail panel; the tag filter works here as
 * it does on the board.
 */
export function BlockedPage({ tag, onTag }: { tag: string; onTag: (tag: string) => void }) {
  const board = usePolling(fetchBoard);
  const [openKey, setOpenKey] = useState<string | null>(null);

  const all = useMemo(() => board.data?.lanes.flatMap((lane) => lane.tickets) ?? [], [board.data]);
  const tags = useMemo(() => [...new Set(all.flatMap((t) => t.tags))].sort(), [all]);

  useEffect(() => {
    document.title = "Blocked by · brief-board";
  }, []);

  const close = useCallback(() => setOpenKey(null), []);

  return (
    <div>
      <TopBar page="blocked" polled={board} sprint={board.data?.sprint} tag={{ tags, value: tag, onChange: onTag }} />

      <main className={MAIN}>
        <h2 className="text-display">Blocked by</h2>
        {board.data && <BlockedList tickets={all} tag={tag} onOpen={setOpenKey} />}
      </main>

      <BottomBar page="blocked" />
      {openKey && <DetailPanel key={openKey} ticketKey={openKey} refreshedAt={board.fetchedAt} onClose={close} />}
    </div>
  );
}

/**
 * The list itself: the tickets carrying `tag` (all of them without one) that wait on a condition,
 * under the CLI's summary line, a section per condition with its count and a row per ticket with its
 * key, its project and its title. With none, it says so.
 */
export function BlockedList({
  tickets: all,
  tag,
  onOpen,
}: {
  tickets: readonly Ticket[];
  tag: string;
  onOpen: (key: string) => void;
}) {
  const groups = groupBlocked(tag ? all.filter((ticket) => ticket.tags.includes(tag)) : all);
  if (groups.length === 0) {
    const tagged = tag && groupBlocked(all).length > 0;
    return <p className={EMPTY}>{tagged ? `No blocked ticket carries the tag "${tag}".` : "Nothing is blocked."}</p>;
  }
  return (
    <>
      <p className="mt-1 text-ink-muted">{blockedSummary(groups)}</p>
      <div className="mt-5 flex max-w-220 flex-col gap-4 phone:mt-4 phone:gap-3">
        {groups.map((group) => (
          <section
            key={group.condition}
            className="overflow-hidden rounded-band border border-line bg-surface shadow-card"
            aria-label={`Blocked by ${group.condition}`}
          >
            <h3 className="flex items-baseline gap-3 border-b border-line px-4 py-3 text-title font-bold wrap-anywhere">
              {group.condition} <span className={COUNT}>{group.tickets.length}</span>
            </h3>
            <ul>
              {group.tickets.map((ticket) => (
                <li key={ticket.key} className="not-first:border-t not-first:border-line">
                  <button
                    type="button"
                    className="flex min-h-12 w-full cursor-pointer items-baseline justify-between gap-4 px-4 py-3 text-left hover:bg-surface-sunk phone:min-h-14 phone:flex-col phone:gap-0"
                    onClick={() => onOpen(ticket.key)}
                    aria-label={`${ticket.key}: ${ticket.title}`}
                  >
                    <span className="flex min-w-0 items-baseline gap-4 phone:flex-col phone:gap-0">
                      <span className="min-w-26 flex-none font-mono text-meta whitespace-nowrap text-ink-muted tabular-nums phone:min-w-0">
                        {ticket.key}
                      </span>
                      <span className="text-heading wrap-anywhere phone:text-[16px]/[22px]">{ticket.title}</span>
                    </span>
                    <span className="text-small font-normal whitespace-nowrap text-ink-muted">{ticket.project}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
