import { expect, test, type Page } from "@playwright/test";
import { watch } from "../support/guard";
import { STARTER_KEY, asVeteran } from "../support/starter";

/**
 * Keys from the Book (#551, "Close the loop" step 4) on the demo stack. Notes: `docs/game/game3d-keys-from-the-book-2026-12-01.md`.
 * A newcomer's Book pages open places: Storms the Storm Drill post (now on the Siege Field), Write it down the Hall of
 * Records, Room to be wrong the Market Quarter. The Town Hall, the Weather Tower and the Mint stay "Later" until the Book is
 * full. Veterans see no change. The Hall of Records' one idea: pull a book to see your old why beside today's flag. CI draws
 * with software WebGL: this checks behaviour, not the look.
 */

const READS = new Set(["GET", "HEAD", "OPTIONS"]);

/** A newcomer who finished the practice holding these pages. Seeded once, before the page's own scripts run. */
async function asNewcomer(page: Page, pages: string[]) {
  await page.addInitScript(
    ({ key, pages }) => {
      if (localStorage.getItem(key) === null) {
        localStorage.setItem(key, JSON.stringify({ status: "new", pages, finished: true, skipped: false, run: { beat: "pick", picks: {} } }));
      }
    },
    { key: STARTER_KEY, pages },
  );
}

async function loaded(page: Page) {
  await expect(page.locator("canvas")).toHaveCount(1, { timeout: 60_000 });
}

async function openWhereTo(page: Page) {
  await page.getByRole("button", { name: /Where to\?/ }).click();
  return page.getByRole("complementary", { name: "Where to?" });
}

test.describe("keys from the Book: a newcomer", () => {
  test("a missing page keeps its place shut: no row, the door names the page, E waits, Open every door opens it", async ({ page }) => {
    // Out to the Siege Field wakes its engines and skeletons: on CI's software WebGL this took more than 90 s (PR #568).
    test.setTimeout(240_000);
    const problems = watch(page);
    const writes: string[] = [];
    page.on("request", (r) => {
      if (r.url().includes("/api/") && !READS.has(r.method())) writes.push(`${r.method()} ${r.url()}`);
    });
    // Write it down is held; Storms and Room to be wrong are not. The Book is not full, so the expert places are Later.
    await asNewcomer(page, ["walls", "moat", "why"]);
    await page.goto("/game3d?at=courtyard");
    await loaded(page);
    let menu = await openWhereTo(page);
    await expect(menu.getByRole("button", { name: /Hall of Records/ })).toBeVisible();
    await expect(menu.getByRole("button", { name: /Storm Drill/ })).toHaveCount(0);
    await expect(menu.getByRole("button", { name: /Market Quarter/ })).toHaveCount(0);
    await expect(menu.getByRole("region", { name: "Town Hall" })).toHaveCount(0);
    await expect(menu.getByRole("region", { name: "The Royal Mint" })).toHaveCount(0);
    await menu.getByRole("button", { name: /close/i }).click();

    // At the drill post (stormDrill.ts DRILL_APPROACH, on the Siege Field): the door names the page it waits for; E does nothing.
    await page.waitForFunction(() => typeof (window as unknown as { __g3dPlace?: unknown }).__g3dPlace === "function", null, { timeout: 60_000 });
    await page.evaluate(() => (window as unknown as { __g3dPlace: (a: number, b: number) => void }).__g3dPlace(-36.58, 52.65));
    await expect(page.getByText("Needs a Book page", { exact: true }).first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText('Earn "Storms" in the practice yard.').first()).toBeVisible();
    await page.keyboard.press("e");
    await page.waitForTimeout(1_000);
    await expect(page.getByRole("complementary", { name: "Storm Drill" })).toHaveCount(0);
    // The one tap past every lock, under the shut door: Open every door. Then the post opens and the rows are back.
    await page.getByRole("button", { name: "Open every door" }).click();
    await expect(page.getByText("Start a drill", { exact: true }).first()).toBeVisible({ timeout: 30_000 });
    menu = await openWhereTo(page);
    await expect(menu.getByRole("button", { name: /Storm Drill/ })).toBeVisible();
    await expect(menu.getByRole("region", { name: "Town Hall" })).toBeVisible();
    expect(writes).toEqual([]);
    await problems.assertNone();
  });

  test("a full Book opens every place; Storm Drill is 2 taps and puts you at the post on the Siege Field", async ({ page }) => {
    // The same walk out to the Siege Field as above.
    test.setTimeout(240_000);
    const problems = watch(page);
    await asNewcomer(page, ["walls", "moat", "room", "storms", "why"]);
    await page.goto("/game3d?at=courtyard");
    await loaded(page);
    const menu = await openWhereTo(page);
    await expect(menu.getByRole("region", { name: "Town Hall" })).toBeVisible();
    await expect(menu.getByRole("button", { name: /Market Quarter/ })).toBeVisible();
    // Tap 2: the row. The hero stands in front of the drill post: its own prompt shows.
    await menu.getByRole("button", { name: /Storm Drill/ }).click();
    await expect(menu).toHaveCount(0);
    await expect(page.getByText("Start a drill", { exact: true }).first()).toBeVisible({ timeout: 30_000 });
    await problems.assertNone();
  });

  test("Market Quarter is 2 taps through Where to?", async ({ page }) => {
    const problems = watch(page);
    await asNewcomer(page, ["walls", "moat", "room", "storms", "why"]);
    await page.goto("/game3d?at=courtyard");
    await loaded(page);
    const menu = await openWhereTo(page);
    await menu.getByRole("button", { name: /Market Quarter/ }).click();
    await expect(page).toHaveTitle(/Market Quarter/, { timeout: 30_000 });
    await problems.assertNone();
  });
});

