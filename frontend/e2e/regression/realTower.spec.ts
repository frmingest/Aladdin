import { expect, test, type Page } from "@playwright/test";
import { watch } from "../support/guard";
import { STARTER_KEY } from "../support/starter";

/**
 * Your first real tower (#550) on the demo stack: the starter's end hands you to the largest tower's land in one tap, you
 * arrive at its gate (not where the yard last put you), the wall stone is in reach a step away, and the land's Plain view
 * is that land's own facts. The demo stack is sample data, so the "Which walls?" card never asks there and nothing is
 * written. CI draws with software WebGL: this checks behaviour, not the look.
 */

// holdingLandLogic.ts and wallStoneV1.ts: where you arrive on a land, and the wall stone east of the path.
const ARRIVAL = { x: 0, z: 10.2 };
const NEAR_STONE = { x: 1.8, z: 9.4 };

/** A run finished up to its end, all five pages held: Barren's last line and the two buttons are on screen. */
const AT_END = {
  pages: ["walls", "moat", "room", "storms", "why"],
  finished: true,
  skipped: false,
  status: "new",
  banner: "done",
  run: { beat: "end", picks: { company: "pip", walls: ["granite"], moat: ["recipe"], price: ["lots"], storm: ["price"], why: ["money", "owing"] } },
};

async function seed(page: Page) {
  await page.addInitScript(
    ([key, saved]) => {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, saved);
    },
    [STARTER_KEY, JSON.stringify(AT_END)] as const,
  );
}

async function hero(page: Page): Promise<{ x: number; z: number }> {
  return page.evaluate(() => (window as unknown as { __g3dHero: { x: number; z: number } }).__g3dHero);
}

test("Bring your real fortress: the largest land in one tap, at its gate; the stone in reach; the land's own Plain view", async ({ page }) => {
  test.setTimeout(240_000);
  const problems = watch(page);
  await seed(page);
  await page.goto("/game3d?at=practice");
  const end = page.getByTestId("starter-end");
  await expect(end).toBeVisible({ timeout: 90_000 });
  await end.getByRole("button", { name: "Bring your real fortress" }).click();
  await expect(page).toHaveTitle(/'s land/, { timeout: 60_000 });
  await page.waitForTimeout(3_500);
  // You arrive at the land's gate, facing in: the yard's door-view spot must not follow you out (it is inside the records house).
  const at = await hero(page);
  expect(Math.hypot(at.x - ARRIVAL.x, at.z - ARRIVAL.z)).toBeLessThan(1.5);

  // A step to the wall stone. Sample data: the card never waits, so E has nothing to knock.
  await page.evaluate(([x, z]) => (window as unknown as { __g3dPlace: (a: number, b: number) => void }).__g3dPlace(x, z), [NEAR_STONE.x, NEAR_STONE.z] as const);
  await page.waitForTimeout(2_000);
  await expect(page.getByText("Knock to read")).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: /Which walls\?/ })).toHaveCount(0);

  // The land's Plain view: its own facts, labelled as sample, with the way on to the whole fortress.
  await page.getByRole("button", { name: /Plain view/ }).click();
  const plain = page.getByTestId("land-plain");
  await expect(plain).toBeVisible();
  await expect(plain).toContainText("Sample fortress, not yours.");
  await expect(plain).toContainText("Walls");
  await expect(plain.getByRole("link", { name: "The whole fortress, plain" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(plain).toHaveCount(0);

  // Show me: from the Book, the price post on this same land; the Book closes and you stay on the land.
  await page.getByRole("button", { name: /Quests/ }).first().click();
  await page.getByRole("button", { name: "Read the Book" }).click();
  const book = page.getByRole("dialog", { name: "Book of Wisdom" });
  await expect(book.getByRole("button", { name: /Show me/ })).toHaveCount(4);
  await book.getByRole("button", { name: "Show me: Room to be wrong" }).click();
  await expect(book).toHaveCount(0);
  await expect(page).toHaveTitle(/'s land/);
  await problems.assertNone();
});
