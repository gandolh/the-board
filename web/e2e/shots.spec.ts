import { test, type Page } from "@playwright/test";
import { BASE, stubBoard, type StubOptions } from "./fixtures";

/**
 * `SHOTS_DIR=<dir> npx playwright test shots` writes one screenshot per screen, width and theme,
 * named `<screen>-<theme>-<width>.png`. Without SHOTS_DIR the spec is skipped.
 */
const DIR = process.env.SHOTS_DIR;
test.skip(!DIR, "SHOTS_DIR is not set");

interface Screen {
  name: string;
  path: string;
  stub?: StubOptions;
  /** Clicks a card or a row first. */
  open?: string;
  /** Hovers a card first. */
  hover?: string;
  /** Viewport height, where the screen is a stage of its own. */
  height?: (width: number) => number;
  full?: boolean;
  /** Types a wrong password into Link Ward first, so the refusal shows. */
  linkError?: boolean;
  /** Keeps the Needs you queue folded. */
  folded?: boolean;
}

const SCREENS: Screen[] = [
  { name: "board", path: "", full: true },
  { name: "board-queue-folded", path: "", folded: true },
  { name: "detail", path: "", open: "shelfmark-31: Search results page", height: (w) => (w === 390 ? 1243 : 1180) },
  { name: "board-card-hover", path: "", hover: "almanac-5: A redesign with Hallmark" },
  { name: "older-done", path: "done" },
  { name: "sprints", path: "sprints", full: true },
  { name: "blocked-by", path: "blocked", full: true },
  { name: "account", path: "account" },
  { name: "account-link-error", path: "account", linkError: true },
  { name: "login", path: "login", stub: { signedOut: true } },
  { name: "gate-loading", path: "", stub: { hang: true } },
  { name: "gate-unreachable", path: "", stub: { sessionDown: true } },
  { name: "board-loading", path: "", stub: { hangData: true } },
  { name: "board-empty", path: "", stub: { empty: true } },
  { name: "board-api-down", path: "", stub: { apiDown: true } },
];

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
}

for (const theme of ["light", "dark"] as const) {
  for (const width of [1280, 390] as const) {
    for (const screen of SCREENS) {
      test(`${screen.name} ${theme} ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: screen.height?.(width) ?? (width === 390 ? 844 : 800) });
        await page.addInitScript((t) => localStorage.setItem("brief-board.theme", t), theme);
        if (screen.folded) await page.addInitScript(() => localStorage.setItem("brief-board.needs-open", "false"));
        await stubBoard(page, screen.stub);
        if (screen.linkError) {
          await page.route("**/brief-board-api/auth/ward/link", (route) =>
            route.fulfill({ status: 401, json: { error: "invalid_credentials" } }),
          );
        }
        await page.goto(BASE + screen.path);
        if (screen.linkError) {
          await page.getByLabel("Current password").fill("not-the-password");
          await page.getByRole("button", { name: "Link Ward" }).click();
          await page.getByRole("alert").waitFor();
        }
        if (screen.open) await page.getByRole("button", { name: screen.open }).click();
        if (screen.hover) await page.getByRole("button", { name: screen.hover }).hover();
        await settle(page);
        await page.screenshot({ path: `${DIR}/${screen.name}-${theme}-${width}.png`, fullPage: screen.full ?? false });
      });
    }
  }
}

// The folds: the board at each width the layout changes at, light.
for (const width of [1240, 1100, 1099, 720, 719, 360]) {
  test(`board folds ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await stubBoard(page);
    await page.goto(BASE);
    await settle(page);
    await page.screenshot({ path: `${DIR}/board-fold-light-${width}.png`, fullPage: true });
  });
}
