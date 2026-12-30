import { expect, test, type Page } from "@playwright/test";
import { FRAMES, WORK_ROWS } from "../src/rooms/art/frames";
import { BASE, runsBoard, stubBoard, visitTo, type RunNews } from "./fixtures";

/** Who has an open run on which ticket. */
type Runs = Record<string, string>;
const PROJECTS = ["almanac", "lantern", "wicket"];

/** No walk takes over eight seconds. */
const WHOLE_WALK = 8001;

const figures = (page: Page, doing = "") =>
  page.getByTestId("rooms-map").locator(doing ? `[data-doing="${doing}"]` : "[data-figure]");
const running = (page: Page) => page.evaluate(() => document.getAnimations().length);

/**
 * The page with these runs. A walk stands still until `walkOn` moves it: its animation is its only clock, so each one
 * is stopped as it begins.
 */
async function open(page: Page, runs: Runs, before?: () => Promise<void>, projects = PROJECTS) {
  await page.addInitScript(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (this: Element, frames, options) {
      const animation = animate.call(this, frames, options);
      if (typeof options === "object" && options.id === "walk") {
        animation.pause();
        Object.defineProperty(animation, "startTime", { get: () => 0, set: () => undefined });
      }
      return animation;
    };
  });
  await stubBoard(page);
  let now = runs;
  let news: RunNews = {};
  await page.route("**/brief-board-api/api/board", (route) => route.fulfill({ json: runsBoard(projects, now, news) }));
  await before?.();
  await page.goto(`${BASE}rooms`);
  await figures(page).first().waitFor({ state: "attached" });
  return {
    /** What the board says from its next answer on. */
    set(next: Runs) {
      now = next;
    },
    /** The next poll, at once. */
    async say(next: Runs, more: RunNews = {}) {
      now = next;
      news = more;
      await poll(page);
    },
  };
}

/** Asks the board now, and waits until the page has shown the answer. */
async function poll(page: Page) {
  const answers = ["board", "visits"].map((what) => page.waitForResponse(`**/brief-board-api/api/${what}`));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  for (const answer of await Promise.all(answers)) await answer.finished();
  await page.evaluate(() => new Promise((done) => setTimeout(() => requestAnimationFrame(done), 50)));
}

/** Moves everybody who walks on by so many milliseconds. */
const walkOn = (page: Page, ms: number) =>
  page.evaluate(async (ms) => {
    const walkOf = (el: Element) => el.getAnimations().find((animation) => animation.id === "walk");
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    const all = [...document.querySelectorAll('[data-doing="walk"]')];
    await Promise.all(
      all.map(async (el) => {
        let left = ms;
        for (let leg = walkOf(el); leg; leg = walkOf(el)) {
          const long = Number(leg.effect?.getTiming().duration) - Number(leg.currentTime);
          if (left < long) {
            leg.currentTime = Number(leg.currentTime) + left;
            return;
          }
          left -= long;
          leg.finish();
          while (el.isConnected && walkOf(el) === leg) await frame();
        }
      }),
    );
    await frame();
  }, ms);

/** The feet of a figure, on the screen. */
async function feetOf(page: Page, name: string) {
  const at = await page
    .locator(`[data-figure="${name}"]`)
    .evaluate((el) => [el.getBoundingClientRect().x, el.getBoundingClientRect().y]);
  return at.map(Math.round);
}

/** Each figure that isn't at a desk of its own, as "name doing". */
const abroad = (page: Page) =>
  figures(page).evaluateAll((all) =>
    all
      .map((el) => `${el.getAttribute("data-figure")} ${el.getAttribute("data-doing")}`)
      .filter((line) => !line.endsWith(" desk"))
      .sort(),
  );
const seated = (page: Page) => figures(page, "desk").count();

