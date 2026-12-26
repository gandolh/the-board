import { expect, test, type Page } from "@playwright/test";
import { BASE, statusBoard, stubBoard, type StubOptions } from "./fixtures";

interface Screen {
  name: string;
  path: string;
  stub?: StubOptions;
  open?: string;
  folded?: boolean;
  /** A heading to wait for, on a page that loads as a chunk of its own. */
  heading?: string;
}

const SCREENS: Screen[] = [
  { name: "board", path: "" },
  { name: "board with the panel open", path: "", open: "shelfmark-31: Search results page" },
  { name: "board with the queue folded", path: "", folded: true },
  { name: "older done", path: "done" },
  { name: "sprints", path: "sprints" },
  { name: "blocked by", path: "blocked" },
  { name: "rooms", path: "rooms", heading: "Projects" },
  { name: "rooms with the panel open", path: "rooms", open: "shelfmark-33: Change username in the account page" },
  { name: "account", path: "account" },
  { name: "sign-in", path: "login", stub: { signedOut: true } },
  { name: "empty board", path: "", stub: { empty: true } },
  { name: "api down", path: "", stub: { apiDown: true } },
  { name: "gate unreachable", path: "", stub: { sessionDown: true } },
];

type Mode = "light" | "dark" | "system";

async function visit(page: Page, screen: Screen, mode: Mode) {
  await page.addInitScript((m) => localStorage.setItem("brief-board.theme", m), mode);
  if (screen.folded) await page.addInitScript(() => localStorage.setItem("brief-board.needs-open", "false"));
  await stubBoard(page, screen.stub);
  await page.goto(BASE + screen.path);
  if (screen.heading) await page.getByRole("heading", { name: screen.heading }).waitFor();
  if (screen.open) await page.getByRole("button", { name: screen.open }).first().click();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
}

for (const mode of ["light", "dark", "system"] as const) {
  test.describe(`theme ${mode}`, () => {
    test.use({ colorScheme: mode === "system" ? "dark" : mode });

    for (const screen of SCREENS) {
      test(`${screen.name}: a visible focus ring on every Tab stop`, async ({ page }) => {
        await visit(page, screen, mode);
        let stops = 0;
        for (let i = 0; i < 60; i++) {
          await page.keyboard.press("Tab");
          const ring = await page.evaluate(() => {
            const el = document.activeElement;
            if (!el || el === document.body) return null;
            const css = getComputedStyle(el);
            return {
              label: `${el.tagName.toLowerCase()} ${(el.textContent ?? "").trim().slice(0, 30)}`,
              width: parseFloat(css.outlineWidth),
              style: css.outlineStyle,
              visible: el.getBoundingClientRect().width > 0,
            };
          });
          if (!ring) break;
          stops++;
          expect(ring.style, `outline style on ${ring.label}`).not.toBe("none");
          expect(ring.width, `outline width on ${ring.label}`).toBeGreaterThanOrEqual(2);
          expect(ring.visible, `${ring.label} is on screen`).toBe(true);
        }
        expect(stops).toBeGreaterThan(0);
      });

      test(`${screen.name}: no running animation or transition under reduced motion`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await visit(page, screen, mode);
        const moving = await page.evaluate(() => {
          const running = document.getAnimations().length;
          const timed = [...document.querySelectorAll("*")].filter((el) => {
            const css = getComputedStyle(el);
            const seconds = (list: string) => list.split(",").some((t) => parseFloat(t) > 0);
            return (
              (css.transitionProperty !== "none" && seconds(css.transitionDuration)) ||
              (css.animationName !== "none" && seconds(css.animationDuration))
            );
          }).length;
          return { running, timed };
        });
        expect(moving).toEqual({ running: 0, timed: 0 });
      });

      for (const width of [390, 360]) {
        test(`${screen.name}: no sideways scroll at ${width} px`, async ({ page }) => {
          await page.setViewportSize({ width, height: 844 });
          await visit(page, screen, mode);
          const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          expect(wide).toBeLessThanOrEqual(0);
        });
      }
    }
  });
}

