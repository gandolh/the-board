import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchRooms } from "../api";
import { DetailPanel } from "../DetailPanel";
import { BUTTON, EMPTY, MAIN } from "../looks";
import { BottomBar, TopBar } from "../TopBar";
import { usePolling } from "../usePolling";
import { agentsOf } from "./figures";
import { setPaused, usePaused } from "./paused";
import { roomsOf } from "./rooms";
import { RoomsList } from "./RoomsList";
import { RoomsMap, type MapHandle } from "./RoomsMap";
import type { Answer } from "./stage";
import { useStill } from "./useScreen";

export function RoomsPage() {
  const board = usePolling(fetchRooms);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const map = useRef<MapHandle>(null);
  const [paused, asksForLess] = [usePaused(), useStill()];
  const answer = useMemo<Answer | null>(
    () =>
      board.data && board.fetchedAt
        ? { lanes: board.data.lanes, visits: board.data.visits, now: board.fetchedAt }
        : null,
    [board.data, board.fetchedAt],
  );
  const rooms = useMemo(() => answer && roomsOf(answer.lanes, answer.now, answer.visits), [answer]);
  const agents = useMemo(() => (answer ? agentsOf(answer.lanes, answer.now, answer.visits) : []), [answer]);

  useEffect(() => {
    document.title = "Rooms · brief-board";
  }, []);

  const close = useCallback(() => setOpenKey(null), []);
  const show = useCallback((project: string | null) => map.current?.show(project), []);

  return (
    <div>
      <TopBar page="rooms" polled={board} sprint={board.data?.sprint} />

      <main className={MAIN}>
        <div className="flex min-h-10 flex-wrap items-center gap-x-4 gap-y-1">
          <h2 className="text-display">Rooms</h2>
          {asksForLess ? (
            <p className="text-ink-muted">Nobody walks, because this device asks for less motion.</p>
          ) : (
            <button type="button" className={BUTTON} onClick={() => setPaused(!paused)}>
              {paused ? "Resume motion" : "Pause motion"}
            </button>
          )}
        </div>
        {rooms?.length === 0 && (
          <p className={EMPTY}>No tickets yet. An agent runs brief-board sync to fill the board.</p>
        )}
        {answer && rooms && rooms.length > 0 && (
          <div className="mt-3 grid gap-4 min-[1100px]:grid-cols-[minmax(0,1fr)_360px] min-[1100px]:items-start min-[1100px]:gap-6">
            <div className="min-w-0 min-[1100px]:sticky min-[1100px]:top-4">
              <RoomsMap ref={map} {...{ rooms, agents, answer }} still={paused || asksForLess} onOpen={setOpenKey} />
            </div>
            <RoomsList rooms={rooms} agents={agents} onOpen={setOpenKey} onShow={show} />
          </div>
        )}
      </main>

      <BottomBar page="rooms" />
      {openKey && <DetailPanel key={openKey} ticketKey={openKey} refreshedAt={board.fetchedAt} onClose={close} />}
    </div>
  );
}
