import { expect, test, type Locator, type Page } from "@playwright/test";
import { BASE, stubBoard, visitTo, type StubOptions } from "./fixtures";

const mapOf = (page: Page) => page.getByTestId("rooms-map");
const roomOf = (page: Page, project: string) => mapOf(page).locator(`[data-room="${project}"]`);
const button = (page: Page, name: string) => mapOf(page).locator("button", { hasText: name });

/** The key of the ticket in the open detail panel. */
async function openedTicket(page: Page) {
  const text = await page.getByRole("dialog").textContent();
  return /^[a-z-]+-\d+(?=Copy)/.exec(text ?? "")?.[0];
}

async function open(page: Page, stub: StubOptions = {}) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await stubBoard(page, stub);
  await page.goto(`${BASE}rooms`);
  await page.getByRole("heading", { name: "Projects" }).waitFor();
  await page.evaluate(() => document.fonts.ready);
}

/** Device pixels to an art pixel, from the size a room's picture has on screen. */
const stepOf = (room: Locator) =>
  room.evaluate((el) => (el.getBoundingClientRect().width / 200) * window.devicePixelRatio);

/** The part of a room that no label covers, under its back wall's corner. */
async function floorOf(room: Locator) {
  const box = await room.boundingBox();
  if (!box) throw new Error("the room isn't on the page");
  return { x: box.x + box.width / 2, y: box.y + box.height * 0.8 };
}

test("a room for every lane, and each label says what that lane's runs say", async ({ page }) => {
  await open(page);
  await expect(mapOf(page).locator("[data-room]")).toHaveText([
    "almanacNo recent runs.",
    "lanternLast: lantern-18, moved to Done, 18h ago",
    "shelfmarkbuilder-a · running 2h · heard 3m ago",
    "wicketbuilder-b · stale run, heard 30h ago · ran ≥ <1m",
  ]);
  await expect(mapOf(page).getByText("Lounge")).toHaveCount(1);
});

test("the list alone, by keyboard, reaches every project and opens every ticket that the map opens", async ({
  page,
}) => {
  await open(page);
  const onMap: string[] = [];
  const panel = page.getByRole("dialog");
  for (const room of await mapOf(page).locator("button[data-room]").all()) {
    await room.dispatchEvent("click");
    onMap.push((await openedTicket(page)) ?? "nothing");
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
  }
  expect(onMap).toEqual(["lantern-18", "shelfmark-33", "wicket-15"]);

  await page.reload();
  await page.getByRole("heading", { name: "Projects" }).waitFor();
  const opened = new Set<string>();
  const projects: string[] = [];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    const at = await page.evaluate(() => {
      const el = document.activeElement;
      return {
        name: el?.getAttribute("aria-label") ?? el?.textContent ?? "",
        body: el === document.body,
        hidden: Boolean(el?.closest("[aria-hidden]")),
      };
    });
    if (at.body) break;
    expect(at.hidden, `${at.name} is in the map`).toBe(false);
    if (at.name.startsWith("Show on map: ")) projects.push(at.name.slice(13));
    if (!/^[a-z]+-\d+: /.test(at.name)) continue;
    await page.keyboard.press("Enter");
    opened.add((await openedTicket(page)) ?? "nothing");
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
  }
  expect(projects).toEqual(["almanac", "lantern", "shelfmark", "wicket", "the lounge"]);
  expect([...opened].sort()).toEqual(onMap);
});

test("a click on a room opens its ticket, a drag moves the map and opens nothing, a room with no run does nothing", async ({
  page,
}) => {
  await open(page);
  const room = roomOf(page, "shelfmark");
  const panel = page.getByRole("dialog");
  const from = await floorOf(room);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 60, from.y - 40, { steps: 5 });
  await page.mouse.up();
  const to = await floorOf(room);
  expect([Math.round(to.x - from.x), Math.round(to.y - from.y)]).toEqual([60, -40]);
  await expect(panel).toHaveCount(0);
  await page.mouse.click(to.x, to.y);
  expect(await openedTicket(page)).toBe("shelfmark-33");
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);

  await page.getByRole("button", { name: "Show on map: almanac" }).click();
  await expect(mapOf(page).locator("button[data-room]")).toHaveCount(3);
  const quiet = await floorOf(roomOf(page, "almanac"));
  await page.mouse.click(quiet.x, quiet.y);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("a click on a corner where two pictures overlap opens the room that is seen there", async ({ page }) => {
  await open(page, { projects: 29 });
  const box = await roomOf(page, "game-engine").boundingBox();
  if (!box) throw new Error("no room");
  // Inside the first room's floor, and inside the empty top right corner of the picture below it to the left.
  await page.mouse.click(box.x + box.width * 0.34, box.y + box.height * 0.76);
  expect(await openedTicket(page)).toBe("game-engine-7");
});

