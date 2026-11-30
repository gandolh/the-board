import { useSyncExternalStore } from "react";

/** Where the Needs you queue's open or folded choice is kept, on this device, named like the theme's key. Never sent to the API. */
export const NEEDS_OPEN_KEY = "brief-board.needs-open";

/** Open unless the device holds exactly "false": a first visit and any other stored value start open. */
function saved(): boolean {
  try {
    return localStorage.getItem(NEEDS_OPEN_KEY) !== "false";
  } catch {
    return true;
  }
}

let current: boolean = typeof window === "undefined" ? true : saved();
const listeners = new Set<() => void>();

/** Whether the queue's rows show. */
export function getNeedsOpen(): boolean {
  return current;
}

/** Opens or folds the queue's rows, keeps the choice on this device, and tells every subscriber. */
export function setNeedsOpen(open: boolean): void {
  current = open;
  try {
    localStorage.setItem(NEEDS_OPEN_KEY, String(open));
  } catch {
    // Storage is blocked (a private window): the choice lasts until the tab closes.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The queue's open state, re-rendering when it changes. A render without a window is open until told otherwise. */
export function useNeedsOpen(): boolean {
  return useSyncExternalStore(subscribe, getNeedsOpen, getNeedsOpen);
}
