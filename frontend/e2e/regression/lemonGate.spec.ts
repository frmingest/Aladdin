import { expect, test, type Page } from "@playwright/test";
import { watch } from "../support/guard";
import { asVeteran } from "../support/starter";

/**
 * The lemon gate (#545) on the demo stack: the practice yard's door in the courtyard, straight ahead of the arrival. E at the
 * gate walks you in; leaving the yard puts you in front of the gate, not back at the courtyard start. Measured as a veteran,
 * the browser that had no way into the yard before. CI draws with software WebGL: this checks behaviour, not the look.
 */

// lemonGate.ts: the gate, and the spot in front of it where you come back out (worked out from the gate and the arrival).
const GATE = { x: 1.5, z: 30 };
const BACK_OUT = { x: 0.87, z: 35.46 };
const COURTYARD_START = { x: 0, z: 43 };

async function loaded(page: Page) {
  await expect(page.locator("canvas")).toHaveCount(1, { timeout: 60_000 });
}

async function placeAt(page: Page, x: number, z: number) {
  await page.waitForFunction(() => typeof (window as unknown as { __g3dPlace?: unknown }).__g3dPlace === "function", null, { timeout: 60_000 });
  await page.evaluate(([px, pz]) => (window as unknown as { __g3dPlace: (a: number, b: number) => void }).__g3dPlace(px, pz), [x, z]);
  await page.waitForTimeout(3_500);
}

async function hero(page: Page): Promise<{ x: number; z: number }> {
  return page.evaluate(() => (window as unknown as { __g3dHero: { x: number; z: number } }).__g3dHero);
}

/** B walks back out. It does nothing while the walk in is still running, so press until the courtyard shows. */
async function backOut(page: Page) {
  await expect(async () => {
    await page.keyboard.press("b");
    await expect(page).toHaveTitle(/3D courtyard/, { timeout: 2_000 });
  }).toPass({ timeout: 30_000 });
}

test.beforeEach(async ({ page }) => {
  await asVeteran(page);
});

test("E at the lemon gate walks you into the yard; B puts you back in front of the gate", async ({ page }) => {
  const problems = watch(page);
  await page.goto("/game3d");
  await loaded(page);
  await expect(page).toHaveTitle(/3D courtyard/);
  // Arriving does not offer the gate: it stands ahead of you, out of reach.
  await expect(page.getByText(/walk into the practice yard/i)).toHaveCount(0);
  await placeAt(page, GATE.x, GATE.z + 2);
  await expect(page.getByText(/walk into the practice yard/i)).toBeVisible();
  await page.keyboard.press("e");
  await expect(page).toHaveTitle(/Practice yard/, { timeout: 30_000 });
  await expect(page.getByTestId("practice-tag")).toBeVisible();
  await backOut(page);
  await page.waitForTimeout(1_500);
  const at = await hero(page);
  expect(Math.hypot(at.x - BACK_OUT.x, at.z - BACK_OUT.z)).toBeLessThan(1.5);
  expect(Math.hypot(at.x - COURTYARD_START.x, at.z - COURTYARD_START.z)).toBeGreaterThan(5);
  // Just out of the gate's reach: no prompt until you step back towards it.
  await expect(page.getByText(/walk into the practice yard/i)).toHaveCount(0);
  await problems.assertNone();
});

test("Where to?: the practice yard in 2 taps from a cold load, and back out in front of the gate", async ({ page }) => {
  const problems = watch(page);
  await page.goto("/game3d");
  await loaded(page);
  await page.getByRole("button", { name: /Where to\?/ }).click();
  const menu = page.getByRole("complementary", { name: "Where to?" });
  await expect(menu.getByRole("region").first()).toHaveAccessibleName("Practice yard");
  await menu.getByRole("button", { name: /Practice yard/ }).click();
  await expect(page).toHaveTitle(/Practice yard/, { timeout: 30_000 });
  await backOut(page);
  await page.waitForTimeout(1_500);
  const at = await hero(page);
  expect(Math.hypot(at.x - BACK_OUT.x, at.z - BACK_OUT.z)).toBeLessThan(1.5);
  await problems.assertNone();
});