test("a run that opens sends the builder from its desk to the room, and its end brings it back", async ({ page }) => {
  const board = await open(page, {});
  expect([await seated(page), await abroad(page)]).toEqual([17, []]);
  const desk = await feetOf(page, "brief-builder");

  await board.say({ "wicket-1": "builder-a" });
  expect([await seated(page), await abroad(page)]).toEqual([16, ["builder-a walk"]]);
  expect(await feetOf(page, "builder-a")).toEqual(desk);
  await walkOn(page, WHOLE_WALK);
  expect([await seated(page), await abroad(page)]).toEqual([16, ["builder-a work"]]);
  const room = await page.locator('[data-room="wicket"]').boundingBox();
  const [x = 0, y = 0] = await feetOf(page, "builder-a");
  if (!room) throw new Error("no room");
  expect(x).toBeGreaterThan(room.x + room.width * 0.4);
  expect(x).toBeLessThan(room.x + room.width * 0.8);
  expect(y).toBeGreaterThan(room.y + room.height * 0.4);
  expect(y).toBeLessThan(room.y + room.height * 0.9);

  await board.say({});
  expect([await seated(page), await abroad(page)]).toEqual([16, ["brief-builder walk"]]);
  await walkOn(page, WHOLE_WALK);
  expect([await seated(page), await abroad(page)]).toEqual([17, []]);
  expect(await feetOf(page, "brief-builder")).toEqual(desk);
});

test("a run that ends mid-walk turns the builder round where it is, and the way back takes as long as the way there", async ({
  page,
}) => {
  const board = await open(page, {});
  const desk = await feetOf(page, "brief-builder");
  await board.say({ "wicket-1": "builder-a" });
  await walkOn(page, 2600);
  const halfway = await feetOf(page, "builder-a");
  expect(halfway).not.toEqual(desk);
  await board.say({});
  expect(await abroad(page)).toEqual(["brief-builder walk"]);
  expect(await feetOf(page, "brief-builder")).toEqual(halfway);
  await walkOn(page, WHOLE_WALK);
  expect(await seated(page)).toBe(17);
  expect(await feetOf(page, "brief-builder")).toEqual(desk);
});

test("work that ends in one room and begins in another in the same answer is one builder's walk", async ({ page }) => {
  const board = await open(page, { "almanac-1": "builder-a" });
  const builders = page.locator('[data-character="brief-builder"]');
  const place = await feetOf(page, "builder-a");

  await board.say({ "wicket-1": "builder-b" });
  expect([await seated(page), await abroad(page)]).toEqual([16, ["builder-b walk"]]);
  expect(await feetOf(page, "builder-b")).toEqual(place);
  await walkOn(page, 1500);
  await expect(builders).toHaveCount(1);
  expect(await feetOf(page, "builder-b")).not.toEqual(place);
  await walkOn(page, WHOLE_WALK);
  expect([await seated(page), await abroad(page)]).toEqual([16, ["builder-b work"]]);
  await expect(builders).toHaveCount(1);
  const room = await page.locator('[data-room="wicket"]').boundingBox();
  const [x = 0, y = 0] = await feetOf(page, "builder-b");
  if (!room) throw new Error("no room");
  expect(x).toBeGreaterThan(room.x + room.width * 0.4);
  expect(x).toBeLessThan(room.x + room.width * 0.8);
  expect(y).toBeGreaterThan(room.y + room.height * 0.4);
  expect(y).toBeLessThan(room.y + room.height * 0.9);
});

test("three runs in three projects show three builders, and none is left at the desk", async ({ page }) => {
  const board = await open(page, { "wicket-1": "builder-a" });
  await board.say({ "almanac-1": "builder-b", "lantern-1": "redesign-c", "wicket-1": "builder-a" });
  expect(await abroad(page)).toEqual(["builder-a work", "builder-b walk", "redesign-c walk"]);
  await walkOn(page, WHOLE_WALK);
  expect(await abroad(page)).toEqual(["builder-a work", "builder-b work", "redesign-c work"]);
  await expect(page.locator('[data-character="brief-builder"]')).toHaveCount(3);
  await board.say({ "wicket-1": "builder-a" });
  expect(await abroad(page)).toEqual(["builder-a work", "builder-b walk", "redesign-c walk"]);
  await walkOn(page, WHOLE_WALK);
  expect([await seated(page), await abroad(page)]).toEqual([16, ["builder-a work"]]);
});

test("nobody walks on the first load, and who has an open run is in its room", async ({ page }) => {
  await open(page, { "almanac-1": "controller", "wicket-1": "Helga <b>" });
  expect([await seated(page), await abroad(page)]).toEqual([16, ["Helga <b> work", "controller work"]]);
  await expect(page.locator('[data-figure="Helga <b>"]')).toHaveAttribute("data-character", "helper");
  await expect(page.getByTestId("rooms-map").getByText("Helga <b>", { exact: true })).toHaveCount(1);
});

const setHidden = (page: Page, hidden: boolean) =>
  page.evaluate((value) => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => value });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);

