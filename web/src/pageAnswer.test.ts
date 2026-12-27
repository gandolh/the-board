import { describe, expect, it } from "vitest";
import { headerStatus } from "./pageAnswer";

const at = (time: string) => new Date(`2026-11-11T${time}Z`);
const EARLY = at("10:30:00");
const LATE = at("10:30:08");

describe("the header's clock and banner", () => {
  it("follow the open page's answer, whatever the header's own says", () => {
    expect(
      headerStatus({ open: { fetchedAt: EARLY, failing: false }, lastAt: EARLY }, { fetchedAt: LATE, failing: true }),
    ).toEqual({ clock: EARLY, failing: false, showing: EARLY });
    expect(
      headerStatus({ open: { fetchedAt: EARLY, failing: true }, lastAt: EARLY }, { fetchedAt: LATE, failing: false }),
    ).toEqual({ clock: EARLY, failing: true, showing: EARLY });
  });

  it("keep the last time anybody had while a page waits for its first answer", () => {
    const waiting = { fetchedAt: null, failing: false };
    expect(headerStatus({ open: waiting, lastAt: LATE }, { fetchedAt: EARLY, failing: false }).clock).toEqual(LATE);
    expect(headerStatus({ open: waiting, lastAt: EARLY }, { fetchedAt: LATE, failing: false }).clock).toEqual(LATE);
    expect(headerStatus({ open: waiting, lastAt: null }, waiting)).toEqual({
      clock: null,
      failing: false,
      showing: null,
    });
  });

  it("say that nothing answers, and don't say from when a page is that never got an answer", () => {
    expect(
      headerStatus({ open: { fetchedAt: null, failing: true }, lastAt: EARLY }, { fetchedAt: LATE, failing: false }),
    ).toEqual({ clock: LATE, failing: true, showing: null });
  });

  it("are the header's own on a page without data", () => {
    expect(headerStatus({ open: null, lastAt: EARLY }, { fetchedAt: LATE, failing: true })).toEqual({
      clock: LATE,
      failing: true,
      showing: LATE,
    });
  });
});
