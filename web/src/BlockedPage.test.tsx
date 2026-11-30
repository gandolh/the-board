import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Ticket } from "@brief-board/shared";
import { BlockedList } from "./BlockedPage";

const ticket = (fields: Partial<Ticket>): Ticket => ({
  key: "p-01",
  project: "p",
  number: 1,
  title: "A brief",
  summary: "",
  summarySource: "sync",
  briefPath: "corpus/briefs/blocked/01-a.md",
  tags: [],
  status: "backlog",
  hidden: false,
  createdAt: "2026-10-01T09:00:00.000Z",
  updatedAt: "2026-10-20T09:00:00.000Z",
  statusChangedAt: "2026-10-20T09:00:00.000Z",
  run: null,
  openQuestions: 0,
  blockedBy: "a stronger machine",
  sprint: 2,
  ...fields,
});

const list = (tickets: Ticket[], tag = "", onOpen: (key: string) => void = () => {}) =>
  renderToStaticMarkup(<BlockedList tickets={tickets} tag={tag} onOpen={onOpen} />);

describe("the Blocked by page", () => {
  it("says so when nothing is blocked, open tickets not counting", () => {
    expect(list([])).toMatch(/^<p[^>]*>Nothing is blocked\.<\/p>$/);
    expect(list([ticket({ blockedBy: null })])).toContain("Nothing is blocked.");
  });

  it("opens with the CLI's summary line", () => {
    expect(list([ticket({})])).toContain("1 blocked, waiting on 1 condition.");
    const html = list([
      ticket({ key: "p-01" }),
      ticket({ key: "p-02" }),
      ticket({ key: "q:x", project: "q", blockedBy: "the home media machine" }),
    ]);
    expect(html).toContain("3 blocked, waiting on 2 conditions.");
  });

  it("groups by condition in the CLI's order, a row per ticket with key, project and title", () => {
    const html = list([
      ticket({ key: "q:x", project: "q", title: "Media", blockedBy: "the home media machine" }),
      ticket({ key: "p-14", number: 14, title: "Later", blockedBy: "A stronger machine" }),
      ticket({ key: "p-02", number: 2, title: "Earlier", blockedBy: "a stronger machine" }),
      ticket({ key: "p-03", number: 3, blockedBy: null }),
    ]);
    expect(html).toMatch(/<h3[^>]*>A stronger machine <span[^>]*>2<\/span><\/h3>/);
    expect(html).toMatch(/<h3[^>]*>the home media machine <span[^>]*>1<\/span><\/h3>/);
    const rows = [...html.matchAll(/<li[^>]*><button[^>]*aria-label="([^"]+)"/g)].map((match) => match[1]);
    expect(rows).toEqual(["p-02: Earlier", "p-14: Later", "q:x: Media"]);
    expect(html).toMatch(/>q:x<\/span><span[^>]*>Media<\/span><\/span><span[^>]*>q<\/span>/);
  });

  it("keeps only the tickets carrying the tag, and says when none do", () => {
    const tickets = [ticket({ key: "p-01", tags: ["ui"] }), ticket({ key: "p-02", tags: ["api"] })];
    const html = list(tickets, "ui");
    expect(html).toContain('aria-label="p-01: A brief"');
    expect(html).not.toContain("p-02");
    expect(html).toContain("1 blocked, waiting on 1 condition.");
    expect(list(tickets, "ops")).toContain("No blocked ticket carries the tag &quot;ops&quot;.");
  });

  it("opens the detail panel from a row", () => {
    const opened: string[] = [];
    const element = BlockedList({ tickets: [ticket({})], tag: "", onOpen: (key) => opened.push(key) });
    // The row's button carries the click handler; walk the tree for it.
    const findButton = (node: unknown): { props: { onClick: () => void } } | null => {
      if (!node || typeof node !== "object") return null;
      const el = node as { type?: unknown; props?: { children?: unknown; onClick?: () => void } };
      if (el.type === "button" && el.props?.onClick) return el as { props: { onClick: () => void } };
      const kids = el.props?.children;
      for (const kid of Array.isArray(kids) ? kids.flat(Infinity) : [kids]) {
        const found = findButton(kid);
        if (found) return found;
      }
      return null;
    };
    findButton(element)?.props.onClick();
    expect(opened).toEqual(["p-01"]);
  });
});
