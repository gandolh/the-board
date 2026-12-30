import { useEffect, useState, useSyncExternalStore } from "react";
import { useTheme } from "../lib/theme";

const DARK = "(prefers-color-scheme: dark)";

function onDevice(listener: () => void): () => void {
  const query = window.matchMedia(DARK);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

/** The dark theme is in force: picked, or the device's own. */
function useNight(): boolean {
  const theme = useTheme();
  const isDark = useSyncExternalStore(
    onDevice,
    () => window.matchMedia(DARK).matches,
    () => false,
  );
  return theme === "system" ? isDark : theme === "dark";
}

/**
 * A pair of sheets that the page can open without. It asks for the one of its theme after its first paint, and gives
 * its address once the picture can be drawn at once. Until then, and if it never comes, it gives null.
 */
export function useLateSheet({ day, night }: Readonly<Record<"day" | "night", string>>): string | null {
  const url = useNight() ? night : day;
  const [ready, setReady] = useState<string | null>(null);
  useEffect(() => {
    let isOver = false;
    const image = new Image();
    const load = async () => {
      image.src = url;
      try {
        await image.decode();
      } catch {
        return;
      }
      if (!isOver) setReady(url);
    };
    // A frame's callback runs before its paint, so the one after that has the first paint behind it.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => void load());
    });
    return () => {
      isOver = true;
      cancelAnimationFrame(frame);
    };
  }, [url]);
  return ready === url ? url : null;
}
