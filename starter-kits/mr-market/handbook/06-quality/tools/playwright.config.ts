import { defineConfig, devices } from "@playwright/test";

/**
 * Mr Market browser tests. Copy to frontend/playwright.config.ts (starter kit, handbook/06-quality).
 * Built from Aladdin's frontend/playwright.config.ts; what changed and why is in handbook/06-quality/README.md.
 *
 * Folders under e2e/ and the project that runs each:
 *   setup/stack.setup.ts  stack      waits for the demo stack, switches demo mode on, checks it is on. Every pre-merge
 *                                    project depends on it, so one broken stack is one clear failure.
 *   scene/                scene      one cold load per place: world ready, tab title, no console error, draw calls
 *                                    under the budget in perf/budgets.json. Pre-merge.
 *   scene/no-webgl.spec   no-webgl   WebGL switched off: the page explains it and offers the Plain view. Pre-merge.
 *   journeys/             journeys   the spec flows, one acceptance criterion per test, tap counts. Pre-merge, sharded.
 *                         phone      the journeys tagged @phone, on a 390x844 touch screen. Pre-merge.
 *   visual/               visual     screenshots against baselines. Nightly, report-only until 20 green nights.
 *   smoke/                smoke      read-only checks of the deployed site. After each deploy. Never writes.
 *   playtest/             playtest   a person's look-and-feel runs (screenshots, phone, reduced motion). Never in CI.
 *
 * Tags: @slow runs nightly only. @phone also runs on the phone project. @visual is a screenshot test.
 * A test may not raise its own timeout above 120 s unless it is tagged @slow (fixtures.ts enforces this).
 */

const CI = !!process.env.CI;
const FRONTEND = process.env.E2E_FRONTEND_URL ?? "http://127.0.0.1:4173"; // FILL: vite preview port
const PRE_MERGE = { dependencies: ["stack"], use: { baseURL: FRONTEND } };

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./test-results",
  timeout: 60_000,
  expect: { timeout: 15_000, toHaveScreenshot: { animations: "disabled", caret: "hide", scale: "css" } },
  fullyParallel: true, // tests seed their own state; none depends on another's leftovers
  forbidOnly: CI, // a stray test.only fails CI instead of silently skipping the rest
  retries: CI ? 1 : 0, // a test that needs the retry twice in a month is rewritten or removed
  workers: CI ? 2 : undefined, // software WebGL is CPU-bound; 2 workers on a 4-core runner
  reportSlowTests: { max: 10, threshold: 60_000 },
  // "github" turns failures into annotations readable through the REST API; "blob" lets the shards be merged into one report.
  reporter: CI ? [["list"], ["github"], ["blob"]] : [["list"]],
  use: {
    ...devices["Desktop Chrome"],
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    timezoneId: "Europe/Oslo",
    locale: "en-GB",
  },
  projects: [
    { name: "stack", testMatch: "setup/stack.setup.ts", use: { baseURL: FRONTEND } },
    { name: "scene", testMatch: "scene/**/*.spec.ts", testIgnore: "scene/no-webgl.spec.ts", grepInvert: /@slow|@visual/, ...PRE_MERGE },
    {
      name: "no-webgl",
      testMatch: "scene/no-webgl.spec.ts",
      ...PRE_MERGE,
      use: { ...PRE_MERGE.use, launchOptions: { args: ["--disable-webgl", "--disable-3d-apis"] } },
    },
    { name: "journeys", testMatch: "journeys/**/*.spec.ts", timeout: 90_000, grepInvert: /@slow|@visual/, ...PRE_MERGE },
    {
      name: "phone",
      testMatch: "journeys/**/*.spec.ts",
      grep: /@phone/,
      grepInvert: /@slow/,
      timeout: 90_000,
      ...PRE_MERGE,
      use: { ...PRE_MERGE.use, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    },
    { name: "slow", testMatch: "journeys/**/*.spec.ts", grep: /@slow/, timeout: 600_000, ...PRE_MERGE },
    { name: "visual", testMatch: "visual/**/*.spec.ts", timeout: 120_000, ...PRE_MERGE },
    {
      // Same read-only rules as Aladdin's smoke project: abort every non-GET, never spend LLM quota.
      name: "smoke",
      testMatch: "smoke/**/*.spec.ts",
      timeout: 90_000,
      retries: 0,
      use: { baseURL: process.env.SMOKE_FRONTEND_URL },
    },
    {
      // Only when asked: PLAYTEST=1 npx playwright test --project=playtest. Output in playtest-out/ (gitignored).
      name: "playtest",
      testMatch: process.env.PLAYTEST ? "playtest/**/*.spec.ts" : "never-match-without-PLAYTEST",
      timeout: 300_000,
      retries: 0,
      use: { baseURL: process.env.PLAYTEST_URL ?? FRONTEND, trace: "off" },
    },
  ],
});
