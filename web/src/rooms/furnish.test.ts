import { describe, expect, it } from "vitest";
import { busyIn, thingsIn } from "./furnish";

const frames = (project: string) => thingsIn(project).map((thing) => thing.frame);
const names = Array.from({ length: 200 }, (_, i) => `project-${i}`);

describe("what stands in a room", () => {
  /** As the board spells them. */
  const DRAWN = [
    "game-engine",
    "prism-rust",
    "imbatranimOS",
    "oriel",
    "Readarr",
    "atrium",
    "vps-deploy",
    "my-personal-skills",
    "newspapper",
    "orangery",
    "satchel",
    "presentation-sites",
    "shelfmark",
    "gatehouse",
    "almanac",
    "wzd_auth",
    "wicket",
    "just-a-bot",
    "comercial-website",
    "3D-sandbox",
    "scoala-ramna-theme",
    "master-thesis-research",
    "lantern",
    "imbatranim-apps",
    "gazette",
    "educational-platform",
    "brief-board",
    "trips",
    "churchix",
  ];
  const objectIn = (project: string) =>
    frames(project).filter((frame) => !/^prop\/(shelf|rug|plant|lamp)$/.test(frame));

  it.each(DRAWN)("gives %s an object of its own", (project) => {
    expect(objectIn(project)).toEqual([`object/${project}`]);
  });

  it("gives every other project the crate, and one that is spelled otherwise too", () => {
    for (const project of ["project-1", "engine", "readarr", "Oriel", "constructor", "__proto__"])
      expect(objectIn(project), project).toEqual(["prop/crate"]);
  });

  it("has a second look for the moving part of an object, on the object itself, and none for the crate", () => {
    const [object] = thingsIn("oriel").filter(({ frame }) => frame === "object/oriel");
    expect(busyIn("oriel")).toEqual({ frame: "busy/oriel", at: object!.at });
    expect([busyIn("game-engine"), busyIn("project-1"), busyIn("__proto__")]).toEqual([null, null, null]);
  });

  it("puts the shelf, the plant and the rug in places of their own from one project to the next", () => {
    const places = (frame: string) =>
      new Set(names.map((project) => JSON.stringify(thingsIn(project).find((thing) => thing.frame === frame))));
    expect([places("prop/shelf").size, places("prop/plant").size, places("prop/rug").size]).toEqual([4, 4, 3]);
    expect(places("prop/crate").size).toBe(1);
  });

  it("draws what stands further back first, over the rug", () => {
    for (const project of names) {
      const [shelf, rug, ...standing] = thingsIn(project);
      expect([shelf!.frame, rug!.frame]).toEqual(["prop/shelf", "prop/rug"]);
      const depths = standing.map(({ at }) => at[0] + at[1]);
      expect(depths).toEqual([...depths].sort((a, b) => a - b));
    }
  });
});
