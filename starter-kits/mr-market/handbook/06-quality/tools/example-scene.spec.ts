import { readFileSync } from "node:fs";
import { drawStats, expect, test, worldReady } from "../support/fixtures";

/**
 * Example pre-merge scene and journey tests for Mr Market (starter kit, handbook/06-quality). Copy the patterns, not
 * the places: the place list comes from the first specs. Test names start with the acceptance-criterion ID, so
 * scripts/check_ac_coverage.py can find them. S001 is the seed spec "Pip's Lemonade practice yard" (made-up example).
 */

/** Budgets, the one source for CI and reviewers: frontend/perf/budgets.json (shape fixed by 3d-world.md rule 47). */
type Budgets = { version: 1; refReport: "headless"; places: Record<string, { draws: { desktop: number; phone: number } }> };
const BUDGETS: Budgets = JSON.parse(readFileSync(new URL("../../perf/budgets.json", import.meta.url), "utf8"));

const PLACES = [
  { at: "practice-yard", title: /Pip's Lemonade/ },
  // FILL: one row per place, from the specs
];

for (const { at, title } of PLACES) {
  test(`S001-AC1 ${at}: opens by its link, says where you are, nothing throws`, async ({ page }) => {
    await page.goto(`/world?at=${at}`);
    await worldReady(page);
    await expect(page).toHaveTitle(title);
  });

  test(`S001-AC4 ${at}: draws no more than its budget`, async ({ page }, testInfo) => {
    await page.goto(`/world?at=${at}`);
    await worldReady(page);
    const { calls, triangles } = await drawStats(page);
    const tier = testInfo.project.name === "phone" ? "phone" : "desktop";
    const budget = BUDGETS.places[at]?.draws[tier];
    expect(budget, `${at} has no ${tier} draw budget in perf/budgets.json`).toBeDefined();
    // One JSON line per place; the CI job reads these into the run summary, so the number is seen on every PR.
    console.log(`[draw-calls] ${JSON.stringify({ place: at, calls, triangles, budget })}`);
    testInfo.annotations.push({ type: "draw-calls", description: `${at}: ${calls} of ${budget} (headless count, ${tier})` });
    expect(calls, `${at} draws ${calls}, budget ${budget}`).toBeLessThanOrEqual(budget as number);
  });
}

test("S001-AC2 a newcomer lands in the yard and starts the first beat in 2 taps or fewer", { tag: "@phone" }, async ({ page, taps }) => {
  await taps.coldLoad("/world");
  await taps.click(page.getByRole("button", { name: /Start/ }), "start the beat");
  await expect(page.getByRole("dialog", { name: /Which walls/ })).toBeVisible();
  await taps.expectAtMost(2, "first beat");
});

test("S001-AC5 under reduced motion nothing loops", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/world?at=yard");
  await worldReady(page);
  expect(await page.evaluate(() => (window as unknown as { __mm: { activeLoops: () => number } }).__mm.activeLoops())).toBe(0);
});

test("S001-AC1 a broken place link opens the start place, never an error", async ({ page }) => {
  await page.goto("/world?at=nowhere");
  await worldReady(page);
  await expect(page).toHaveURL(/\/world/);
});
