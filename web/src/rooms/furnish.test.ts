import { describe, expect, it } from "vitest";
import { thingsIn } from "./furnish";

const frames = (project: string) => thingsIn(project).map((thing) => thing.frame);
const names = Array.from({ length: 200 }, (_, i) => `project-${i}`);

describe("what stands in a room", () => {
  it("gives game-engine its cabinet, and every other project the crate", () => {
    expect(frames("game-engine")).toContain("object/game-engine");
    expect(frames("game-engine")).not.toContain("prop/crate");
    for (const project of ["almanac", "engine", "constructor", "__proto__"])
      expect(frames(project).filter((frame) => !/shelf|rug|plant|lamp/.test(frame))).toEqual(["prop/crate"]);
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
