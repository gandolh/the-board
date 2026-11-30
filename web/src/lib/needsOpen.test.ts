import { afterEach, describe, expect, it, vi } from "vitest";

const fakeStorage = (stored: Record<string, string> = {}, writes: [string, string][] = []) => ({
  getItem: (key: string) => stored[key] ?? null,
  setItem: (key: string, value: string) => {
    writes.push([key, value]);
    stored[key] = value;
  },
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

/** Loads the store fresh, since it reads storage once when the module loads. */
async function loadStore(stored: Record<string, string>) {
  const writes: [string, string][] = [];
  vi.resetModules();
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", fakeStorage(stored, writes));
  const store = await import("./needsOpen");
  return { ...store, writes };
}

describe("the needs queue's kept choice", () => {
  it("keeps the choice under brief-board.needs-open", async () => {
    expect((await loadStore({})).NEEDS_OPEN_KEY).toBe("brief-board.needs-open");
  });

  it("starts open on a first visit", async () => {
    expect((await loadStore({})).getNeedsOpen()).toBe(true);
  });

  it("starts folded on a stored false, and open on a stored true", async () => {
    expect((await loadStore({ "brief-board.needs-open": "false" })).getNeedsOpen()).toBe(false);
    expect((await loadStore({ "brief-board.needs-open": "true" })).getNeedsOpen()).toBe(true);
  });

  it("starts open on any other stored value", async () => {
    for (const junk of ["", "0", "no", "False", "folded"]) {
      expect((await loadStore({ "brief-board.needs-open": junk })).getNeedsOpen(), junk).toBe(true);
    }
  });

  it("writes the choice on each toggle, and tells subscribers", async () => {
    const store = await loadStore({});
    store.setNeedsOpen(false);
    store.setNeedsOpen(true);
    expect(store.writes).toEqual([
      ["brief-board.needs-open", "false"],
      ["brief-board.needs-open", "true"],
    ]);
    expect(store.getNeedsOpen()).toBe(true);
  });

  it("still folds for the tab when storage is blocked", async () => {
    const store = await loadStore({});
    vi.stubGlobal("localStorage", {
      getItem: () => null,
      setItem: () => {
        throw new Error("blocked");
      },
    });
    store.setNeedsOpen(false);
    expect(store.getNeedsOpen()).toBe(false);
  });
});
