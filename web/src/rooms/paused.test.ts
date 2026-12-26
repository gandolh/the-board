import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

/** The page opens in a browser that has kept this much. */
async function open(kept: Record<string, string>) {
  vi.resetModules();
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => kept[key] ?? null,
    setItem: (key: string, value: string) => {
      kept[key] = value;
    },
  });
  const { setPaused, usePaused } = await import("./paused");
  const Motion = () => (usePaused() ? "paused" : "running");
  return { setPaused, motion: () => renderToStaticMarkup(createElement(Motion)) };
}

describe("the paused motion of the map", () => {
  it("runs on a first visit, and on any stored value but its own", async () => {
    expect((await open({})).motion()).toBe("running");
    expect((await open({ "brief-board.rooms-motion": "true" })).motion()).toBe("running");
  });

  it("is still paused after a reload, and runs again after the next one when it was resumed", async () => {
    const kept: Record<string, string> = {};
    (await open(kept)).setPaused(true);
    const second = await open(kept);
    expect(second.motion()).toBe("paused");
    second.setPaused(false);
    expect(second.motion()).toBe("running");
    expect((await open(kept)).motion()).toBe("running");
  });

  it("still pauses for the tab when storage is blocked", async () => {
    const page = await open({});
    const blocked = () => {
      throw new Error("blocked");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
    page.setPaused(true);
    expect(page.motion()).toBe("paused");
  });

  it("runs when storage is blocked from the start", async () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    vi.resetModules();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
    const { usePaused } = await import("./paused");
    expect(renderToStaticMarkup(createElement(() => (usePaused() ? "paused" : "running")))).toBe("running");
  });
});