test.describe("keys from the Book: a veteran", () => {
  test("sees every row, the new ones included", async ({ page }) => {
    const problems = watch(page);
    await asVeteran(page);
    await page.goto("/game3d?at=courtyard");
    await loaded(page);
    const menu = await openWhereTo(page);
    for (const name of [/Storm Drill/, /Market Quarter/, /Hall of Records/]) await expect(menu.getByRole("button", { name })).toBeVisible();
    await expect(menu.getByRole("region", { name: "Town Hall" })).toBeVisible();
    await problems.assertNone();
  });
});

test.describe("the Hall of Records: pull a book", () => {
  test("E at the shelves pulls a book: your old why beside your tower today; Next book; Escape puts it back", async ({ page }) => {
    const problems = watch(page);
    await asVeteran(page);
    await page.goto("/game3d?at=records");
    await loaded(page);
    await page.waitForFunction(() => typeof (window as unknown as { __g3dPlace?: unknown }).__g3dPlace === "function", null, { timeout: 60_000 });
    // The shelf spot (recordsHallRoomLogic.ts SHELF_SPOT).
    await page.evaluate(() => (window as unknown as { __g3dPlace: (a: number, b: number) => void }).__g3dPlace(0, -4));
    await expect(page.getByText("Pull a book", { exact: true }).first()).toBeVisible({ timeout: 30_000 });
    // Tap 1 from the shelves: the book and the flag.
    await page.keyboard.press("e");
    const card = page.getByTestId("pulled-book");
    await expect(card).toBeVisible();
    await expect(card).toContainText("Your why then");
    await expect(card).toContainText("Your tower today");
    // The demo's first book is Microsoft, whose tower's why still stands.
    await expect(page.getByRole("dialog", { name: "Microsoft Corporation" })).toBeVisible();
    await expect(page.getByTestId("pulled-book-flag")).toContainText("Your why still stands");
    await card.getByRole("button", { name: "Next book" }).click();
    await expect(page.getByRole("dialog", { name: "Apple Inc." })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(card).toHaveCount(0);
    await problems.assertNone();
  });
});
