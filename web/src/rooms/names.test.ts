import { describe, expect, it } from "vitest";
import { liftsOf, widthOf } from "./names";

/** Each name's lift, in the order given, under a sign whose lower edge is at `roof`. */
const lifts = (...names: [x: number, y: number, width: number, roof?: number][]) => {
  const found = liftsOf(names.map(([x, y, width, roof = 0], i) => ({ id: String(i), at: [x, y], width, roof })));
  return names.map((_, i) => found.get(String(i)));
};

describe("the names over the figures", () => {
  it("hang where they belong when they don't touch, side by side or one over the other", () => {
    expect(lifts([0, 100, 60], [60, 100, 60])).toEqual([0, 0]);
    expect(lifts([0, 100, 60], [0, 82, 60])).toEqual([0, 0]);
  });

  it("go up by one line for the one to the right when two at the same height would touch", () => {
    expect(lifts([0, 100, 60], [59, 100, 60])).toEqual([0, 18]);
    expect(lifts([59, 100, 60], [0, 100, 60])).toEqual([18, 0]);
  });

  it("go up only as far as needed, over the one further to the front", () => {
    expect(lifts([10, 90, 60], [0, 100, 60])).toEqual([8, 0]);
  });

  it("stack up from the front to the back, and leave out what hangs beside them", () => {
    // 100 and 95 touch: the second goes to 82. So the third, at 80, goes to 64. The fourth is far to the right.
    expect(lifts([0, 100, 60], [20, 95, 60], [30, 80, 60], [200, 95, 60])).toEqual([0, 13, 16, 0]);
  });

  it("have no place where they would go under the sign, and stand in nobody's way there", () => {
    // The first two take 100 to 82 and 82 to 64. Under a sign that ends at 47 the third has no 18 left, at 46 it has.
    expect(lifts([0, 100, 60], [5, 100, 60], [10, 90, 60, 47], [40, 90, 30, 46])).toEqual([0, 18, undefined, 26]);
    expect(lifts([0, 100, 60, 82])).toEqual([0]);
    expect(lifts([0, 100, 60, 83])).toEqual([undefined]);
  });

  it("have a width that grows with the name and stops at 200", () => {
    expect(widthOf("helga")).toBe(45);
    expect(widthOf("impeccable-manual-edit-applier")).toBe(200);
    expect(widthOf("x".repeat(90))).toBe(200);
  });
});
