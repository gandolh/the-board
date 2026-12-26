import { useSyncExternalStore } from "react";

const STILL = "(prefers-reduced-motion: reduce)";

function onStill(listener: () => void): () => void {
  const query = window.matchMedia(STILL);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

/** The device asks for less motion. */
export function useStill(): boolean {
  return useSyncExternalStore(
    onStill,
    () => window.matchMedia(STILL).matches,
    () => true,
  );
}

function onVisibility(listener: () => void): () => void {
  document.addEventListener("visibilitychange", listener);
  return () => document.removeEventListener("visibilitychange", listener);
}

/** Nobody sees the page: its tab is in the background, or the phone is locked. */
export function useHidden(): boolean {
  return useSyncExternalStore(
    onVisibility,
    () => document.hidden,
    () => true,
  );
}

function onRatio(listener: () => void): () => void {
  let query: MediaQueryList | undefined;
  const watch = () => {
    query?.removeEventListener("change", changed);
    query = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    query.addEventListener("change", changed);
  };
  const changed = () => {
    watch();
    listener();
  };
  watch();
  return () => query?.removeEventListener("change", changed);
}

/** Device pixels to a CSS pixel. It changes with the browser's zoom and from one screen to another. */
export function usePixelRatio(): number {
  return useSyncExternalStore(
    onRatio,
    () => window.devicePixelRatio,
    () => 1,
  );
}