test("the map opens on the room at work, and on the lounge when nobody works", async ({ page }) => {
  await open(page);
  const inMiddle = async (what: Locator) => {
    const [box, map] = [await what.boundingBox(), await mapOf(page).boundingBox()];
    if (!box || !map) throw new Error("not on the page");
    return Math.abs(box.x + box.width / 2 - (map.x + map.width / 2));
  };
  expect(await inMiddle(roomOf(page, "shelfmark"))).toBeLessThanOrEqual(1);
  await page.route("**/brief-board-api/api/board", async (route) => {
    const lanes = ["almanac", "lantern"].map((project) => ({ project, tickets: [] }));
    await route.fulfill({ json: { sprint: { number: 3, startedOn: "2026-11-02" }, lanes } });
  });
  await page.reload();
  await expect(mapOf(page).getByText("Lounge")).toBeInViewport({ ratio: 1 });
  expect(await inMiddle(mapOf(page).getByTestId("lounge"))).toBeLessThanOrEqual(1);
});

test.describe("on a screen with 2.625 device pixels to a CSS pixel", () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.625 });

  test("every zoom ends where an art pixel is a whole number of device pixels", async ({ page }) => {
    await open(page);
    const room = roomOf(page, "shelfmark");
    const step = async () => Number((await stepOf(room)).toFixed(3));
    expect(await step()).toBe(4);
    await button(page, "+").click();
    await expect.poll(step).toBe(5);
    const at = await floorOf(room);
    await page.mouse.move(at.x, at.y);
    await page.mouse.wheel(0, 100);
    await expect.poll(step).toBe(4);
    await page.mouse.wheel(0, -230);
    await expect.poll(step).toBe(7);
    await button(page, "Center").click();
    await expect.poll(step).toBe(4);
  });

  test("two fingers zoom it, and it settles on a whole step", async ({ page }) => {
    await open(page);
    const room = roomOf(page, "shelfmark");
    const { x, y } = await floorOf(room);
    const cdp = await page.context().newCDPSession(page);
    const fingers = (apart: number) => [
      { x: x - apart, y, id: 1 },
      { x: x + apart, y, id: 2 },
    ];
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: fingers(50) });
    for (const apart of [60, 70, 80]) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: fingers(apart) });
    }
    expect(await stepOf(room)).toBeCloseTo(6.4, 1);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect.poll(async () => Number((await stepOf(room)).toFixed(3))).toBe(6);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("labels keep their size, and say the name alone at the furthest zoom", async ({ page }) => {
    await open(page);
    const label = roomOf(page, "shelfmark").getByText("shelfmark", { exact: true });
    const height = async () => Math.round((await label.boundingBox())?.height ?? 0);
    expect(await height()).toBe(18);
    await expect(roomOf(page, "shelfmark")).toContainText("builder-a");
    for (const step of [3, 2]) {
      await button(page, "−").click();
      await expect.poll(async () => Number((await stepOf(roomOf(page, "shelfmark"))).toFixed(3))).toBe(step);
    }
    expect(await height()).toBe(18);
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
    await expect(mapOf(page).locator("[data-room]")).toHaveText(["almanac", "lantern", "shelfmark", "wicket"]);
  });
});

