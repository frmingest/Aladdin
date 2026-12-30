import { expect, test, type Page } from "@playwright/test";
import { watch } from "../support/guard";
import { STARTER_KEY } from "../support/starter";

/**
 * Your first real tower (#550) on the demo stack: the starter's end walks you into the largest tower's library (#610) in one
 * tap, just inside its door (not where the yard last put you). E reads the shelf you stand at, the Plain view has that
 * holding's own facts, and "Show me" rings a shelf. The demo stack is sample data, so the "Which walls?" card never asks there
 * and nothing is written. CI draws with software WebGL: this checks behaviour, not the look.
 */

// libraryRoom.ts: where you arrive, a spot before The Walls, and the door.
const ARRIVAL = { x: 0, z: 4.2 };
const AT_WALLS = { x: -7.8, z: -7.6 };
const AT_DOOR = { x: 0, z: 7.4 };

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

async function place(page: Page, at: { x: number; z: number }) {
  await page.evaluate(([x, z]) => (window as unknown as { __g3dPlace: (a: number, b: number) => void }).__g3dPlace(x, z), [at.x, at.z] as const);
}

test("Bring your real fortress: the largest tower's library in one tap; E reads a shelf; its own Plain view; the door leads out", async ({ page }) => {
  test.setTimeout(240_000);
  const problems = watch(page);
  await seed(page);
  await page.goto("/game3d?at=practice");
  const end = page.getByTestId("starter-end");
  await expect(end).toBeVisible({ timeout: 90_000 });
  await end.getByRole("button", { name: "Bring your real fortress" }).click();
  await expect(page).toHaveTitle(/'s library/, { timeout: 60_000 });
  await page.waitForTimeout(3_500);
  // You arrive just inside the door, facing in: the yard's door-view spot must not follow you out.
  const at = await hero(page);
  expect(Math.hypot(at.x - ARRIVAL.x, at.z - ARRIVAL.z)).toBeLessThan(1.5);

  // The Walls shelf. Sample data: the card never waits, so E reads the shelf at once.
  await place(page, AT_WALLS);
  await expect(page.getByText("Read The Walls")).toBeVisible();
  await expect(page.getByRole("dialog", { name: /Which walls\?/ })).toHaveCount(0);
  await page.keyboard.press("e");
  const shelf = page.getByRole("complementary", { name: /The Walls, in words/ });
  await expect(shelf).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(shelf).toHaveCount(0);

  // The library's Plain view: the holding's own facts, labelled as sample, with the way on to the whole fortress.
  await page.getByRole("button", { name: /Plain view/ }).click();
  const plain = page.getByTestId("land-plain");
  await expect(plain).toBeVisible();
  await expect(plain).toContainText("Sample fortress, not yours.");
  await expect(plain).toContainText("Share and value");
  await expect(plain).toContainText("What has been checked");
  await expect(plain.getByRole("link", { name: "The whole fortress, plain" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(plain).toHaveCount(0);

  // Show me: from the Book, the Land shelf in this same library; the Book closes and you stay inside.
  await page.getByRole("button", { name: /Quests/ }).first().click();
  await page.getByRole("button", { name: "Read the Book" }).click();
  const book = page.getByRole("dialog", { name: "Book of Wisdom" });
  await expect(book.getByRole("button", { name: /Show me/ })).toHaveCount(4);
  await book.getByRole("button", { name: "Show me: Room to be wrong" }).click();
  await expect(book).toHaveCount(0);
  await expect(page).toHaveTitle(/'s library/);
  await expect(page.getByText("Look here")).toHaveCount(1);

  // E at the door leads back out.
  await place(page, AT_DOOR);
  await expect(page.getByText("Head back outside")).toBeVisible();
  await page.keyboard.press("e");
  await expect(page).toHaveTitle(/3D courtyard/, { timeout: 30_000 });
  await problems.assertNone();
});
