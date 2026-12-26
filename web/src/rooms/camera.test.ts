import { describe, expect, it } from "vitest";
import { LOUNGE_SIGHT, lookAt, nearestStep, openingStep, stepRange, zoomTo } from "./camera";

const PHONE = 2.625;
const MAP = { w: 1600, h: 1200 };
const BOX = { w: 900, h: 560 };

describe("the steps of the zoom", () => {
  it("run from half a CSS pixel for an art pixel to six", () => {
    expect(stepRange(1)).toEqual({ min: 1, max: 6 });
    expect(stepRange(2)).toEqual({ min: 1, max: 12 });
    expect(stepRange(PHONE)).toEqual({ min: 2, max: 15 });
  });

  it("settle on the nearest whole number of device pixels, inside the range", () => {
    expect(nearestStep(1.6, PHONE)).toBe(4);
    expect(nearestStep(1.75, PHONE)).toBe(5);
    expect(nearestStep(0.1, PHONE)).toBe(2);
    expect(nearestStep(40, 1)).toBe(6);
  });

  it("open where one room fits: by its width on a phone, by its height with the label in a wide box", () => {
    expect(openingStep({ w: 358, h: 590 }, PHONE)).toBe(4);
    expect(openingStep({ w: 888, h: 560 }, 1)).toBe(3);
    expect(openingStep({ w: 100, h: 60 }, 1)).toBe(1);
  });

  it("open on the lounge where its height fits: smaller in a wide box, as a room on a phone", () => {
    expect(openingStep({ w: 888, h: 560 }, 1, LOUNGE_SIGHT)).toBe(2);
    expect(openingStep({ w: 358, h: 590 }, PHONE, LOUNGE_SIGHT)).toBe(4);
  });
});

describe("where the map goes", () => {
  it("puts a point in the middle of the box, half a label lower", () => {
    expect(lookAt([800, 600], 2, BOX, MAP, 1)).toEqual({ x: 450 - 1600, y: 280 + 40 - 1200, scale: 2 });
  });

  it("holds the point under the pointer when the step changes", () => {
    const view = { x: -300, y: -200, scale: 2 };
    expect(zoomTo(view, 3, [100, 200], BOX, MAP, 1)).toEqual({ x: 100 - 200 * 3, y: 200 - 200 * 3, scale: 3 });
  });

  it("stops at the map's edges, and centres a map smaller than its box", () => {
    expect(lookAt([0, 0], 2, BOX, MAP, 1)).toMatchObject({ x: 0, y: 0 });
    expect(lookAt([1600, 1200], 2, BOX, MAP, 1)).toMatchObject({ x: 900 - 3200, y: 560 - 2400 });
    expect(lookAt([0, 0], 1, BOX, { w: 500, h: 300 }, 1)).toMatchObject({ x: 200, y: 130 });
  });

  it("lands on whole device pixels", () => {
    const { x, y, scale } = lookAt([733, 401], 5, { w: 358, h: 590 }, MAP, PHONE);
    for (const n of [x * PHONE, y * PHONE, scale * PHONE]) expect(n).toBeCloseTo(Math.round(n), 6);
    expect(scale * PHONE).toBeCloseTo(5, 6);
  });
});
