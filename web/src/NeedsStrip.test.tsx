import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { Need } from "@brief-board/shared";
import { setNeedsOpen } from "./lib/needsOpen";
import { needId, needKeys, NeedsStrip } from "./NeedsStrip";

const need = (kind: Need["kind"], key: string): Need => ({
  kind,
  key,
  project: "p",
  title: "T",
  status: "blocked",
  reason: "why",
  by: "agent",
  since: "2026-11-06T10:00:00.000Z",
});

const radios = (html: string) =>
  [...html.matchAll(/<span ([^>]*role="radio"[^>]*)>([^<]+)<\/span>/g)].map((m) => ({
    text: m[2],
    checked: /aria-checked="(true|false)"/.exec(m[1] ?? "")?.[1],
  }));

describe("the needs strip", () => {
  const strip = (needs: Need[], selected: Need["kind"] | null = null) =>
    renderToStaticMarkup(<NeedsStrip needs={needs} selected={selected} onSelect={() => {}} />);

  it("hides when nothing waits on the owner", () => {
    expect(strip([])).toBe("");
  });

  it("counts each kind in the owner's order, and leaves out the empty ones", () => {
    const html = strip([
      need("ready_for_deploy", "p-05"),
      need("question", "p-01"),
      need("ready_for_test", "p-04"),
      need("question", "p-02"),
      need("blocked", "p-02"),
    ]);
    const counts = radios(html).map((radio) => [radio.text, radio.checked]);
    expect(counts).toEqual([
      ["2 questions", "false"],
      ["1 blocked", "false"],
      ["1 to test", "false"],
      ["1 to deploy", "false"],
    ]);
    expect(html).not.toContain("stale");
    expect(html).not.toContain("Show all");
  });

  it("checks no radio while the filter is off", () => {
    expect(strip([need("question", "p-01")])).not.toContain('aria-checked="true"');
  });

  it("marks the chosen kind and offers to show all again", () => {
    const html = strip([need("question", "p-01"), need("stale_run", "p-03")], "stale_run");
    expect(radios(html)).toEqual([
      { text: "1 question", checked: "false" },
      { text: "1 stale run", checked: "true" },
    ]);
    expect(html.match(/aria-checked="true"/g)).toHaveLength(1);
    expect(html).toContain("Show all");
  });

  it("is one radio group named Needs you", () => {
    const html = strip([need("question", "p-01"), need("blocked", "p-02")]);
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('aria-label="Needs you"');
  });

  it("tells two questions on one ticket apart", () => {
    const question = (reason: string) => ({ ...need("question", "p-01"), reason });
    expect(needId(question("#1 Which?"))).not.toBe(needId(question("#2 When?")));
  });

  it("filters the board to the chosen kind's tickets, and not at all once that kind is empty", () => {
    const needs = [need("question", "p-01"), need("question", "p-02"), need("blocked", "p-02")];
    expect([...(needKeys(needs, "question") ?? [])]).toEqual(["p-01", "p-02"]);
    expect(needKeys(needs, null)).toBeNull();
    expect(needKeys(needs, "ready_for_test")).toBeNull();
  });

  describe("the toggle", () => {
    afterEach(() => setNeedsOpen(true));
    const needs = [need("question", "p-01"), need("blocked", "p-02")];

    it("is a button that names what it does, and says whether the rows show", () => {
      setNeedsOpen(true);
      const open = strip(needs);
      expect(open).toMatch(
        /<button[^>]*aria-label="Hide the queue"[^>]*aria-expanded="true"[^>]*aria-controls="needs-rows"/,
      );
      expect(open).toMatch(/<ul id="needs-rows"(?![^>]*hidden)/);
      expect(open).not.toContain("-rotate-90");
      setNeedsOpen(false);
      const folded = strip(needs);
      expect(folded).toMatch(
        /<button[^>]*aria-label="Show the queue"[^>]*aria-expanded="false"[^>]*aria-controls="needs-rows"/,
      );
      expect(folded).toMatch(/<ul id="needs-rows" hidden/);
      expect(folded).toContain("-rotate-90");
    });

    it("keeps the head line and its radios when folded, with the choice and Show all", () => {
      setNeedsOpen(false);
      const html = strip(needs, "blocked");
      expect(radios(html)).toEqual([
        { text: "1 question", checked: "false" },
        { text: "1 blocked", checked: "true" },
      ]);
      expect(html).toContain("Show all");
      expect(html).toContain('role="radiogroup"');
    });

    it("keeps the radios live: the same onSelect is wired whether open or folded", () => {
      setNeedsOpen(false);
      const folded = strip(needs);
      setNeedsOpen(true);
      const open = strip(needs);
      expect(radios(folded)).toEqual(radios(open));
    });
  });
});
