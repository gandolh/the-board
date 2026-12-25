import { useSyncExternalStore } from "react";
import { appBase } from "./base";

export type Page = "board" | "done" | "sprints" | "blocked" | "login" | "account";

/** Rooms has an address and no link: the header and the bottom bar don't know it yet. */
export type Address = Page | "rooms";

const NAMED: readonly Address[] = ["done", "sprints", "blocked", "login", "account", "rooms"];

const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

export function pageOf(pathname: string, base: string = appBase()): Address {
  const rest = pathname.startsWith(base) ? pathname.slice(base.length) : "";
  const name = rest.replace(/\/+$/, "");
  return NAMED.find((page) => page === name) ?? "board";
}

export function pathOf(page: Page): string {
  return page === "board" ? appBase() : `${appBase()}${page}`;
}

export function navigate(page: Page, { replace = false }: { replace?: boolean } = {}): void {
  const path = pathOf(page);
  if (window.location.pathname === path) return;
  if (replace) window.history.replaceState(null, "", path);
  else window.history.pushState(null, "", path);
  for (const listener of listeners) listener();
}

export function usePage(): Address {
  return useSyncExternalStore(subscribe, () => pageOf(window.location.pathname));
}
