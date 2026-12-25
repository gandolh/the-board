import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Room, RoomRun } from "./rooms";
import { RoomsList } from "./RoomsList";

const run = (fields: Partial<RoomRun>): RoomRun => ({
  key: "p-1",
  title: "A brief",
  open: true,
  stale: false,
  text: "builder-a · running 2h · heard 3m ago",
  ...fields,
});

const render = (rooms: Room[]) =>
  renderToStaticMarkup(<RoomsList rooms={rooms} onOpen={() => undefined} onShow={() => undefined} />);
const words = (html: string) => html.replace(/<\/(li|h3|p|span)>/g, "\n").replace(/<[^>]+>/g, "");
const [WORKING, PROJECTS] = [0, 1];
const section = (html: string, which: number) => words([...html.matchAll(/<section.*?<\/section>/g)][which]![0]);
const names = (html: string) => [...html.matchAll(/<button[^>]*aria-label="([^"]+)"/g)].map((match) => match[1]);

describe("the list beside the map", () => {
  it("puts every open run under Working now, and every project under Projects", () => {
    const html = render([
      { project: "almanac", runs: [] },
      { project: "p", runs: [run({}), run({ key: "p-2", text: "builder-b · running 5m · heard 1m ago" })] },
      { project: "quiet", runs: [run({ key: "quiet-9", open: false, text: "moved to Done, 21h ago" })] },
    ]);
    expect(section(html, WORKING)).toContain("p-1 · builder-a · running 2h · heard 3m ago");
    expect(section(html, WORKING)).toContain("p-2 · builder-b · running 5m · heard 1m ago");
    expect(section(html, WORKING)).not.toMatch(/quiet|almanac/);
    expect(section(html, PROJECTS)).toMatch(/almanac\n+No recent runs\.\n/);
    expect(section(html, PROJECTS)).toContain("Last: quiet-9, moved to Done, 21h ago");
    expect(section(html, PROJECTS)).toContain("p-2 · builder-b · running 5m · heard 1m ago");
  });

  it("says that no run is open", () => {
    expect(section(render([{ project: "p", runs: [run({ open: false })] }]), WORKING)).toContain("No run is open.");
  });

  it("gives every project a way to the map, and every ticket a button with its title", () => {
    const html = render([
      { project: "almanac", runs: [] },
      { project: "p", runs: [run({ open: false })] },
    ]);
    expect(names(html)).toEqual(["Show on map: almanac", "p-1: A brief", "Show on map: p"]);
  });

  it("writes a project's name and a ticket's title as text, never as markup", () => {
    const html = render([
      { project: "<b>p</b>", runs: [run({ title: '"><img src=x>', text: "<i>a</i> · running 2h" })] },
    ]);
    expect(html).not.toMatch(/<(b|i|img)\b/);
    expect(html).toContain("&lt;b&gt;p&lt;/b&gt;");
    expect(html).toContain("&lt;i&gt;a&lt;/i&gt;");
  });
});
