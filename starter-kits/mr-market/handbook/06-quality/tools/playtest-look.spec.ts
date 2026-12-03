import { appendFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { test } from "@playwright/test";

/**
 * The checked-in home for look-and-feel runs (starter kit, handbook/06-quality). Copy to frontend/e2e/playtest/look.spec.ts.
 * It replaces Aladdin's throw-away frontend/e2e/_play*.tmp.spec.ts files: ten were left untracked in the repo, each with
 * its own copy of the API stub and a session scratchpad path written into the code.
 *
 *   PLAYTEST=1 PLACES=yard,courtyard npx playwright test --project=playtest
 *
 * Writes playtest-out/<date>/<place>-<variant>.png and console.txt (playtest-out/ is gitignored). It never asserts: a
 * person (or the playtest agent) looks at the pictures and writes what they saw in the PR. Headless software WebGL,
 * so the PR says "headless only"; the real-GPU look stays a person's.
 */
const VARIANTS = [
  { name: "desktop", viewport: { width: 1440, height: 900 }, touch: false, reduce: false },
  { name: "desktop-reduced", viewport: { width: 1440, height: 900 }, touch: false, reduce: true },
  { name: "phone", viewport: { width: 390, height: 844 }, touch: true, reduce: false },
  { name: "phone-landscape", viewport: { width: 844, height: 390 }, touch: true, reduce: false },
];
const PLACES = (process.env.PLACES ?? "yard").split(",").map((p) => p.trim()).filter(Boolean);
const OUT = path.resolve(process.cwd(), "playtest-out", new Date().toISOString().slice(0, 10));

for (const place of PLACES) {
  for (const v of VARIANTS) {
    test(`look ${place} ${v.name}`, async ({ browser }) => {
      mkdirSync(OUT, { recursive: true });
      const context = await browser.newContext({
        viewport: v.viewport,
        hasTouch: v.touch,
        isMobile: v.touch,
        reducedMotion: v.reduce ? "reduce" : "no-preference",
      });
      const page = await context.newPage();
      const lines: string[] = [];
      page.on("console", (m) => lines.push(`${m.type()}: ${m.text()}`));
      page.on("pageerror", (e) => lines.push(`pageerror: ${e.message}`));
      await page.goto(`/world?at=${place}`);
      await page.waitForFunction(() => (window as unknown as { __mm?: { ready?: boolean } }).__mm?.ready === true, null, { timeout: 120_000 });
      await page.screenshot({ path: path.join(OUT, `${place}-${v.name}.png`) });
      appendFileSync(path.join(OUT, "console.txt"), `## ${place} ${v.name}\n${lines.join("\n")}\n`);
      await context.close();
    });
  }
}
