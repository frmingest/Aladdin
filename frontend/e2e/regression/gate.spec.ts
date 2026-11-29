import { expect, test, type Page } from "@playwright/test";
import { watch } from "../support/guard";
import { STARTER_KEY, asVeteran } from "../support/starter";

/**
 * The newcomer gate (#497, starter level build step 5) on the demo stack. Spec: `docs/game/game3d-starter-level-spec-2026-11-22.md`
 * section 7. A fresh test browser holds no 3D key, so it is a newcomer: a bare `/game3d` opens in the practice yard, the
 * Town Hall pages and the Mint leave "Where to?", and "Skip practice" (one tap) shows everything. Explicit links still open
 * their place. CI draws with software WebGL: this checks behaviour, not the look.
 */

const READS = new Set(["GET", "HEAD", "OPTIONS"]);

async function loaded(page: Page) {
  await expect(page.locator("canvas")).toHaveCount(1, { timeout: 60_000 });
}

/** Puts the hero on an exact spot (development builds only, Scene.tsx), then waits out the short hover after it. */
async function placeAt(page: Page, x: number, z: number) {
  await page.waitForFunction(() => typeof (window as unknown as { __g3dPlace?: unknown }).__g3dPlace === "function", null, { timeout: 60_000 });
  await page.evaluate(([px, pz]) => (window as unknown as { __g3dPlace: (a: number, b: number) => void }).__g3dPlace(px, pz), [x, z]);
  await page.waitForTimeout(3_500);
}

async function openWhereTo(page: Page) {
  await page.getByRole("button", { name: /Where to\?/ }).click();
  return page.getByRole("complementary", { name: "Where to?" });
}

test.describe("a newcomer", () => {
  test("a bare /game3d opens in the practice yard, with no tap", async ({ page }) => {
    const problems = watch(page);
    await page.goto("/game3d");
    await loaded(page);
    await expect(page).toHaveTitle(/Practice yard/);
    await expect(page.getByTestId("practice-tag")).toBeVisible();
    await expect(page.getByRole("button", { name: "Skip practice" })).toBeVisible();
    const saved = JSON.parse((await page.evaluate((k) => localStorage.getItem(k), STARTER_KEY)) ?? "{}");
    expect(saved.status).toBe("new");
    await problems.assertNone();
  });

  test("a second visit is still a newcomer until the practice is done", async ({ page }) => {
    const problems = watch(page);
    await page.goto("/game3d");
    await loaded(page);
    await page.goto("/game3d");
    await loaded(page);
    await expect(page).toHaveTitle(/Practice yard/);
    await problems.assertNone();
  });

  test("an explicit link opens its place, newcomer or not", async ({ page }) => {
    const problems = watch(page);
    for (const [at, title] of [["mint", /Royal Mint/], ["courtyard", /3D courtyard/]] as const) {
      await page.goto(`/game3d?at=${at}`);
      await loaded(page);
      await expect(page, at).toHaveTitle(title);
    }
    await problems.assertNone();
  });

  test("Where to?: the practice yard first, no Town Hall pages and no Mint", async ({ page }) => {
    const problems = watch(page);
    await page.goto("/game3d?at=courtyard");
    await loaded(page);
    const menu = await openWhereTo(page);
    const places = menu.getByRole("region");
    await expect(places.first()).toHaveAccessibleName("Practice yard");
    await expect(menu.getByRole("region", { name: "Town Hall" })).toHaveCount(0);
    await expect(menu.getByRole("region", { name: "The Royal Mint" })).toHaveCount(0);
    // The yard's own door walks you in: 2 taps from the courtyard.
    await menu.getByRole("button", { name: /Practice yard/ }).click();
    await expect(page).toHaveTitle(/Practice yard/, { timeout: 30_000 });
    await problems.assertNone();
  });

  test("an expert door says After practice: E does nothing there, its own Skip button opens it", async ({ page }) => {
    const problems = watch(page);
    await page.goto("/game3d?at=courtyard");
    await loaded(page);
    // The Royal Mint's door spot (townPlan.ts doorSpot).
    await placeAt(page, 20.92, 72);
    await expect(page.getByText("After practice", { exact: true })).toBeVisible();
    await page.keyboard.press("e");
    await page.waitForTimeout(1_500);
    await expect(page).toHaveTitle(/3D courtyard/);
    await page.getByRole("button", { name: "Skip practice" }).click();
    await expect(page.getByRole("button", { name: /Go into the Royal Mint/ })).toBeVisible();
    await problems.assertNone();
  });

  test("Skip practice: one tap, out to the courtyard, everything shows, nothing sent to the server", async ({ page }) => {
    const problems = watch(page);
    const sent: string[] = [];
    page.on("request", (r) => {
      if (r.url().includes("/api/") && !READS.has(r.method())) sent.push(`${r.method()} ${r.url()}`);
    });
    await page.goto("/game3d");
    await loaded(page);
    await page.getByRole("button", { name: "Skip practice" }).click();
    await expect(page).toHaveTitle(/3D courtyard/, { timeout: 30_000 });
    const saved = JSON.parse((await page.evaluate((k) => localStorage.getItem(k), STARTER_KEY)) ?? "{}");
    expect(saved.skipped).toBe(true);
    expect(saved.pages).toEqual([]);
    const menu = await openWhereTo(page);
    await expect(menu.getByRole("region", { name: "Town Hall" })).toBeVisible();
    await expect(menu.getByRole("region", { name: "The Royal Mint" })).toBeVisible();
    // A reload after skipping opens the courtyard, not the yard.
    await page.goto("/game3d");
    await loaded(page);
    await expect(page).toHaveTitle(/3D courtyard/);
    expect(sent).toEqual([]);
    await problems.assertNone();
  });
});

test.describe("a browser that used the 3D game before the gate", () => {
  test("is a veteran: a bare /game3d opens the courtyard, Where to? lists everything with the yard first", async ({ page }) => {
    const problems = watch(page);
    // Only the visits count from before: that alone makes a veteran.
    await page.addInitScript(() => {
      if (localStorage.getItem("aladdin.game3d.visits.v1") === null) localStorage.setItem("aladdin.game3d.visits.v1", "5");
    });
    await page.goto("/game3d");
    await loaded(page);
    await expect(page).toHaveTitle(/3D courtyard/);
    const menu = await openWhereTo(page);
    await expect(menu.getByRole("region").first()).toHaveAccessibleName("Practice yard");
    await expect(menu.getByRole("region", { name: "Town Hall" })).toBeVisible();
    // The demo opens the Quest log on a cold load. It shares the left edge with the menu, so it steps aside while the menu
    // is open (it used to cover the menu's first rows) and comes back when the menu shuts.
    const quests = page.getByRole("complementary", { name: "Quest log" });
    await expect(quests).toHaveCount(0);
    await menu.getByRole("button", { name: /close/i }).click();
    await expect(quests).toBeVisible();
    await problems.assertNone();
  });

  test("a seeded veteran never sees the skip mark in the yard", async ({ page }) => {
    const problems = watch(page);
    await asVeteran(page);
    await page.goto("/game3d?at=practice");
    await loaded(page);
    await expect(page.getByTestId("practice-tag")).toBeVisible();
    await expect(page.getByRole("button", { name: "Skip practice" })).toHaveCount(0);
    await problems.assertNone();
  });
});
