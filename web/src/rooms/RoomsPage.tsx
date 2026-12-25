import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchBoard } from "../api";
import { DetailPanel } from "../DetailPanel";
import { EMPTY, MAIN } from "../looks";
import type { Page } from "../route";
import { BottomBar, TopBar } from "../TopBar";
import { usePolling } from "../usePolling";
import { roomsOf } from "./rooms";
import { RoomsList } from "./RoomsList";
import { RoomsMap, type MapHandle } from "./RoomsMap";

/** The header has no tab for this page yet. The sign-in page has none either, so no tab reads as the current one. */
const NO_TAB: Page = "login";

export function RoomsPage() {
  const board = usePolling(fetchBoard);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const map = useRef<MapHandle>(null);
  const rooms = useMemo(
    () => (board.data && board.fetchedAt ? roomsOf(board.data.lanes, board.fetchedAt) : null),
    [board.data, board.fetchedAt],
  );

  useEffect(() => {
    document.title = "Rooms · brief-board";
  }, []);

  const close = useCallback(() => setOpenKey(null), []);
  const show = useCallback((project: string) => map.current?.show(project), []);

  return (
    <div>
      <TopBar page={NO_TAB} polled={board} sprint={board.data?.sprint} />

      <main className={MAIN}>
        <h2 className="text-display">Rooms</h2>
        {rooms?.length === 0 && (
          <p className={EMPTY}>No tickets yet. An agent runs brief-board sync to fill the board.</p>
        )}
        {rooms && rooms.length > 0 && (
          <div className="mt-3 grid gap-4 min-[1100px]:grid-cols-[minmax(0,1fr)_360px] min-[1100px]:items-start min-[1100px]:gap-6">
            <div className="min-w-0 min-[1100px]:sticky min-[1100px]:top-4">
              <RoomsMap ref={map} rooms={rooms} onOpen={setOpenKey} />
            </div>
            <RoomsList rooms={rooms} onOpen={setOpenKey} onShow={show} />
          </div>
        )}
      </main>

      <BottomBar page={NO_TAB} />
      {openKey && <DetailPanel key={openKey} ticketKey={openKey} refreshedAt={board.fetchedAt} onClose={close} />}
    </div>
  );
}
