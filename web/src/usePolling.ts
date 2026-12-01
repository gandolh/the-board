import { useEffect, useState } from "react";

export const POLL_MS = 10_000;

export interface Polled<T> {
  data: T | null;
  fetchedAt: Date | null;
  failing: boolean;
}

export function usePolling<T>(load: (signal: AbortSignal) => Promise<T>): Polled<T> {
  const [state, setState] = useState<Polled<T>>({ data: null, fetchedAt: null, failing: false });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let controller: AbortController | undefined;
    let stopped = false;

    const tick = async () => {
      clearTimeout(timer);
      if (document.hidden) return;
      controller?.abort();
      controller = new AbortController();
      try {
        const data = await load(controller.signal);
        if (!stopped) setState({ data, fetchedAt: new Date(), failing: false });
      } catch (err) {
        const name = (err as Error).name;
        if (!stopped && name !== "AbortError" && name !== "Unauthorized") setState((s) => ({ ...s, failing: true }));
      }
      if (!stopped && !document.hidden) timer = setTimeout(() => void tick(), POLL_MS);
    };

    const onVisibility = () => {
      if (!document.hidden) void tick();
      else clearTimeout(timer);
    };
    document.addEventListener("visibilitychange", onVisibility);
    void tick();
    return () => {
      stopped = true;
      clearTimeout(timer);
      controller?.abort();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [load]);

  return state;
}
