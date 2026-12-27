import { useLayoutEffect, useSyncExternalStore } from "react";
import type { Polled } from "./usePolling";

/** When data came, and whether the API has stopped answering since. */
export type Answer = Pick<Polled<unknown>, "fetchedAt" | "failing">;

/** What the pages told the header, which stands above them and stays when they change. */
export interface Told {
  /** How the open page's own data stands. Null on a page that has none. */
  open: Answer | null;
  /** When a page last had an answer, whichever it was. */
  lastAt: Date | null;
  /** The tags of the last page that filters. */
  tags: readonly string[];
}

const NOTHING: Told = { open: null, lastAt: null, tags: [] };
let told = NOTHING;
const listeners = new Set<() => void>();

function set(next: Told): void {
  told = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** For a page with data of its own: the header's clock and banner follow it, and its tag filter offers these tags. */
export function useTellHeader(polled: Polled<unknown>, tags?: readonly string[]): void {
  const { data, fetchedAt, failing } = polled;
  const known = data === null ? undefined : tags;
  useLayoutEffect(() => {
    set({ open: { fetchedAt, failing }, lastAt: fetchedAt ?? told.lastAt, tags: known ?? told.tags });
  }, [fetchedAt, failing, known]);
  useLayoutEffect(() => () => set({ ...told, open: null }), []);
}

export function useTold(): Told {
  return useSyncExternalStore(
    subscribe,
    () => told,
    () => NOTHING,
  );
}

const later = (a: Date | null, b: Date | null) => (a && b ? (a > b ? a : b) : (a ?? b));

export interface HeaderStatus {
  /** The time on the clock. */
  clock: Date | null;
  failing: boolean;
  /** How old what the page shows is, for the banner. Null when it shows nothing yet. */
  showing: Date | null;
}

/**
 * The open page's answer, and the header's own while the page has none. Then the clock shows the last time the board
 * answered anybody, so that it doesn't go blank or step back between two pages.
 */
export function headerStatus({ open, lastAt }: Pick<Told, "open" | "lastAt">, own: Answer): HeaderStatus {
  const from = open && (open.fetchedAt || open.failing) ? open : own;
  return {
    clock: open?.fetchedAt ?? later(lastAt, own.fetchedAt),
    failing: from.failing,
    showing: from.fetchedAt,
  };
}
