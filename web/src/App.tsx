import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { blockedCount, type Lane as LaneData, type NeedKind } from "@brief-board/shared";
import { AccountPage } from "./AccountPage";
import { BlockedPage } from "./BlockedPage";
import { fetchBoard, fetchNeeds } from "./api";
import { Board, orderLanes, withoutBlockedBy } from "./Board";
import { DetailPanel } from "./DetailPanel";
import { DonePage } from "./DonePage";
import { EMPTY, GATE, MAIN } from "./looks";
import { needKeys, NeedsStrip } from "./NeedsStrip";
import { useTellHeader } from "./pageAnswer";
import { usePage, type Page } from "./route";
import { SprintsPage } from "./SprintsPage";
import { BottomBar, TopBar } from "./TopBar";
import { usePolling } from "./usePolling";

const RoomsPage = lazy(() => import("./rooms/RoomsPage").then((module) => ({ default: module.RoomsPage })));

export function App() {
  const page = usePage();
  const [tag, setTag] = useState("");
  return (
    <>
      <TopBar page={page} tag={tag} onTag={setTag} />
      <OpenPage page={page} tag={tag} />
    </>
  );
}

function OpenPage({ page, tag }: { page: Page; tag: string }) {
  if (page === "account") return <AccountPage />;
  if (page === "done") return <DonePage tag={tag} />;
  if (page === "blocked") return <BlockedPage tag={tag} />;
  if (page === "sprints") return <SprintsPage />;
  if (page === "rooms")
    return (
      <Suspense
        fallback={
          <main className={GATE} aria-busy="true">
            <p className="text-ink-muted">Loading…</p>
          </main>
        }
      >
        <RoomsPage />
      </Suspense>
    );
  return <BoardPage tag={tag} />;
}

type LaneTicket = LaneData["tickets"][number];

function BoardPage({ tag }: { tag: string }) {
  const board = usePolling(fetchBoard);
  const needs = usePolling(fetchNeeds);
  const [needKind, setNeedKind] = useState<NeedKind | null>(null);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [toggled, setToggled] = useState<ReadonlySet<string>>(new Set());

  const allLanes = useMemo(() => withoutBlockedBy(board.data?.lanes ?? []), [board.data]);
  const blocked = blockedCount(board.data?.lanes ?? []);
  const tags = useMemo(
    () => [...new Set(allLanes.flatMap((lane) => lane.tickets.flatMap((t) => t.tags)))].sort(),
    [allLanes],
  );
  useTellHeader(board, tags);
  const allNeeds = useMemo(() => needs.data?.needs ?? [], [needs.data]);
  const needFilter = useMemo(() => needKeys(allNeeds, needKind), [allNeeds, needKind]);
  const lanes = useMemo(() => {
    const keep = (t: LaneTicket) => (!tag || t.tags.includes(tag)) && (!needFilter || needFilter.has(t.key));
    const filtered =
      tag || needFilter
        ? allLanes
            .map((lane) => ({ ...lane, tickets: lane.tickets.filter(keep) }))
            .filter((lane) => lane.tickets.length > 0)
        : allLanes;
    return orderLanes(filtered);
  }, [allLanes, tag, needFilter]);

  useEffect(() => {
    document.title = blocked > 0 ? `(${blocked} blocked) brief-board` : "brief-board";
  }, [blocked]);

  const toggle = useCallback((project: string) => {
    setToggled((current) => {
      const next = new Set(current);
      if (!next.delete(project)) next.add(project);
      return next;
    });
  }, []);
  const close = useCallback(() => setOpenKey(null), []);

  return (
    <div>
      <main className={MAIN}>
        <NeedsStrip needs={allNeeds} selected={needFilter ? needKind : null} onSelect={setNeedKind} />
        {board.data && lanes.length === 0 ? (
          <p className={EMPTY}>
            {needFilter
              ? "None of these tickets are on the board with this filter."
              : tag
                ? `No tickets carry the tag "${tag}".`
                : "No tickets yet. An agent runs brief-board sync to fill the board."}
          </p>
        ) : (
          <Board
            lanes={lanes}
            now={board.fetchedAt ?? new Date()}
            toggled={toggled}
            onToggle={toggle}
            onOpen={setOpenKey}
          />
        )}
      </main>

      <BottomBar page="board" />
      {openKey && <DetailPanel key={openKey} ticketKey={openKey} refreshedAt={board.fetchedAt} onClose={close} />}
    </div>
  );
}
