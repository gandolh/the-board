import { useSyncExternalStore } from "react";

const KEY = "brief-board.rooms-motion";
const PAUSED = "paused";

function saved(): boolean {
  try {
    return localStorage.getItem(KEY) === PAUSED;
  } catch {
    return false;
  }
}

let current = typeof window === "undefined" ? false : saved();
const listeners = new Set<() => void>();
const isPaused = () => current;

export function setPaused(paused: boolean): void {
  current = paused;
  try {
    localStorage.setItem(KEY, paused ? PAUSED : "running");
  } catch {
    // Storage is blocked (a private window): the choice lasts until the tab closes.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Motion on the map is paused, as this device was told last. */
export function usePaused(): boolean {
  return useSyncExternalStore(subscribe, isPaused, isPaused);
}
