import { expect, test, type Page, type Route } from "@playwright/test";
import { BASE, statusBoard, stubBoard } from "./fixtures";

/** With a scrollbar that takes room, as a desktop browser has: a page that scrolls and one that doesn't both count. */
test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

const PAGES = ["", "done", "sprints", "blocked", "rooms", "account"];
const FILTERED = ["", "done", "blocked"];
const TABS = ["Board", "Older Done", "Sprints", "Blocked by", "Rooms"];
const WIDE = ["name", ...TABS, "sprint", "count", "clock", "account"];
const PHONE = ["name", "rooms icon", "sprint", "count", "clock"];

type Edges = Record<string, number>;

/** The left edge of every item the header shows, by name, and the header's height. */
const headerOf = (page: Page) =>
  page.evaluate(() => {
    const header = document.querySelector("header");
    const all = (selector: string) => [...(header?.querySelectorAll(selector) ?? [])];
    const says = (selector: string, text: RegExp) => all(selector).find((el) => text.test(el.textContent));
    const items: [string, Element | undefined][] = [
      ["name", all("h1")[0]],
      ...all("nav a").map((el): [string, Element] => [el.textContent, el]),
      ["rooms icon", all("a[aria-label=Rooms]")[0]],
      ["tag", all("label")[0]],
      ["sprint", says("span", /^Sprint \d/)],
      ["count", says("span", /^\d+ blocked$/)],
      ["clock", says("span", /^(Updated|Loading)/)],
      ["account", all("a[href$=account]")[0]],
    ];
    const edges: Record<string, number> = {};
    for (const [name, el] of items) {
      const box = el?.getBoundingClientRect();
      if (box && box.width > 0) edges[name] = box.left;
    }
    return { edges, height: header?.getBoundingClientRect().height ?? 0 };
  });

/** The page, with everything the header can show on it. */
async function open(page: Page, path: string) {
  await page.goto(BASE + path);
  const header = page.getByRole("banner");
  await header.getByText(/^Updated/).waitFor();
  await header.getByText(/^\d+ blocked$/).waitFor();
  await page.evaluate(() => document.fonts.ready);
}

function expectSameEdges(edges: Edges, first: Edges, where: string) {
  for (const [item, left] of Object.entries(edges))
    if (item in first) expect(Math.abs(left - first[item]!), `${where}: "${item}" moved`).toBeLessThanOrEqual(0.5);
}

/** The page's scrollbar takes 15 px of the window, as on a desktop, or none, as on a phone. */
const setScrollbar = (page: Page, takes: number) =>
  page.addStyleTag({ content: `html { scrollbar-width: ${takes ? "auto" : "none"} }` });

for (const [width, scrollbar] of [
  [1440, 0],
  [1340, 0],
  [1000, 0],
  [390, 0],
  [1440, 15],
  [1355, 15],
] as const) {
  const name = `at ${width} px with a scrollbar of ${scrollbar} px`;
  test(`every item of the header stands at the same place on all six pages ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await stubBoard(page);
    const seen: { path: string; edges: Edges; height: number }[] = [];
    for (const path of PAGES) {
      await page.goto(BASE + path);
      await page
        .getByRole("banner")
        .getByText(/^Updated/)
        .waitFor({ timeout: 5000 })
        .catch(() => undefined);
      await setScrollbar(page, scrollbar);
      await page.evaluate(() => document.fonts.ready);
      seen.push({ path, ...(await headerOf(page)) });
    }
    const table = seen.map((row) => ({ page: row.path || "board", height: row.height, ...row.edges }));
    test.info().annotations.push({ type: "edges", description: JSON.stringify(table) });
    const always = width >= 720 ? WIDE : PHONE;
    const board = seen[0]!;
    for (const { path, edges, height } of seen) {
      const where = path || "board";
      const items = FILTERED.includes(path) ? [...always, "tag"] : always;
      expect.soft(Object.keys(edges).sort(), `${where}: what the header shows`).toEqual([...items].sort());
      expect.soft(height, `${where}: the header's height`).toBe(board.height);
      for (const [item, left] of Object.entries(edges))
        expect
          .soft(Math.abs(left - (board.edges[item] ?? left)), `${where}: "${item}" is off by`)
          .toBeLessThanOrEqual(0.5);
    }
  });
}

test("a long page's scrollbar moves nothing in the header", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await stubBoard(page);
  await open(page, "");
  const scrolls = () => page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight);
  expect(await scrolls(), "the board is longer than the window").toBe(true);
  const { edges } = await headerOf(page);
  await open(page, "account");
  expect(await scrolls(), "the account page is not").toBe(false);
  expectSameEdges((await headerOf(page)).edges, edges, "account");
});

interface Frame extends Edges {
  height: number;
}