test("a tab that was hidden places everybody when it is seen again, and runs no animation while it is hidden", async ({
  page,
}) => {
  const board = await open(page, {});
  await board.say({ "wicket-1": "builder-a" });
  await walkOn(page, 1000);
  expect(await abroad(page)).toEqual(["builder-a walk"]);

  await setHidden(page, true);
  await expect.poll(() => running(page)).toBe(0);
  expect(await abroad(page)).toEqual(["builder-a work"]);
  // Two answers that nobody saw: one run more, and then that one gone and the first one passed on.
  board.set({ "almanac-1": "controller", "wicket-1": "builder-a" });
  board.set({ "lantern-1": "controller", "wicket-1": "builder-b" });
  const answer = page.waitForResponse("**/brief-board-api/api/board");
  await setHidden(page, false);
  await answer;
  await expect.poll(() => abroad(page)).toEqual(["builder-b work", "controller work"]);

  await board.say({ "wicket-1": "builder-b" });
  expect(await abroad(page)).toEqual(["builder-b work", "controller walk"]);
});

test("Pause motion stops everything, places what changes, and outlives a reload", async ({ page }) => {
  const board = await open(page, { "almanac-1": "builder-a" });
  await board.say({ "almanac-1": "builder-a", "wicket-1": "controller" });
  expect(await abroad(page)).toEqual(["builder-a work", "controller walk"]);
  expect(await running(page)).toBeGreaterThan(17);

  await page.getByRole("button", { name: "Pause motion" }).click();
  expect(await running(page)).toBe(0);
  expect(await abroad(page)).toEqual(["builder-a work", "controller work"]);
  await board.say({ "lantern-1": "builder-a" });
  expect([await seated(page), await abroad(page)]).toEqual([16, ["builder-a work"]]);
  expect(await running(page)).toBe(0);
  expect(await page.evaluate(() => localStorage.getItem("brief-board.rooms-motion"))).toBe("paused");

  await page.reload();
  await figures(page).first().waitFor({ state: "attached" });
  expect(await running(page)).toBe(0);
  await page.getByRole("button", { name: "Resume motion" }).click();
  // Sixteen in the lounge, the builder at work, and the projector's reels that turn meanwhile.
  await expect.poll(() => running(page)).toBe(18);
  await board.say({});
  expect(await abroad(page)).toEqual(["brief-builder walk"]);
});

test("under reduced motion nothing is animated, a change is placed, and the page says why", async ({ page }) => {
  const board = await open(page, {}, () => page.emulateMedia({ reducedMotion: "reduce" }));
  await board.say({ "wicket-1": "builder-a" });
  expect([await running(page), await abroad(page)]).toEqual([0, ["builder-a work"]]);
  await expect(page.getByText("this device asks for less motion")).toBeVisible();
  await expect(page.getByRole("button", { name: /motion/ })).toHaveCount(0);
});

const PICTURES = [
  ...Object.entries(FRAMES).map(([name, { x, y }]) => ({ name, x, y, isWork: false })),
  ...Object.entries(WORK_ROWS).flatMap(([who, { y, wide, poses }]) =>
    poses.split(" ").map((pose, i) => ({ name: `${who}/${pose}`, x: i * wide, y, isWork: true })),
  ),
];

/** Who works in a room, with the picture that it shows, of the sheet it is on. */
const shownAtWork = (page: Page) =>
  figures(page, "work").evaluateAll(
    (all, pictures) =>
      all
        .map((el) => {
          const strip = el.querySelector("[style*='background-position']");
          if (!strip) return "nobody";
          const { transform, backgroundPositionY, backgroundImage } = getComputedStyle(strip);
          const [x, y] = [-new DOMMatrix(transform).e, -parseFloat(backgroundPositionY)];
          const isWork = backgroundImage.includes("/work-");
          const shown = pictures.find((one) => one.isWork === isWork && one.x === x && one.y === y);
          return shown?.name ?? `nothing at ${x},${y}`;
        })
        .sort(),
    PICTURES,
  );
