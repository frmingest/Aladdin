import type { Page } from "@playwright/test";

/** The starter level's own key (`frontend/src/game3d/starterPlanV1.ts`). */
export const STARTER_KEY = "aladdin.game3d.starter.v1";

/**
 * A fresh test browser is a newcomer since the newcomer gate (#497): a bare `/game3d` opens in the practice yard and three
 * expert doors say "After practice". Tests about the courtyard and its places start as a veteran instead, as every browser
 * that used the 3D game before the gate does. Seeded before the page's own scripts run, and only when the key is missing, so
 * a reload keeps whatever the test did.
 */
export async function asVeteran(page: Page): Promise<void> {
  await page.addInitScript((key) => {
    if (localStorage.getItem(key) === null) {
      localStorage.setItem(key, JSON.stringify({ status: "veteran", pages: [], finished: false, skipped: false, run: { beat: "arrive", picks: {} } }));
    }
  }, STARTER_KEY);
}
