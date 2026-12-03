import { test as base, expect, type Locator, type Page, type TestInfo } from "@playwright/test";

/**
 * Shared Playwright fixtures for Mr Market (starter kit, handbook/06-quality). Copy to frontend/e2e/support/fixtures.ts
 * and import `test` and `expect` from here, never from "@playwright/test", in every pre-merge spec.
 *
 * What every test gets without asking:
 * - `problems`: page errors, console errors and API 5xx fail the test (from Aladdin frontend/e2e/support/guard.ts, now
 *   automatic, so nobody can forget the closing assert);
 * - a timeout rule: above 120 s only for tests tagged @slow (Aladdin's E2E job grew to 15 to 21 minutes partly through
 *   tests that raised their own timeout to 180, 240, 300 and 420 s);
 * - `taps`: a tap counter for the cold-load tap-count gate (target 2 or fewer for a place's main task).
 *
 * It relies on the app's test hook `window.__mm` (development and e2e builds only; the 3D Tech Lead owns it):
 *   ready: boolean                         true once the world has drawn its first settled frame
 *   stats(): { calls, triangles }          renderer.info of the last frame
 *   place(x, z, yaw): void                 put the hero on an exact spot (walking cannot aim on a 2 fps software frame)
 *   activeLoops(): number                  running animation loops (must be 0 under reduced motion)
 */

/** Known console noise. Each entry says why. Keep it short: an entry that hides a real problem is worse than a red test. */
const KNOWN_CONSOLE_NOISE: { match: RegExp; why: string }[] = [
  {
    match: /Failed to load resource: net::ERR_(BLOCKED_BY_CLIENT|NAME_NOT_RESOLVED|INTERNET_DISCONNECTED)/,
    why: "Outside requests (web fonts) cannot be reached from the CI runner. The app falls back to local fonts.",
  },
];

const API = (process.env.E2E_API_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");
const SLOW_LIMIT_MS = 120_000;

type MmHook = { ready?: boolean; stats?: () => { calls: number; triangles: number }; activeLoops?: () => number };

export class Taps {
  private n = 0;
  private log: string[] = [];
  constructor(private page: Page, private info: TestInfo) {}

  /** Open a page from nothing (fresh context, nothing cached) and start counting at zero. */
  async coldLoad(url: string): Promise<void> {
    this.n = 0;
    this.log = [];
    await this.page.goto(url);
    await worldReady(this.page);
  }
  async click(target: Locator, why = ""): Promise<void> {
    await target.click();
    this.note(`click ${why}`);
  }
  async tap(target: Locator, why = ""): Promise<void> {
    await target.tap();
    this.note(`tap ${why}`);
  }
  async press(key: string, why = ""): Promise<void> {
    await this.page.keyboard.press(key);
    this.note(`key ${key} ${why}`);
  }
  get count(): number {
    return this.n;
  }
  /** The gate: the main task took at most `max` taps or key presses. Recorded in the report either way. */
  async expectAtMost(max: number, task: string): Promise<void> {
    this.info.annotations.push({ type: "taps", description: `${task}: ${this.n} (limit ${max})` });
    await this.info.attach(`taps-${task.replace(/\W+/g, "-")}.json`, {
      body: JSON.stringify({ task, taps: this.n, limit: max, steps: this.log }, null, 2),
      contentType: "application/json",
    });
    expect(this.n, `${task} took ${this.n} taps: ${this.log.join(", ")}`).toBeLessThanOrEqual(max);
  }
  private note(step: string) {
    this.n += 1;
    this.log.push(step.trim());
  }
}

/** Wait for the world, not for the clock: no waitForTimeout after a load. */
export async function worldReady(page: Page, timeout = 60_000): Promise<void> {
  await page.waitForFunction(() => (window as unknown as { __mm?: MmHook }).__mm?.ready === true, null, { timeout });
}

/** Draw calls and triangles of the last frame, read from the app's own renderer.info. */
export async function drawStats(page: Page): Promise<{ calls: number; triangles: number }> {
  return page.evaluate(() => (window as unknown as { __mm: Required<MmHook> }).__mm.stats());
}

/** Put a save in local storage before the app's scripts run (only when the key is missing, so a reload keeps it). */
export async function seedSave(page: Page, key: string, save: unknown): Promise<void> {
  await page.addInitScript(
    ([k, v]) => {
      if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
    },
    [key, JSON.stringify(save)] as const,
  );
}

/**
 * MM_FAKE_API=1: answer /api/** from a fixture world file instead of the demo stack, for a laptop with no Postgres.
 * The file maps a path to its JSON body: { "/game/state": { ... }, "/settings/demo-mode": { "demo_mode": true } }.
 * Any write gets 403, as demo mode does; an unknown path gets 404 and is reported. Aladdin's throw-away play specs each
 * wrote their own copy of such a stub (frontend/e2e/_play573.tmp.spec.ts and _playhall573.tmp.spec.ts carry the same map).
 * The backend CI job checks that this file equals what the backend's demo mode serves. FILL: path and world name.
 */
const WORLD_FILE = new URL(`../../../fixtures/worlds/${process.env.MM_WORLD ?? "pips-lemonade"}.json`, import.meta.url);

export const test = base.extend<{ problems: string[]; taps: Taps; fakeApi: void }>({
  fakeApi: [
    async ({ page }, use) => {
      if (process.env.MM_FAKE_API) {
        const { readFileSync } = await import("node:fs");
        const world: Record<string, unknown> = JSON.parse(readFileSync(WORLD_FILE, "utf8"));
        await page.route("**/api/**", (route) => {
          const req = route.request();
          const path = new URL(req.url()).pathname.replace(/^\/api/, "");
          if (req.method() !== "GET") return route.fulfill({ status: 403, json: { detail: "demo world: writes are refused" } });
          if (!(path in world)) return route.fulfill({ status: 404, json: { detail: `not in the fixture world: ${path}` } });
          return route.fulfill({ json: world[path] });
        });
      }
      await use();
    },
    { auto: true },
  ],
  problems: [
    async ({ page }, use, testInfo) => {
      const list: string[] = [];
      page.on("pageerror", (e) => list.push(`uncaught: ${e.message}`));
      page.on("console", (m) => {
        if (m.type() !== "error") return;
        if (KNOWN_CONSOLE_NOISE.some((k) => k.match.test(m.text()))) return;
        list.push(`console.error: ${m.text().slice(0, 200)}`);
      });
      page.on("response", (r) => {
        if (r.status() >= 500 && r.status() !== 503 && r.url().startsWith(API)) list.push(`${r.status()} ${r.request().method()} ${r.url()}`);
      });
      await use(list);
      if (testInfo.timeout > SLOW_LIMIT_MS && !testInfo.tags.includes("@slow")) {
        throw new Error(`Timeout raised to ${testInfo.timeout / 1000} s without the @slow tag. Split the test or tag it @slow (nightly).`);
      }
      expect(list, "no page errors, console errors or API 5xx").toEqual([]);
    },
    { auto: true },
  ],
  taps: async ({ page }, use, testInfo) => {
    await use(new Taps(page, testInfo));
  },
});

export { expect };