/** Everybody with the first picture of the first scene of its trade. */
const STILLS = [
  "brief-auditor/compare1",
  "brief-builder/measure1",
  "brief-writer/proof1",
  "code-finder/trace1",
  "comment-sicko/blow1",
  "controller/talk1",
  "design-critic/photos1",
  "design-director/match1",
  "design-judge/weigh1",
  "design-sketcher/paint1",
  "impeccable-asset-producer/mix1",
  "impeccable-documenter/tape1",
  "impeccable-finish-reviewer/inspect1",
  "impeccable-manual-edit-applier/dip1",
  "owner-steps/count1",
  "researcher/draw1",
  "screen-capturer/focus1",
];
const FIVE_ROOMS = [...PROJECTS, "gazette", "orchard"];
/** How many animations each figure at work has. */
const movingAtWork = (page: Page) =>
  figures(page, "work").evaluateAll((all) => all.map((el) => el.getAnimations({ subtree: true }).length));
const zoomOut = (page: Page) => page.getByTestId("rooms-map").locator("button", { hasText: "−" });

for (const still of ["under reduced motion", "while motion is paused", "on the furthest zoom"]) {
  test(`${still} everybody at an object holds the first picture of its first scene, and a hand that is up stays up`, async ({
    page,
  }) => {
    const visits = STILLS.map((name, i) => visitTo(`${FIVE_ROOMS[i % 5]}-1`, name.split("/")[0]!, i + 1, 20 - i));
    const here = async () => {
      await page.route("**/brief-board-api/api/visits", (route) =>
        route.fulfill({ json: { open: visits, latest: visits } }),
      );
    };
    if (still === "under reduced motion") await page.emulateMedia({ reducedMotion: "reduce" });
    const board = await open(page, {}, here, FIVE_ROOMS);
    if (still !== "under reduced motion") await expect.poll(() => movingAtWork(page)).toEqual(STILLS.map(() => 1));
    if (still !== "under reduced motion") await page.getByRole("button", { name: "Pause motion" }).click();
    expect(await running(page)).toBe(0);
    if (still === "on the furthest zoom") {
      // The page's clock stands still, and with it a zoom that glides. Paused, a zoom is there at once.
      const name = page.getByTestId("rooms-map").getByText("design-judge", { exact: true });
      while ((await name.count()) > 0) await zoomOut(page).click();
      await page.getByRole("button", { name: "Resume motion" }).click();
      // The objects move on.
      expect(await running(page)).toBeGreaterThan(0);
    }
    await expect.poll(() => shownAtWork(page)).toEqual(STILLS);
    expect(await movingAtWork(page)).toEqual(STILLS.map(() => 0));

    await page.route("**/brief-board-api/api/visits", (route) => route.fulfill({ json: { open: [], latest: [] } }));
    await board.say({ "wicket-1": "helga" }, { asking: ["wicket-1"] });
    await walkOn(page, WHOLE_WALK);
    expect([await shownAtWork(page), await movingAtWork(page)]).toEqual([["helper/ask1"], [0]]);
    await board.say({ "wicket-1": "helga" }, { ended: { "wicket-1": "moved" } });
    expect((await shownAtWork(page)).filter((name) => name.includes("cheer"))).toEqual([]);
    expect(await figures(page, "work").count()).toBe(0);
  });
}

/** How long the loops of the figures at work are, in ms, by name. */
const loops = async (page: Page) =>
  new Map(
    await figures(page, "work").evaluateAll((all) =>
      all.map((el) => {
        const [loop] = el.getAnimations({ subtree: true });
        return [el.getAttribute("data-figure"), Number(loop?.effect?.getTiming().duration)] as const;
      }),
    ),
  );

test("at work a figure plays its scenes one after the other, and two of a kind aren't in step", async ({ page }) => {
  const judges = [visitTo("wicket-1", "design-judge", 12, 12), visitTo("lantern-1", "design-judge", 13, 11)];
  const here = async () => {
    await page.route("**/brief-board-api/api/visits", (route) =>
      route.fulfill({ json: { open: judges, latest: judges } }),
    );
  };
  await open(page, {}, here);
  await expect.poll(() => movingAtWork(page)).toEqual([1, 1]);
  const phases = await figures(page, "work").evaluateAll((all) =>
    all.map((el) => {
      const [loop] = el.getAnimations({ subtree: true });
      const { delay = 0, duration } = loop?.effect?.getTiming() ?? {};
      return (Number(loop?.currentTime) - delay) % Number(duration);
    }),
  );
  expect(phases).toHaveLength(2);
  expect(Math.abs((phases[0] ?? 0) - (phases[1] ?? 0))).toBeGreaterThan(1000);

  const shifts = await figures(page, "work")
    .first()
    .locator("> div > div")
    .evaluate((strip) => {
      const [loop] = strip.getAnimations();
      const { delay = 0, duration } = loop?.effect?.getTiming() ?? {};
      loop?.pause();
      const seen: number[] = [];
      for (let at = 0; loop && at < Number(duration); at += 50) {
        // The first round began before the page did, so this is the second one.
        loop.currentTime = Number(duration) + delay + at;
        const x = -new DOMMatrix(getComputedStyle(strip).transform).e;
        if (seen.at(-1) !== x) seen.push(x);
      }
      return seen;
    });
  const { wide, poses } = WORK_ROWS["design-judge"];
  expect(shifts.map((x) => poses.split(" ")[x / wide]).join(" ")).toBe(
    "think1 think2 stand weigh1 weigh2 stand work1 stand work2 stand turn1 turn2 stand work1 stand work2 stand",
  );
});

