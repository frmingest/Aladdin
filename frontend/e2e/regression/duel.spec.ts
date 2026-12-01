import { expect, test, type Page } from "@playwright/test";
import { watch } from "../support/guard";
import { asVeteran } from "../support/starter";

/**
 * Trial by combat with Marlie Chunger (#566), on the demo stack. CI draws with software WebGL at a few frames a second, so
 * this checks the flow (talk, challenge, countdown, the fight's controls, backing down, a new rule next time) and that
 * nothing throws. It does not play the fight to a result: that depends on frame rate. The rules are unit-tested
 * (`duelV1.test.ts`: can be won, can be lost).
 */

/** Beside Marlie Chunger (npcs.ts: x -10.5, z 25.5), nearer to him than to Barren Wuffet. */
const BY_MARLIE = { x: -10.3, z: 24.2 };

async function talkToMarlie(page: Page) {
  await page.waitForFunction(() => typeof (window as unknown as { __g3dPlace?: unknown }).__g3dPlace === "function", null, { timeout: 60_000 });
  await page.evaluate(([x, z]) => (window as unknown as { __g3dPlace: (a: number, b: number) => void }).__g3dPlace(x, z), [BY_MARLIE.x, BY_MARLIE.z]);
  const prompt = page.locator(".g3d-prompt");
  await expect(prompt).toContainText(/Talk to Marlie Chunger/i, { timeout: 30_000 });
  await page.keyboard.press("e");
  const talk = page.getByRole("dialog", { name: "Talking to Marlie Chunger" });
  await expect(talk).toBeVisible();
  return talk;
}

test.beforeEach(async ({ page }) => {
  await asVeteran(page);
});

test("challenge Marlie: he states a rule, gets angry, the duel starts; back down and the next talk has a new rule", async ({ page }) => {
  test.setTimeout(180_000);
  const problems = watch(page);
  await page.goto("/game3d");
  await expect(page.locator("canvas")).toHaveCount(1, { timeout: 60_000 });

  const talk = await talkToMarlie(page);
  await expect(talk).toContainText("And remember:");
  const firstRule = (await talk.locator(".g3d-rule").innerText()).trim();

  // One tap: the challenge.
  const clips = page.waitForResponse((r) => r.url().endsWith("/models/clips-duel.glb"), { timeout: 30_000 });
  await talk.getByRole("button", { name: /That's wrong!/ }).click();
  await expect(talk).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: "Trial by combat!" })).toBeVisible();
  expect((await clips).status()).toBe(200);
  // While he shouts, nothing else answers E.
  await expect(page.locator(".g3d-prompt")).toHaveCount(0);

  // The countdown runs out by itself: the fight's controls show, with both hearts rows.
  const hud = page.getByTestId("duel-hud");
  await expect(hud).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("img", { name: "You: 3 of 3 hearts" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Marlie: 5 of 5 hearts" })).toBeVisible();
  await expect(hud.getByRole("button", { name: /Strike/ })).toBeVisible();
  await expect(hud.getByRole("button", { name: /Block/ })).toBeVisible();

  // Esc backs down; Walk away gives the courtyard back.
  await page.keyboard.press("Escape");
  const card = page.getByRole("dialog", { name: "You backed down" });
  await expect(card).toBeVisible();
  await expect(card.getByRole("button", { name: "Rematch" })).toBeFocused();
  await card.getByRole("button", { name: /Walk away/ }).click();
  await expect(card).toHaveCount(0);
  await expect(hud).toHaveCount(0);

  // Talking to him again: a different rule.
  await expect(page.locator(".g3d-prompt")).toContainText(/Talk to Marlie Chunger/i, { timeout: 30_000 });
  await page.keyboard.press("e");
  const again = page.getByRole("dialog", { name: "Talking to Marlie Chunger" });
  await expect(again.locator(".g3d-rule")).not.toHaveText(firstRule);
  await problems.assertNone();
});

test("Barren Wuffet has no challenge: only Marlie fights", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/game3d");
  await expect(page.locator("canvas")).toHaveCount(1, { timeout: 60_000 });
  await page.waitForFunction(() => typeof (window as unknown as { __g3dPlace?: unknown }).__g3dPlace === "function", null, { timeout: 60_000 });
  // Beside Barren Wuffet (x -7.4, z 26.4), on the far side from Marlie.
  await page.evaluate(() => (window as unknown as { __g3dPlace: (a: number, b: number) => void }).__g3dPlace(-6.4, 25.6));
  await expect(page.locator(".g3d-prompt")).toContainText(/Talk to Barren Wuffet/i, { timeout: 30_000 });
  await page.keyboard.press("e");
  const talk = page.getByRole("dialog", { name: "Talking to Barren Wuffet" });
  await expect(talk).toBeVisible();
  await expect(talk.getByRole("button", { name: /That's wrong!/ })).toHaveCount(0);
});