test("a zoom that a click stops halfway still ends on a whole step", async ({ page }) => {
  await stubBoard(page);
  await page.clock.install({ time: new Date("2026-11-11T10:30:06.000Z") });
  await page.goto(`${BASE}rooms`);
  const room = roomOf(page, "shelfmark");
  await room.waitFor();
  // An installed clock still runs with the real one, so on a slow machine the zoom could end before the click.
  await page.clock.pauseAt(new Date("2026-11-11T10:31:00.000Z"));
  await button(page, "+").click();
  await page.clock.runFor(60);
  const halfway = await stepOf(room);
  expect(halfway).toBeGreaterThan(3.05);
  expect(halfway).toBeLessThan(3.95);
  const box = await mapOf(page).boundingBox();
  await page.mouse.click((box?.x ?? 0) + 20, (box?.y ?? 0) + 20);
  await page.clock.runFor(1000);
  const after = await stepOf(room);
  expect(after).toBeCloseTo(Math.round(after), 5);
});

test("Show on map brings a room into the box, and the map into view on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, { projects: 29 });
  await page.getByRole("button", { name: "Show on map: project-28" }).click();
  const [room, map] = [await roomOf(page, "project-28").boundingBox(), await mapOf(page).boundingBox()];
  if (!room || !map) throw new Error("not on the page");
  expect(map.y).toBeGreaterThanOrEqual(-1);
  expect(map.y + map.height).toBeLessThanOrEqual(844);
  expect(room.x).toBeGreaterThanOrEqual(map.x);
  expect(room.x + room.width).toBeLessThanOrEqual(map.x + map.width);
  expect(room.y).toBeGreaterThanOrEqual(map.y);
  expect(room.y + room.height).toBeLessThanOrEqual(map.y + map.height);
});

test("when the projects change under an open map, it opens again instead of showing empty ground", async ({ page }) => {
  await open(page, { projects: 29 });
  await page.getByRole("button", { name: "Show on map: project-28" }).click();
  await expect(roomOf(page, "project-28")).toBeInViewport();
  await page.route("**/brief-board-api/api/board", async (route) => {
    const lanes = ["almanac", "lantern"].map((project) => ({ project, tickets: [] }));
    await route.fulfill({ json: { sprint: { number: 4, startedOn: "2026-11-12" }, lanes } });
  });
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(mapOf(page).locator("[data-room]")).toHaveCount(2);
  await expect(mapOf(page).getByText("Lounge")).toBeInViewport({ ratio: 1 });
});

test("the page never scrolls sideways, and the map leaves some page below it", async ({ page }) => {
  await open(page, { projects: 29 });
  for (const [width, height] of [
    [1280, 800],
    [1100, 900],
    [1099, 900],
    [720, 900],
    [390, 844],
    [360, 640],
  ] as const) {
    await page.setViewportSize({ width, height });
    const { wide, map } = await page.evaluate(() => ({
      wide: document.documentElement.scrollWidth - window.innerWidth,
      map: document.querySelector("[data-testid=rooms-map]")?.getBoundingClientRect().height,
    }));
    expect(wide, `${width} px`).toBeLessThanOrEqual(0);
    expect(map, `${width}x${height}`).toBeCloseTo(Math.min(640, height * 0.7), 0);
  }
});