test("a figure raises its hand while its ticket has an open question, and the label and the list say so", async ({
  page,
}) => {
  const board = await open(page, { "wicket-1": "builder-a", "lantern-1": "helga" });
  await expect.poll(() => movingAtWork(page)).toEqual([1, 1]);
  const label = page.locator('[data-room="wicket"]');
  const list = page.getByRole("region", { name: "Working now" });
  const words = "builder-a · asked a question · running 1h";
  expect((await loops(page)).get("builder-a")).toBeGreaterThanOrEqual(20_000);
  await expect(label).not.toContainText("asked");

  await board.say({ "wicket-1": "builder-a", "lantern-1": "helga" }, { asking: ["wicket-1"] });
  await expect(label).toContainText(words);
  await expect(list).toContainText(`wicket-1 · ${words}`);
  await expect(page.locator('[data-room="lantern"]')).not.toContainText("asked");
  expect((await loops(page)).get("builder-a")).toBe(1750);
  expect((await shownAtWork(page))[0]).toMatch(/^brief-builder\/ask[12]$/);
  expect((await loops(page)).get("helga")).toBeGreaterThanOrEqual(20_000);

  await board.say({ "wicket-1": "builder-a", "lantern-1": "helga" });
  await expect(label).not.toContainText("asked");
  await expect(list).not.toContainText("asked");
  expect((await loops(page)).get("builder-a")).toBeGreaterThanOrEqual(20_000);
});

test("a figure whose run ended by a move cheers once before it walks, and one that was released walks at once", async ({
  page,
}) => {
  const runs = { "wicket-1": "builder-a", "lantern-1": "helga" };
  const board = await open(page, runs);
  await expect.poll(() => movingAtWork(page)).toEqual([1, 1]);
  await board.say(runs, { ended: { "lantern-1": "released" } });
  expect(await abroad(page)).toEqual(["builder-a work", "helga walk"]);

  await board.say({ "wicket-1": "builder-a" }, { ended: { "wicket-1": "moved" } });
  await expect(page.locator('[data-room="wicket"]')).toContainText("Last: wicket-1, moved to Done, just now");
  expect(await abroad(page)).toEqual(["builder-a work", "helga walk"]);
  const cheer = await page
    .locator('[data-figure="builder-a"] > div > div')
    .evaluate((strip) => strip.getAnimations().map(({ effect }) => effect?.getTiming()));
  expect(cheer.map((timing) => [timing?.duration, timing?.iterations])).toEqual([[880, 1]]);
  expect((await shownAtWork(page))[0]).toMatch(/^brief-builder\/cheer[12]$/);
  await expect.poll(() => abroad(page)).toEqual(["brief-builder walk", "helga walk"]);
  await board.say({ "wicket-1": "builder-a" }, { ended: { "wicket-1": "moved" } });
  expect(await abroad(page)).toEqual(["brief-builder walk", "helga walk"]);
});

/** Keeps a file back until it is sent. */
async function hold(page: Page, url: string) {
  let send = () => undefined as void;
  const sent = new Promise<void>((go) => (send = go));
  let ask = () => undefined as void;
  const asked = new Promise<void>((there) => (ask = there));
  await page.route(url, async (route) => {
    ask();
    await sent;
    await route.continue();
  });
  return { asked, send: () => send() };
}