test("the board is light on a first visit, and the switch moves it to dark and system and keeps it", async ({
  page,
}) => {
  await stubBoard(page);
  await page.goto(`${BASE}account`);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const theme = page.getByRole("radiogroup", { name: "Theme" });
  await theme.getByRole("radio", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await theme.getByRole("radio", { name: "System" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "system");
  await theme.getByRole("radio", { name: "Light" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("nothing scrolls sideways at the folds: 1240, 1100, 1099, 720, 719 and 360", async ({ page }) => {
  for (const width of [1240, 1100, 1099, 720, 719, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await stubBoard(page);
    await page.goto(BASE);
    await page.getByRole("button", { name: "shelfmark-31: Search results page" }).first().waitFor();
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(wide, `${width} px`).toBeLessThanOrEqual(0);
  }
});

test("the five-item bottom bar fits at 360 px: no label clipped or wrapped, every item on the bar", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await stubBoard(page);
  await page.goto(BASE);
  const bar = page.getByRole("navigation", { name: "Pages" }).last();
  await expect(bar.getByRole("link")).toHaveCount(5);
  const fit = await bar.evaluate((nav) =>
    [...nav.querySelectorAll("a")].map((a) => {
      const label = a.querySelector("span") as HTMLElement;
      const box = a.getBoundingClientRect();
      return {
        text: label.textContent,
        clipped: label.scrollWidth > label.clientWidth,
        lines: Math.round(label.getBoundingClientRect().height / parseFloat(getComputedStyle(label).lineHeight)),
        inside: box.left >= 0 && box.right <= window.innerWidth,
      };
    }),
  );
  for (const item of fit) expect(item, item.text ?? "").toMatchObject({ clipped: false, lines: 1, inside: true });
});

test("the header's five tabs keep to one line at 1400, 1280 and 720 px", async ({ page }) => {
  await stubBoard(page);
  for (const width of [1400, 1280, 720]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(BASE);
    await page.getByRole("banner").getByText("Updated").waitFor();
    await page.evaluate(() => document.fonts.ready);
    const tabs = page.getByRole("navigation", { name: "Pages" }).first().getByRole("link");
    await expect(tabs).toHaveText(["Board", "Older Done", "Sprints", "Blocked by", "Rooms"]);
    const lines = await tabs.evaluateAll((links) =>
      links.map((link) => {
        const range = document.createRange();
        range.selectNodeContents(link);
        return new Set([...range.getClientRects()].map((line) => line.top)).size;
      }),
    );
    expect(lines, `${width} px: lines of each tab`).toEqual([1, 1, 1, 1, 1]);
  }
});

test("the header's one row keeps inside its padding at 1240 px, with 88 blocked tickets and before its fonts are there", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1240, height: 800 });
  await stubBoard(page);
  await page.route("**/*.woff2", (route) => route.abort());
  const blocked = Array.from({ length: 88 }, (_, n) => [`almanac-${n + 1}`, "blocked"] as const);
  await page.route("**/api/board", (route) => route.fulfill({ json: statusBoard("almanac", blocked) }));
  await page.goto(BASE);
  await page.getByText("88 blocked").waitFor();
  const account = await page.getByRole("banner").getByRole("link", { name: "demo" }).boundingBox();
  expect((account?.x ?? 0) + (account?.width ?? 0)).toBeLessThanOrEqual(1240 - 24);
});

test("nothing in the phone's header is clipped or covered at 360 px, with 88 blocked tickets", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await stubBoard(page);
  const blocked = Array.from({ length: 88 }, (_, n) => [`almanac-${n + 1}`, "blocked"] as const);
  await page.route("**/api/board", (route) => route.fulfill({ json: statusBoard("almanac", blocked) }));
  for (const path of ["", "done", "sprints", "blocked", "rooms"]) {
    await page.goto(BASE + path);
    await page.getByRole("banner").getByText("Updated").waitFor();
    if (path === "") await page.getByText("88 blocked").waitFor();
    const boxes = await page.getByRole("banner").evaluate((header) => {
      const text = (el: Element | null) => {
        const range = document.createRange();
        if (el) range.selectNodeContents(el);
        return range.getBoundingClientRect();
      };
      const icon = header.querySelector("a[aria-label=Rooms]")?.getBoundingClientRect();
      const chip = [...header.querySelectorAll("span")].find((el) => / blocked$/.test(el.textContent));
      const name = text(header.querySelector("h1"));
      return { name: name.right, icon: [icon?.left ?? 0, icon?.right ?? 0], chip: chip?.getBoundingClientRect().left };
    });
    const [left = 0, right = 0] = boxes.icon;
    expect(left, `${path}: the icon is right of the name`).toBeGreaterThanOrEqual(boxes.name);
    expect(right, `${path}: and on the screen, left of the chip`).toBeLessThanOrEqual(boxes.chip ?? 360);
  }
});

test("the chevron folds the Needs you rows, keeps the totals, and a reload keeps the choice", async ({ page }) => {
  await stubBoard(page);
  await page.goto(BASE);
  const queue = page.getByRole("region", { name: "Needs you queue" });
  const toggle = queue.getByRole("button", { name: "Hide the queue" });
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const rows = queue.getByRole("listitem");
  const before = await rows.count();
  expect(before).toBeGreaterThan(0);
  expect((await toggle.boundingBox())?.height).toBeGreaterThanOrEqual(36);
  await toggle.click();
  await expect(queue.getByRole("button", { name: "Show the queue" })).toHaveAttribute("aria-expanded", "false");
  await expect(rows).toHaveCount(0);
  const radios = queue.getByRole("radiogroup", { name: "Needs you" }).getByRole("radio");
  await radios.first().click();
  await expect(queue.getByRole("button", { name: "Show all" })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("brief-board.needs-open"))).toBe("false");
  await page.reload();
  await expect(queue.getByRole("button", { name: "Show the queue" })).toBeVisible();
  await expect(rows).toHaveCount(0);
  await queue.getByRole("button", { name: "Show the queue" }).click();
  await expect(rows).toHaveCount(before);
});

test("a first visit starts with the Needs you queue open", async ({ page }) => {
  await stubBoard(page);
  await page.goto(BASE);
  await expect(page.getByRole("button", { name: "Hide the queue" })).toHaveAttribute("aria-expanded", "true");
});

test("folded, the phone's queue has no Show all N button", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await stubBoard(page);
  const needs = Array.from({ length: 6 }, (_, n) => ({
    kind: "ready_for_deploy",
    key: `almanac-${n + 1}`,
    project: "almanac",
    title: `Ticket ${n + 1}`,
    status: "ready_for_deploy",
    reason: "Waits to deploy.",
    by: "builder-a",
    since: "2026-11-11T09:00:00.000Z",
  }));
  await page.route("**/api/needs*", (route) => route.fulfill({ json: { needs } }));
  await page.goto(BASE);
  const queue = page.getByRole("region", { name: "Needs you queue" });
  const showAll = queue.getByRole("button", { name: /^Show all \d+$/ });
  await queue.getByRole("button", { name: "Hide the queue" }).waitFor();
  const hadMore = await showAll.count();
  await queue.getByRole("button", { name: "Hide the queue" }).click();
  await expect(showAll).toHaveCount(0);
  expect(hadMore, "the fixture queues more than four rows").toBe(1);
});