for (const [theme, device, sheet] of [
  ["light", "dark", "day"],
  ["dark", "light", "night"],
  ["system", "light", "day"],
  ["system", "dark", "night"],
] as const)
  test(`the ${theme} theme on a ${device} device draws the rooms by ${sheet}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: device });
    await page.addInitScript((t) => localStorage.setItem("brief-board.theme", t), theme);
    await stubBoard(page);
    await page.goto(`${BASE}rooms`);
    const picture = roomOf(page, "wicket").locator("div").first();
    await expect(picture).toHaveCSS("background-image", new RegExp(`/${sheet}[^/]*\\.png`));
  });

test("when the API goes down the rooms stay, behind the board's banner", async ({ page }) => {
  await open(page);
  const before = await mapOf(page).locator("[data-room]").allTextContents();
  await page.route("**/brief-board-api/api/board", (route) => route.abort());
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(page.getByRole("status")).toContainText("The board's API isn't answering.");
  expect(await mapOf(page).locator("[data-room]").allTextContents()).toEqual(before);
});

test("a project's name is text on the map", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await stubBoard(page);
  await page.route("**/brief-board-api/api/board", (route) =>
    route.fulfill({
      json: {
        sprint: { number: 3, startedOn: "2026-11-02" },
        lanes: [{ project: "<img src=x>\"' & co", tickets: [] }],
      },
    }),
  );
  await page.goto(`${BASE}rooms`);
  await expect(mapOf(page).locator("[data-room]")).toHaveText("<img src=x>\"' & coNo recent runs.");
  await expect(mapOf(page).locator("img")).toHaveCount(0);
});

test("an empty board says so", async ({ page }) => {
  await stubBoard(page, { empty: true });
  await page.goto(`${BASE}rooms`);
  await expect(page.getByText("No tickets yet.")).toBeVisible();
  await expect(mapOf(page)).toHaveCount(0);
});

test("the lounge's label gives the last run of the two who sign theirs, and the list says the same", async ({
  page,
}) => {
  await open(page);
  const lounge = mapOf(page).getByTestId("lounge");
  await expect(lounge).toHaveText("Loungecontroller · No recent runs.12 agents never reported.");
  const list = page.getByRole("region", { name: "Lounge" }).getByRole("listitem");
  await expect(list).toHaveCount(14);
  await expect(list.nth(0)).toHaveText("brief-builder2 open runs, in shelfmark and wicket.");
  await expect(list.nth(2)).toHaveText("brief-auditorNever reported.");
});

test("an agent that visited says where it was last, and one that nobody ended is in the lounge and says so", async ({
  page,
}) => {
  const left = visitTo("almanac-4", "brief-auditor", 1, 50 * 60, 49 * 60);
  const forgotten = visitTo("wicket-13", "design-critic", 2, 200);
  await stubBoard(page);
  await page.route("**/brief-board-api/api/visits", (route) =>
    route.fulfill({ json: { open: [forgotten], latest: [left, forgotten] } }),
  );
  await page.goto(`${BASE}rooms`);
  await expect(mapOf(page).locator('[data-figure="design-critic"]')).toHaveAttribute("data-doing", "desk");
  await expect(mapOf(page).getByTestId("lounge")).toHaveText(
    "Loungedesign-critic · Left wicket-13 without a word, 3h agobrief-auditor · Last: almanac-4, 2d ago+1 · 10 agents never reported.",
  );
  await expect(roomOf(page, "wicket")).not.toContainText("design-critic");
  const lounge = page.getByRole("region", { name: "Lounge" });
  await expect(lounge.getByText("Left wicket-13 without a word, 3h ago")).toHaveCount(1);
  await lounge.getByRole("button", { name: "almanac-4" }).click();
  expect(await openedTicket(page)).toBe("almanac-4");
});

test("a ticket's panel lists its visits after its runs, and has no such part without any", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "lantern-18" }).first().click();
  const panel = page.getByRole("dialog");
  const visits = panel.locator("section", { has: page.getByRole("heading", { name: "Visits" }) });
  await expect(visits.getByRole("listitem")).toHaveText([
    /^design-critic: left without a word, came .+, reported by controller$/,
    /^brief-auditor: stayed 12m, .+ to .+, reported by controller$/,
  ]);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "shelfmark-33" }).first().click();
  await expect(panel.getByRole("heading", { name: "History" })).toBeVisible();
  await expect(visits).toHaveCount(0);
});

test("the tab after Blocked by opens the page, and on a phone the icon in the header does", async ({ page }) => {
  await stubBoard(page);
  await page.goto(BASE);
  const tabs = page.getByRole("banner").getByRole("navigation", { name: "Pages" }).getByRole("link");
  await expect(tabs).toHaveText(["Board", "Older Done", "Sprints", "Blocked by", "Rooms"]);
  await tabs.last().click();
  await expect(page.getByRole("heading", { name: "Rooms", exact: true })).toBeVisible();
  expect(new URL(page.url()).pathname).toBe(`${BASE}rooms`);
  await expect(tabs.last()).toHaveAttribute("aria-current", "page");

  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(BASE);
  await expect(tabs.first()).toBeHidden();
  const icon = page.getByRole("banner").getByRole("link", { name: "Rooms" });
  const box = await icon.boundingBox();
  expect([box?.width, box?.height]).toEqual([44, 44]);
  await icon.click();
  await expect(page.getByRole("heading", { name: "Rooms", exact: true })).toBeVisible();
  await expect(icon).toHaveAttribute("aria-current", "page");
});
