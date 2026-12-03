/**
 * The committed cold-load tap script (S201 and every spec that says "taps from a cold load").
 * Goes to `frontend/e2e/journeys/taps.spec.ts`. The `journeys` project runs it on desktop and the `phone` project runs it
 * at 390x844 touch, so each row is counted on both without a second file.
 *
 * One row per criterion. To add a tap criterion: add a row with its AC ID, the cold-load URL, the steps and the limit.
 * A step is a click on a role and name, or a key. The count comes from the `taps` fixture (fixtures.ts): it starts at
 * the cold load, counts clicks, taps and keys, and a hold to walk is not a step here (record it in `evidence.md`).
 * The AC ID must be written out in the row: scripts/check_ac_coverage.py finds it there.
 * FILL: the names below are the seed spec's wording; match them to the built buttons.
 */
import { expect } from "@playwright/test";
import { test } from "../support/fixtures";

type Step = { click: { role: "button" | "link"; name: RegExp } } | { key: string };
type Row = { ac: string; task: string; url: string; steps: Step[]; limit: number; expectVisible?: RegExp };

const ROWS: Row[] = [
  { ac: "S201-AC4", task: "first act in the practice yard", url: "/world", limit: 1,
    steps: [{ click: { role: "button", name: /Start|Try it/i } }] },
  { ac: "S201-AC5", task: "whole practice", url: "/world", limit: 8,
    steps: [] /* FILL: the practice's steps in order, from the plan */ },
  { ac: "S201-AC6", task: "skip the practice", url: "/world", limit: 1,
    steps: [{ click: { role: "button", name: /Skip/i } }] },
];

for (const row of ROWS) {
  test(`${row.ac} ${row.task} takes ${row.limit} tap(s) or fewer from a cold load`, { tag: "@phone" }, async ({ page, taps }) => {
    test.skip(row.steps.length === 0, "FILL: this row has no steps yet");
    await taps.coldLoad(row.url);
    for (const step of row.steps) {
      if ("key" in step) await taps.press(step.key, row.task);
      else await taps.click(page.getByRole(step.click.role, { name: step.click.name }), row.task);
    }
    if (row.expectVisible) await expect(page.getByText(row.expectVisible)).toBeVisible();
    await taps.expectAtMost(row.limit, row.task);
  });
}