test("a figure at work stands until the second sheet is there, and then plays where it stood", async ({ page }) => {
  const sheet = await hold(page, "**/work-day*.png");
  await open(page, { "wicket-1": "builder-a" });
  await sheet.asked;
  const [feet, frame] = [await feetOf(page, "builder-a"), page.locator('[data-figure="builder-a"] > div')];
  const box = await frame.boundingBox();
  expect([await shownAtWork(page), await movingAtWork(page)]).toEqual([["brief-builder/stand"], [0]]);
  sheet.send();
  await expect.poll(() => movingAtWork(page)).toEqual([1]);
  expect([await feetOf(page, "builder-a"), await frame.boundingBox()]).toEqual([feet, box]);
  expect((await shownAtWork(page))[0]).not.toContain("nothing");
});

test("only transform and opacity are animated", async ({ page }) => {
  const board = await open(page, { "almanac-1": "builder-a" });
  await board.say({ "wicket-1": "controller" });
  const animated = await page.evaluate(() => {
    const own = new Set(["offset", "computedOffset", "easing", "composite"]);
    const names = document
      .getAnimations()
      .flatMap(({ effect }) => (effect instanceof KeyframeEffect ? effect.getKeyframes() : []))
      .flatMap((frame) => Object.keys(frame).filter((name) => !own.has(name)));
    return [...new Set(names)].sort();
  });
  expect(animated.filter((name) => name !== "opacity")).toEqual(["transform"]);
});

test("a fifth run in a room has no figure, and the label counts it", async ({ page }) => {
  const four = { "wicket-1": "builder-1", "wicket-2": "builder-2", "wicket-3": "builder-3", "wicket-4": "builder-4" };
  const board = await open(page, four);
  const label = page.locator('[data-room="wicket"]');
  await expect(label).not.toContainText("+");
  await board.say({ ...four, "wicket-5": "Helga" });
  await expect(label).toContainText("+1");
  await expect(label).not.toContainText("Helga");
  expect((await abroad(page)).at(0)).toBe("Helga walk");
  await walkOn(page, WHOLE_WALK);
  expect(await abroad(page)).toEqual(["builder-1 work", "builder-2 work", "builder-3 work", "builder-4 work"]);
  await expect(page.getByRole("region", { name: "Working now" })).toContainText("wicket-5 · Helga · running");
});

test("two judges visit one ticket: they come one after the other, and leave one after the other", async ({ page }) => {
  const [first, second] = [visitTo("wicket-1", "design-judge", 1, 12), visitTo("wicket-1", "design-judge", 2, 11)];
  const board = await open(page, { "wicket-1": "builder-a" });
  const desk = await feetOf(page, "design-judge");
  const working = page.getByRole("region", { name: "Working now" });
  /** What the board says of visits from its next answer on, and that answer. */
  const say = async (...open: ReturnType<typeof visitTo>[]) => {
    await page.route("**/brief-board-api/api/visits", (route) => route.fulfill({ json: { open, latest: open } }));
    await board.say({ "wicket-1": "builder-a" });
  };

  await say(first);
  expect([await seated(page), await abroad(page)]).toEqual([15, ["builder-a work", "design-judge walk"]]);
  await expect(page.locator('[data-figure="design-judge"]')).toHaveAttribute("data-character", "design-judge");
  expect(await feetOf(page, "design-judge")).toEqual(desk);
  await walkOn(page, WHOLE_WALK);
  await say(first, second);
  expect(await abroad(page)).toEqual(["builder-a work", "design-judge walk", "design-judge work"]);
  await walkOn(page, WHOLE_WALK);
  expect(await abroad(page)).toEqual(["builder-a work", "design-judge work", "design-judge work"]);
  await expect(page.locator('[data-room="wicket"]')).toContainText("design-judge · visiting for 11m");
  await expect(working.getByRole("listitem")).toHaveCount(3);
  await expect(working).toContainText("wicket-1 · design-judge · visiting for 12m");

  await say(second);
  expect(await abroad(page)).toEqual(["builder-a work", "design-judge walk", "design-judge work"]);
  await walkOn(page, WHOLE_WALK);
  expect([await seated(page), await abroad(page)]).toEqual([15, ["builder-a work", "design-judge work"]]);
  await say();
  expect(await abroad(page)).toEqual(["builder-a work", "design-judge walk"]);
  await walkOn(page, WHOLE_WALK);
  expect([await seated(page), await abroad(page)]).toEqual([16, ["builder-a work"]]);
  expect(await feetOf(page, "design-judge")).toEqual(desk);
});

