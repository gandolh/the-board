import { useSyncExternalStore } from "react";

export const NEEDS_OPEN_KEY = "brief-board.needs-open";

function saved(): boolean {
  try {
    return localStorage.getItem(NEEDS_OPEN_KEY) !== "false";
  } catch {
    return true;
  }
}

let current: boolean = typeof window === "undefined" ? true : saved();
const listeners = new Set<() => void>();

export function getNeedsOpen(): boolean {
  return current;
}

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

export function useNeedsOpen(): boolean {
  return useSyncExternalStore(subscribe, getNeedsOpen, getNeedsOpen);
}