/** Writes down the header of every frame the browser draws, from the first one that has a header. */
async function film(page: Page) {
  await page.addInitScript(() => {
    const frames: Record<string, number>[] = [];
    Object.assign(window, { frames });
    const look = () => {
      const header = document.querySelector("header");
      const left = (el: Element | undefined) => el?.getBoundingClientRect().left ?? -1;
      const says = (text: RegExp) =>
        [...(header?.querySelectorAll("span") ?? [])].find((el) => text.test(el.textContent));
      if (header || frames.length > 0)
        frames.push({
          tab: left(header?.querySelector("nav a") ?? undefined),
          sprint: left(says(/^Sprint \d/)),
          count: left(says(/^\d+ blocked$/)),
          clock: left(says(/^Updated/)),
          height: header?.getBoundingClientRect().height ?? -1,
          filterOff: header?.querySelector("select:disabled") ? 1 : 0,
        });
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  return () => page.evaluate(() => (window as unknown as { frames: Frame[] }).frames);
}

/** Holds back every answer of these paths until it is let go. */
async function holdBack(page: Page, paths: string | RegExp) {
  const held: Route[] = [];
  let open = false;
  await page.route(paths, async (route) => {
    if (open) return route.fallback();
    held.push(route);
  });
  return {
    count: () => held.length,
    async letGo() {
      open = true;
      await Promise.all(held.splice(0).map((route) => route.fallback()));
    },
    close() {
      open = false;
    },
  };
}

const heading = (page: Page, name: string) => page.getByRole("heading", { name, exact: true });

test("a walk through the tabs never moves the first tab, and the sprint, the count and the clock stay", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await stubBoard(page);
  const header = await holdBack(page, "**/api/header");
  const frames = await film(page);
  await page.goto(BASE);
  await page
    .getByRole("banner")
    .getByText(/^Updated/)
    .waitFor();
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(header.count).toBeGreaterThan(0);
  await expect(page.getByRole("banner")).not.toContainText("Sprint 3");
  const start = (await frames()).length;
  await header.letGo();
  await page.getByRole("banner").getByText("1 blocked").waitFor();
  await page.getByRole("banner").getByText("Sprint 3").waitFor();
  const complete = (await frames()).length;

  header.close();
  const pages = await holdBack(page, /\/api\/(board|done|sprints)$/);
  const tabs = page.getByRole("banner").getByRole("navigation", { name: "Pages" });
  for (const name of ["Older Done", "Sprints", "Blocked by", "Rooms", "Board"]) {
    pages.close();
    await tabs.getByRole("link", { name, exact: true }).click();
    await expect.poll(pages.count, `${name} asks for its data`).toBeGreaterThan(0);
    await pages.letGo();
    if (name === "Board") await page.getByRole("region", { name: "Needs you queue" }).waitFor();
    else await heading(page, name).waitFor();
  }
  await page.getByRole("banner").getByRole("link", { name: "demo" }).click();
  await heading(page, "Account").waitFor();

  const all = await frames();
  expect([...new Set(all.slice(start).map((frame) => frame.tab))], "where the first tab stood").toHaveLength(1);
  const later = all.slice(complete);
  expect(later.length).toBeGreaterThan(10);
  expect(later.filter((frame) => frame.filterOff).length, "frames with the tag filter off").toBe(0);
  for (const item of ["sprint", "count", "clock", "height"]) {
    const places = [...new Set(later.map((frame) => frame[item]))];
    expect(places, `where the ${item} stood once it was there`).toHaveLength(1);
    expect(places[0], `the ${item} is there`).toBeGreaterThan(0);
  }
});

test("with sprint 12, 12 blocked and a name of eight letters nothing breaks or is cut from 1240 to 1440 px", async ({
  page,
}) => {
  await stubBoard(page);
  await page.route("**/api/header", (route) =>
    route.fulfill({ json: { sprint: { number: 12, startedOn: "2026-12-14" }, blocked: 12 } }),
  );
  await page.route("**/auth/session", (route) =>
    route.fulfill({
      json: {
        user: { id: "u1", username: "margaret", role: "owner", hasPassword: true },
        session: { origin: "local", expiresAt: 4_000_000_000_000 },
        ward: { enabled: false, linked: false },
      },
    }),
  );
  await open(page, "");
  const widths = [1240, 1290, 1339, 1340, 1354, 1355, 1399, 1440, 1454, 1455];
  for (const [width, scrollbar] of [...widths.map((w) => [w, 15] as const), ...widths.map((w) => [w, 0] as const)]) {
    await page.setViewportSize({ width, height: 800 });
    await setScrollbar(page, scrollbar);
    const where = `${width} px with a scrollbar of ${scrollbar} px`;
    const fit = await page.getByRole("banner").evaluate((header) => {
      const row = header.firstElementChild as HTMLElement;
      const shown = [...row.querySelectorAll("h1, nav a, label, select, span, a[href$=account]")]
        .filter((el) => el.getBoundingClientRect().width > 0)
        .map((el) => {
          const text = document.createRange();
          text.selectNodeContents(el);
          const lines = new Set(
            [...text.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top / 8)),
          );
          const box = el.getBoundingClientRect();
          return { text: el.textContent, lines: el.matches("select, label") ? 1 : lines.size, box };
        });
      const top = (el: Element) => el.getBoundingClientRect().top;
      const cells = [...row.children].filter((el) => el.getBoundingClientRect().width > 0);
      const overlaps = cells.flatMap((a) =>
        cells
          .filter((b) => {
            const [one, two] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
            const sameRow = one.top < two.bottom && two.top < one.bottom;
            return a !== b && sameRow && one.left <= two.left && one.right > two.left + 0.5;
          })
          .map((b) => `${a.textContent.slice(0, 20)} over ${b.textContent.slice(0, 20)}`),
      );
      return {
        width: header.getBoundingClientRect().width,
        broken: shown.filter((item) => item.lines > 1).map((item) => item.text),
        overlaps,
        over: Math.max(...shown.map((item) => item.box.right)) - (row.getBoundingClientRect().right - 24),
        rows: top(header.querySelector("nav a")!) > top(header.querySelector("h1")!) + 40 ? 2 : 1,
      };
    });
    expect(fit.width, where).toBe(width - scrollbar);
    expect.soft(fit.broken, `${where}: broken in two`).toEqual([]);
    expect.soft(fit.overlaps, `${where}: drawn over each other`).toEqual([]);
    expect.soft(fit.over, `${where}: past the right padding by`).toBeLessThanOrEqual(0.5);
    expect.soft(fit.rows, `${where}: rows`).toBe(width - scrollbar < 1340 ? 2 : 1);
  }
});

test("Account has the header and no link back, and its heading stands where the heading of Sprints does", async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await stubBoard(page);
    const top = async (path: string, name: string) => {
      await open(page, path);
      return (await heading(page, name).boundingBox())?.y;
    };
    const sprints = await top("sprints", "Sprints");
    expect(await top("account", "Account"), `${width} px`).toBe(sprints);
    await expect(page.getByText("Back to the board")).toHaveCount(0);
  }
});