test.describe("on a phone 360 px wide", () => {
  test.use({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 3 });

  test("no name covers another one, and no label a name, with four in a room at any zoom", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const open = [
      visitTo("wicket-1", "impeccable-manual-edit-applier", 1, 12),
      visitTo("wicket-2", "design-director", 2, 5),
    ];
    await stubBoard(page);
    await page.route("**/brief-board-api/api/visits", (route) => route.fulfill({ json: { open, latest: open } }));
    const runs = { "wicket-1": "controller", "wicket-2": "builder-shelfmark-12" };
    await page.route("**/brief-board-api/api/board", (route) => route.fulfill({ json: runsBoard(PROJECTS, runs) }));
    await page.goto(`${BASE}rooms`);
    const map = page.getByTestId("rooms-map");
    await expect(map.locator('[data-doing="work"]')).toHaveCount(4);
    await page.evaluate(() => document.fonts.ready);

    const four = [...Object.values(runs), ...open.map(({ visit }) => visit.agent)];
    /** The names that are shown, each with its box and whether all of it can be read, and the room's label. */
    const shown = async () => {
      const names = await Promise.all(four.map((name) => map.getByText(name, { exact: true }).all()));
      const label = map.locator('[data-room="wicket"]').getByText("wicket", { exact: true }).locator("..");
      return Promise.all(
        [...names.flat(), label].map((box, i, { length }) =>
          box.evaluate(
            (el, isLabel) => {
              const { left, right, top, bottom } = el.getBoundingClientRect();
              const whole = el.scrollWidth <= el.clientWidth;
              return { name: isLabel ? "the label" : el.textContent, left, right, top, bottom, whole };
            },
            i === length - 1,
          ),
        ),
      );
    };
    const zoom = (to: string) => map.locator("button", { hasText: to }).click();

    /** How many names each zoom shows, from the opening one down, and from there up. */
    const counts: number[] = [];
    const look = async () => {
      const all = await shown();
      counts.push(all.length - 1);
      for (const [i, a] of all.entries()) {
        expect(a.whole, `${a.name} at look ${counts.length}`).toBe(true);
        for (const b of all.slice(i + 1)) {
          const across = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const down = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          expect(across > 0.5 && down > 0.5, `${a.name} and ${b.name} at look ${counts.length}`).toBe(false);
        }
      }
    };
    for (const to of ["", "−", "−"]) {
      if (to) await zoom(to);
      await look();
    }
    // Under the label there is room for three at the zoom before the last. The furthest one shows none.
    expect(counts).toEqual([4, 3, 0]);
    for (let i = 0; i < 16; i++) {
      await zoom("+");
      await look();
    }
    expect(counts.slice(4)).toEqual(Array.from({ length: 15 }, () => 4));
  });
});

test("a stale run's figure sleeps", async ({ page }) => {
  await stubBoard(page);
  await page.goto(`${BASE}rooms`);
  await figures(page).first().waitFor({ state: "attached" });
  expect(await abroad(page)).toEqual(["builder-a work", "builder-b asleep"]);
  /** Which picture of its row a figure shows, and whether it changes. */
  const shown = (name: string) =>
    page.locator(`[data-figure="${name}"] > div > div`).evaluate((strip) => ({
      x: new DOMMatrix(getComputedStyle(strip).transform).e,
      moves: strip.getAnimations().length,
    }));
  expect(await shown("builder-b")).toEqual({ x: -FRAMES["brief-builder/asleep"].x, moves: 0 });
  await expect.poll(async () => (await shown("builder-a")).moves).toBe(1);
});

/** The objects that move, by the picture that comes and goes on them. */
const moving = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .filter(({ id }) => id === "busy")
      .map(({ effect }) => {
        const el = effect instanceof KeyframeEffect ? effect.target : null;
        return el && el instanceof HTMLElement ? el.style.backgroundPosition : null;
      }),
  );
const { x: BUSY_X, y: BUSY_Y } = FRAMES["busy/oriel"];
const ORIEL = `${-BUSY_X}px ${-BUSY_Y}px`;

test("an object moves while somebody works on it, not before they are there and not after", async ({ page }) => {
  const projects = ["game-engine", "oriel", "project-1"];
  const board = await open(page, {}, undefined, projects);
  expect(await moving(page)).toEqual([]);
  // The other two have nothing that moves: the cabinet and the crate.
  const all = { "oriel-1": "builder-a", "oriel-2": "controller", "game-engine-1": "builder-b", "project-1-1": "judge" };
  await board.say(all);
  expect(await moving(page)).toEqual([]);
  await walkOn(page, WHOLE_WALK);
  expect(await abroad(page)).toEqual(["builder-a work", "builder-b work", "controller work", "judge work"]);
  expect(await moving(page)).toEqual([ORIEL]);
  await board.say({});
  expect(await moving(page)).toEqual([]);
});

