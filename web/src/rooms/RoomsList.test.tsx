import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Agent } from "./figures";
import type { Room, RoomRun } from "./rooms";
import { RoomsList } from "./RoomsList";

const run = (fields: Partial<RoomRun>): RoomRun => ({
  id: `${fields.key ?? "p-1"} builder-a`,
  key: "p-1",
  title: "A brief",
  author: "builder-a",
  open: true,
  stale: false,
  at: 0,
  text: "builder-a · running 2h · heard 3m ago",
  ...fields,
});

const render = (rooms: Room[], agents: Agent[] = []) =>
  renderToStaticMarkup(<RoomsList rooms={rooms} agents={agents} onOpen={() => undefined} onShow={() => undefined} />);
const words = (html: string) => html.replace(/<\/(li|h3|p|span)>/g, "\n").replace(/<[^>]+>/g, "");
const [WORKING, PROJECTS, LOUNGE] = [0, 1, 2];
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

  it("gives every project and the lounge a way to the map, and every ticket a button with its title", () => {
    const html = render([
      { project: "almanac", runs: [] },
      { project: "p", runs: [run({ open: false })] },
    ]);
    expect(names(html)).toEqual(["Show on map: almanac", "p-1: A brief", "Show on map: p", "Show on map: the lounge"]);
  });

  it("writes a project's name and a ticket's title as text, never as markup", () => {
    const html = render([
      { project: "<b>p</b>", runs: [run({ title: '"><img src=x>', text: "<i>a</i> · running 2h" })] },
    ]);
    expect(html).not.toMatch(/<(b|i|img)\b/);
    expect(html).toContain("&lt;b&gt;p&lt;/b&gt;");
    expect(html).toContain("&lt;i&gt;a&lt;/i&gt;");
  });

  it("says under Lounge what each agent's label says, with the last run's ticket as a button", () => {
    const last = run({ key: "quiet-9", open: false, text: "moved to Done, 21h ago" });
    const html = render(
      [],
      [
        { name: "brief-builder", out: ["p"], text: "An open run in p." },
        { name: "controller", out: [], last, text: "Last: quiet-9, moved to Done, 21h ago" },
        { name: "design-critic", out: [], text: "Never reported.", silent: true },
        {
          name: "design-judge",
          out: [],
          last: run({ key: "atrium-50", open: false, stale: true, text: "without a word, 3h ago" }),
          text: "Left atrium-50 without a word, 3h ago",
        },
      ],
    );
    expect(section(html, LOUNGE).split("\n").filter(Boolean)).toEqual([
      "Lounge",
      "Show on mapbrief-builder",
      "An open run in p.",
      "controller",
      "Last: quiet-9, moved to Done, 21h ago",
      "design-critic",
      "Never reported.",
      "design-judge",
      "Left atrium-50 without a word, 3h ago",
    ]);
    expect(names(html)).toEqual(["Show on map: the lounge", "quiet-9: A brief", "atrium-50: A brief"]);
  });
});
