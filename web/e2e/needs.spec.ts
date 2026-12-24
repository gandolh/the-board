import { expect, test, type Page } from "@playwright/test";
import { BASE, stubBoard } from "./fixtures";

const PATH = "web/src/features/reminders/components/AllDayReminderDefaultsSettingsPanelWithPreview.tsx";
const URL_REASON =
  "https://example.org/thread?id=whichtimeshouldanewalldayeventremindyouatthelongdiscussionofitfromtheautumnwithallthereplies";

const need = (key: string, title: string, reason: string) => ({
  kind: "question",
  key,
  project: "almanac",
  title,
  status: "blocked",
  reason,
  by: "builder-a",
  since: "2026-11-11T05:30:00.000Z",
});

const ALL = [
  need("almanac-5", "A redesign", "#1 Which of the two looks?"),
  need("almanac-6", `Move the defaults out of ${PATH}`, `#1 Is this still right: ${URL_REASON}`),
  need("almanac-6", `Move the defaults out of ${PATH}`, "#2 Which time should it be?"),
];

async function stubNeeds(page: Page) {
  const sent = { needs: ALL };
  await page.clock.install();
  await stubBoard(page);
  await page.route("**/brief-board-api/api/needs", (route) => route.fulfill({ json: { needs: sent.needs } }));
  await page.goto(BASE);
  return sent;
}

const reasons = (page: Page) => page.getByRole("region", { name: "Needs you queue" }).locator("li > span:last-child");

test("after each poll the queue shows exactly the rows the API sent", async ({ page }) => {
  const sent = await stubNeeds(page);
  await expect(reasons(page)).toHaveText(ALL.map((n) => n.reason));
  for (const left of [ALL.slice(1), []]) {
    sent.needs = left;
    await page.clock.runFor(10_000);
    await expect(reasons(page)).toHaveText(left.map((n) => n.reason));
  }
});

for (const width of [390, 1280]) {
  test(`at ${width} px a long path and a long URL end inside their columns`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 800 });
    await stubNeeds(page);
    await expect(reasons(page)).toHaveCount(ALL.length);
    await page.evaluate(() => document.fonts.ready);
    const past = await page
      .getByRole("region", { name: "Needs you queue" })
      .locator("li > span")
      .evaluateAll((spans) =>
        spans.filter((span) => span.scrollWidth > span.clientWidth).map((span) => span.textContent.slice(0, 40)),
      );
    await page.screenshot({ path: info.outputPath(`needs-${width}.png`) });
    expect(past).toEqual([]);
  });
}