test("an object lies still while motion is paused, while the tab is hidden and when who works on it sleeps", async ({
  page,
}) => {
  const asleep = runsBoard(["oriel"], { "oriel-1": "builder-a" });
  for (const { run } of asleep.lanes.flatMap((lane) => lane.tickets)) if (run) run.stale = true;
  const board = await open(page, { "oriel-1": "builder-a" }, undefined, ["oriel"]);
  expect(await moving(page)).toEqual([ORIEL]);
  await page.getByRole("button", { name: "Pause motion" }).click();
  expect([await moving(page), await running(page)]).toEqual([[], 0]);
  await page.getByRole("button", { name: "Resume motion" }).click();
  expect(await moving(page)).toEqual([ORIEL]);
  await setHidden(page, true);
  await expect.poll(() => running(page)).toBe(0);
  await setHidden(page, false);
  await expect.poll(() => moving(page)).toEqual([ORIEL]);
  await page.route("**/brief-board-api/api/board", (route) => route.fulfill({ json: asleep }));
  await board.say({});
  expect([await moving(page), await abroad(page)]).toEqual([[], ["builder-a asleep"]]);
});

test("under reduced motion an object lies still", async ({ page }) => {
  await open(page, { "oriel-1": "builder-a" }, () => page.emulateMedia({ reducedMotion: "reduce" }), ["oriel"]);
  expect([await moving(page), await running(page), await abroad(page)]).toEqual([[], 0, ["builder-a work"]]);
});

test("other projects make another map, and everybody is placed on it", async ({ page }) => {
  const board = await open(page, {});
  await page.route("**/brief-board-api/api/board", (route) =>
    route.fulfill({ json: runsBoard(["almanac", "lantern"], { "lantern-1": "builder-a" }) }),
  );
  await board.say({});
  expect(await abroad(page)).toEqual(["builder-a work"]);
});

for (const theme of ["light", "dark"] as const)
  test(`the ${theme} theme loads its two sheets, the second one after the first paint, and not the other's`, async ({
    page,
  }) => {
    const sheets: string[] = [];
    page.on("request", (request) => {
      const name = /\/((?:work-)?(?:day|night))[^/]*\.png/.exec(request.url())?.[1];
      if (name && request.resourceType() === "image") sheets.push(name);
    });
    await page.addInitScript((t) => localStorage.setItem("brief-board.theme", t), theme);
    await open(page, { "wicket-1": "builder-a" });
    await expect.poll(() => movingAtWork(page)).toEqual([1]);
    await page.waitForLoadState("networkidle");
    expect(sheets).toEqual(theme === "light" ? ["day", "work-day"] : ["night", "work-night"]);
    // The clock of the stub hides what `performance` has kept, but an observer still gets it.
    const kept = (type: string, name: string) =>
      page.evaluate(
        ([type, name]) =>
          new Promise<number>((found) => {
            const look = (list: PerformanceObserverEntryList) => {
              const entry = list.getEntries().find((one) => one.name.includes(name));
              if (entry) found(entry.startTime);
            };
            new PerformanceObserver(look).observe({ type, buffered: true });
          }),
        [type, name] as const,
      );
    const [painted, asked] = [await kept("paint", "first-contentful-paint"), await kept("resource", "/work-")];
    expect(asked).toBeGreaterThan(painted);
  });

test("another theme gets its own second sheet, and nobody at work shows the old one meanwhile", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("brief-board.theme", "system"));
  await open(page, { "wicket-1": "builder-a" }, () => page.emulateMedia({ colorScheme: "light" }));
  const picture = () =>
    page
      .locator('[data-figure="builder-a"] > div > div')
      .evaluate((strip) => /\/((?:work-)?(?:day|night))[^/]*\.png/.exec(getComputedStyle(strip).backgroundImage)?.[1]);
  await expect.poll(picture).toBe("work-day");
  const sheet = await hold(page, "**/work-night*.png");
  await page.emulateMedia({ colorScheme: "dark" });
  await sheet.asked;
  expect(await picture()).toBe("night");
  sheet.send();
  await expect.poll(picture).toBe("work-night");
});
