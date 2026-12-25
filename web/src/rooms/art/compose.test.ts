import { describe, expect, it } from "vitest";
import { characterFrames, stack } from "./compose";
import type { Look, Pose } from "./types";

describe("stack", () => {
  it("draws later layers over earlier ones and leaves the rest as it was", () => {
    expect(
      stack(4, 3, [
        { grid: ["aaa", "aaa"], at: [0, 0] },
        { grid: ["b.", ".b"], at: [2, 1] },
      ]),
    ).toEqual(["aaa.", "aab.", "...b"]);
  });

  it("cuts off what falls outside", () => {
    expect(stack(2, 2, [{ grid: ["abc", "def", "ghi"], at: [-1, -1] }])).toEqual(["ef", "hi"]);
  });
});

describe("characterFrames", () => {
  const poses: Pose[] = [
    { name: "stand", grid: ["....", "....", ".12."], facing: "toward", head: [1, 1] },
    { name: "work1", grid: ["....", "....", ".12."], facing: "away", head: [1, 0], hand: { item: "up", at: [3, 0] } },
  ];
  const look: Look = {
    name: "helper",
    slots: { "1": "R", "2": "k" },
    head: { toward: ["ab"], away: ["bb"], down: ["aa"] },
    hat: {
      toward: { grid: ["HH"], at: [0, -1] },
      away: { grid: ["hh"], at: [0, 1] },
      down: { grid: ["H"], at: [0, 0] },
    },
    hand: { up: ["T", "n"] },
  };

  it("puts the look's own colours in the body's slots, with the head and hat the pose faces", () => {
    const [stand, work] = characterFrames(poses, look, [1, 2]);
    expect(stand).toMatchObject({ name: "helper/stand", grid: [".HH.", ".ab.", ".Rk."], anchor: [1, 2] });
    expect(work).toMatchObject({ name: "helper/work1", grid: [".bbT", ".hhn", ".Rk."] });
  });

  it("refuses a pose that names a slot or a thing the look doesn't have", () => {
    const pose = (over: Partial<Pose>): Pose[] => [{ ...poses[0]!, ...over }];
    expect(() => characterFrames(pose({ grid: ["9..."] }), look, [1, 2])).toThrow("helper/stand: no colour for slot 9");
    expect(() => characterFrames(pose({ hand: { item: "down", at: [0, 0] } }), look, [1, 2])).toThrow(
      "helper/stand: nothing drawn for down",
    );
  });
});