test("the chosen tag carries between the pages that filter, and a long name keeps the box's width", async ({
  page,
}) => {
  await stubBoard(page);
  const long = "a-tag-with-a-name-longer-than-the-box";
  const board = statusBoard("almanac", [["almanac-1", "todo"]]);
  board.lanes[0]!.tickets[0]!.tags = [long, "server"];
  await page.route("**/api/board", (route) => route.fulfill({ json: board }));
  await open(page, "");
  const select = page.getByRole("banner").getByRole("combobox", { name: "Tag" });
  const tab = (name: string) => page.getByRole("banner").getByRole("link", { name, exact: true });
  const width = async () => (await select.boundingBox())?.width;
  expect(await width()).toBe(120);
  await select.selectOption(long);
  expect(await width()).toBe(120);
  await expect(select.getByRole("option", { name: long })).toHaveCount(1);
  await tab("Older Done").click();
  await expect(select).toHaveValue(long);
  await expect(page.getByText(`No ticket older than 14 days carries the tag "${long}".`)).toBeVisible();
  await tab("Sprints").click();
  await expect(select).toHaveCount(0);
  await tab("Blocked by").click();
  await expect(select).toHaveValue(long);
  await tab("Board").click();
  await expect(select).toHaveValue(long);
  await page.setViewportSize({ width: 390, height: 800 });
  expect(await width()).toBe(128);
});

test("the clock and the banner follow the open page's own data, and the header's own on Account", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await stubBoard(page);
  await open(page, "");
  const header = page.getByRole("banner");
  const banner = page.getByText("The board's API isn't answering.");
  /** Asks again now, with these paths down, at this time. */
  const ask = async (time: string, down: RegExp | null) => {
    await page.unrouteAll({ behavior: "ignoreErrors" });
    await stubBoard(page);
    await page.clock.setFixedTime(new Date(`2026-11-11T${time}.000Z`));
    if (down) await page.route(down, (route) => route.abort());
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  };
  await expect(header).toContainText("Updated 10:30:06 AM");

  await ask("10:31:00", /\/api\/header$/);
  await expect(header).toContainText("Updated 10:31:00 AM");
  await expect(banner).toHaveCount(0);

  await ask("10:32:00", /\/api\/board$/);
  await expect(banner).toContainText("Showing what it said at 10:31:00 AM.");
  await expect(header).toContainText("Updated 10:31:00 AM");

  await ask("10:33:00", null);
  await expect(header).toContainText("Updated 10:33:00 AM");
  await expect(banner).toHaveCount(0);
  await header.getByRole("link", { name: "demo" }).click();
  await heading(page, "Account").waitFor();
  await ask("10:34:00", /\/api\/(board|done|sprints)$/);
  await expect(header).toContainText("Updated 10:34:00 AM");
  await expect(banner).toHaveCount(0);
  await ask("10:35:00", /\/api\/header$/);
  await expect(banner).toContainText("Showing what it said at 10:34:00 AM.");
  await expect(header).toContainText("Updated 10:34:00 AM");
  await expect(header).toContainText("Sprint 3");
});

test("Blocked by counts the board's blocked tickets in the header, and lists the others below", async ({ page }) => {
  await stubBoard(page);
  await open(page, "blocked");
  await expect(page.getByRole("banner")).toContainText("1 blocked");
  await expect(page.getByText("3 blocked, waiting on 2 conditions.")).toBeVisible();
});
