import { expect, test, type Page, type Request } from "@playwright/test";
import { watch } from "../support/guard";

/**
 * The starter's practice yard (/game3d?at=practice, #477 build step 1, #493): the test that proves the practice makes no
 * write (spec `docs/game/game3d-starter-level-spec-2026-11-22.md` section 11). Each later build step extends it to its beats.
 *
 * From the moment the yard has settled, it records every request the page sends and every key in the browser's storage,
 * plays the starter as far as it is built (beats 1 to 6, with one wrong pick at each check, #494, #495) by keyboard and then
 * by touch, and checks that:
 * - every request to the backend is a read (GET, HEAD or OPTIONS), and none carries the practice company's name;
 * - the only storage key added or changed is the starter's own (`aladdin.game3d.starter.v1`); the Guide and the round keys
 *   are untouched;
 * - no real panel opens in the yard, the courtyard's Towers panel never lists the made-up company, and the practice tag is
 *   on screen throughout the yard.
 *
 * Like the other 3D checks this runs on software WebGL in CI: it proves behaviour, not how the yard looks or feels.
 */

const STARTER_KEY = "aladdin.game3d.starter.v1";
const READS = new Set(["GET", "HEAD", "OPTIONS"]);

async function storage(page: Page): Promise<Record<string, string>> {
  return page.evaluate(() => {
    const out: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k !== null) out[k] = localStorage.getItem(k) ?? "";
    }
    return out;
  });
}

/** Opens the yard and waits until the page has stopped loading, so what happens next is the starter's doing alone. */
async function openYard(page: Page) {
  await page.goto("/game3d?at=practice");
  await expect(page.locator("canvas")).toHaveCount(1, { timeout: 60_000 });
  await expect(page).toHaveTitle(/Practice yard/);
  await expect(page.getByTestId("practice-tag")).toBeVisible();
  await page.waitForLoadState("networkidle");
}

/** Starts recording backend requests and returns what it recorded so far, whenever asked. */
function recordApi(page: Page): () => { method: string; url: string; body: string }[] {
  const seen: { method: string; url: string; body: string }[] = [];
  page.on("request", (r: Request) => {
    if (!r.url().includes("/api/")) return;
    seen.push({ method: r.method(), url: r.url(), body: r.postData() ?? "" });
  });
  return () => seen;
}

type Run = { beat: string; picks: Record<string, unknown>; storm?: string; carried?: [string, string] };
const AFTER_PICK: Run = { beat: "walls", picks: { company: "pip" } };

async function assertNoWrite(page: Page, before: Record<string, string>, api: () => { method: string; url: string; body: string }[], run: Run = AFTER_PICK) {
  for (const r of api()) {
    expect(READS.has(r.method), `${r.method} ${r.url}`).toBe(true);
    expect(`${r.url} ${r.body}`, r.url).not.toMatch(/Pip|practice/i);
  }
  const after = await storage(page);
  const changed = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter((k) => before[k] !== after[k]);
  expect(changed).toEqual([STARTER_KEY]);
  expect(after["aladdin.game3d.guide.v1"]).toBe(before["aladdin.game3d.guide.v1"]);
  expect(after["aladdin.game3d.round.v1"]).toBe(before["aladdin.game3d.round.v1"]);
  expect(JSON.parse(after[STARTER_KEY]).run).toEqual(run);
}

/**
 * After a miss the card ignores picks for SETTLE_MS (0.4 s, `checkCardLogic.ts`), so a double tap cannot land. A player's
 * next pick comes later than that; the test waits it out too, so each pick below lands, or is ignored, for its own reason.
 */
async function settle(page: Page) {
  await page.waitForTimeout(500);
}

/**
 * Every result plate, recorded the moment it appears (#563). A plate is up for 3.5 s, and on a software-GL CI runner a
 * polling assertion can miss the whole window (#560 and #561's CI: the price plate, then the "Pin your why" strip under the
 * storm plate). A MutationObserver set up before the page loads keeps each plate's label and text, so the check reads the
 * record, however slow the runner. Recorded: the result plates (a `section` with an `aria-label` and no `role`; the check cards
 * are `role="dialog"`) and the storm's short notes ("Storm coming" 1 s, "Prices fell 30%", the fridge plate), under the label
 * "note". Test-only: the page is not changed.
 */
function recordPlates() {
  const w = window as unknown as { __plates?: { label: string; text: string }[] };
  w.__plates = [];
  const PLATE = 'section[aria-label]:not([role]), [data-testid="starter-note"]';
  const keep = (el: Element) => {
    if (!el.matches(PLATE)) return;
    const label = el.matches('[data-testid="starter-note"]') ? "note" : (el.getAttribute("aria-label") ?? "");
    w.__plates!.push({ label, text: el.textContent ?? "" });
  };
  new MutationObserver((changes) => {
    for (const c of changes) {
      // A plate whose text changed in place (the same element reused for a new line) is recorded again.
      const at = c.target instanceof Element ? c.target : c.target.parentElement;
      const host = at?.closest(PLATE);
      if (host) keep(host);
      for (const n of c.addedNodes) {
        if (!(n instanceof Element) || n === host) continue;
        keep(n);
        n.querySelectorAll(PLATE).forEach(keep);
      }
    }
  }).observe(document, { childList: true, subtree: true, characterData: true });
}
test.beforeEach(async ({ page }) => {
  await page.addInitScript(recordPlates);
});

const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * A recorded plate with this label whose text matches. Matched in order, per label: each check uses the first match after
 * the last one matched under that label, so a plate from an earlier beat ("Storms" in both storms) never answers for a later.
 */
async function expectRecorded(page: Page, label: string, source: string, message: string) {
  await expect
    .poll(
      () =>
        page.evaluate(
          ({ label, source }) => {
            const w = window as unknown as { __plates?: { label: string; text: string }[]; __platesSeen?: Record<string, number> };
            const list = w.__plates ?? [];
            const seen = (w.__platesSeen ??= {});
            const re = new RegExp(source);
            for (let i = seen[label] ?? 0; i < list.length; i++) {
              if (list[i].label === label && re.test(list[i].text.replace(/\s+/g, " ").trim())) {
                seen[label] = i + 1;
                return true;
              }
            }
            return false;
          },
          { label, source },
        ),
      { message, timeout: 30_000 },
    )
    .toBe(true);
}

/** A result plate showed with this result line, then (if given) the line said on it, then its page line. */
async function expectResult(page: Page, label: string, result: string, pageLine: string, said?: string) {
  const middle = said ? `[\\s\\S]*${esc(said)}` : "";
  await expectRecorded(page, label, `^${esc(result)}${middle}[\\s\\S]*${esc(pageLine)}$`, `a "${label}" plate: ${result} … ${pageLine}`);
}

/** One of the storm's short notes showed with exactly this text ("Storm coming" is up for 1 s). */
async function expectNote(page: Page, text: string) {
  await expectRecorded(page, "note", `^${esc(text)}$`, `the note "${text}"`);
}

/**
 * Beats 3 and 4 (#494) by keyboard: each card opens by itself, one wrong pick shows the hint and takes that choice off the
 * card, then the right one (now key 1) gives the result and the new page. The keys are the visible choices' numbers.
 */
async function playChecksByKeyboard(page: Page) {
  const walls = page.getByRole("dialog", { name: "Knock on the walls. Which walls?" });
  await expect(walls).toBeVisible({ timeout: 30_000 });
  // Focus lands on the speaker's line, not on a choice (#495): Enter alone picks nothing.
  await expect(walls.getByText("Strong walls: it makes money and owes little.")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(walls).toBeVisible();
  await expect(walls.getByRole("button")).toHaveCount(4); // Close and the three choices: nothing was picked
  // Timber (key 1) is wrong. Marlie's hint replaces the taught line and Timber's slot goes blank; the others keep their keys.
  await page.keyboard.press("1");
  await expect(walls).toContainText("Look again. It owes 5. Last year it made 10.");
  await expect(walls.getByRole("button", { name: /Timber/ })).toHaveCount(0);
  await expect(walls.getByRole("button")).toHaveCount(3); // Close, Granite, Rotted: Timber's slot stays, blank
  // The slots do not move: once the card has settled, pressing 1 again picks nothing (the blank slot), so "1, 1" cannot win.
  await settle(page);
  await page.keyboard.press("1");
  await expect(walls).toBeVisible();
  await expect(walls).toContainText("Look again.");
  // While the card is open the page's own hotkeys stay quiet.
  await page.keyboard.press("t");
  await expect(page.getByRole("complementary", { name: "Your towers in words" })).toHaveCount(0);
  await page.keyboard.press("2"); // Granite, still in slot 2
  await expect(walls).toHaveCount(0);
  await expectResult(page, "Walls", "Granite walls. One year's money pays its debt.", "New page: Walls");

  const moat = page.getByRole("dialog", { name: "What stops others copying Pip's?" });
  await expect(moat).toBeVisible({ timeout: 30_000 });
  await expect(moat.getByText("A moat is what stops others copying it.")).toBeFocused();
  await page.keyboard.press("2"); // Cheapest lemonade this week: wrong
  await expect(moat).toContainText("Anyone can cut prices tomorrow.");
  await settle(page);
  await page.keyboard.press("3"); // Gran's secret recipe, still in slot 3
  await expect(moat).toHaveCount(0);
  await expectResult(page, "Moat", "Narrow moat. A recipe is hard to copy.", "New page: Moat");
}

/**
 * Beats 5 and 6 (#495) by keyboard. The price card opens by itself after the moat's result; one wrong pick, then the right one
 * (slot 2). Then the storm comes on its own: "Storm coming", then the card. One wrong pick, then the right one (slot 3).
 */
async function playPriceAndStormByKeyboard(page: Page) {
  const price = page.getByRole("dialog", { name: "Worth about 10. Price 7. How much room?" });
  await expect(price).toBeVisible({ timeout: 30_000 });
  // The card is ready once its speaker's line has focus (set with its keys, so a key pressed before then could be lost).
  await expect(price.getByText("Worth 10, price 7. That gap is room to be wrong.")).toBeFocused();
  // The right answer is in slot 1 here (the gauge's own order), so no fixed key pattern wins every card.
  await page.keyboard.press("2"); // Some room: wrong
  await expect(price).toContainText("Weigh it again. Even the low guess is 8.");
  await settle(page);
  await page.keyboard.press("1"); // Lots of room, still in slot 1
  await expect(price).toHaveCount(0);
  await expectResult(page, "Room to be wrong", "Lots of room. Even a low guess beats the price.", "New page: Room to be wrong");

  // The storm is not on top of beat 5: its plate first, then the card, with no tap.
  await expectNote(page, "Storm coming");
  const storm = page.getByRole("dialog", { name: "Storm! Prices fell 30%. What changed?" });
  await expect(storm).toBeVisible({ timeout: 30_000 });
  await expect(storm.getByText("Look at the cards, then the price.")).toBeFocused();
  await page.keyboard.press("2"); // It owes more now: wrong
  await expect(storm).toContainText("Still owes 5. Look again.");
  await settle(page);
  await page.keyboard.press("3"); // Only the price
  await expect(storm).toHaveCount(0);
  await expectResult(page, "Storms", "Only the price. Walls and moat held.", "New page: Storms", "If it owed more, that would be news.");
}

const AFTER_CHECKS: Run = {
  beat: "why",
  picks: { company: "pip", walls: ["timber", "granite"], moat: ["cheap", "recipe"], price: ["some", "lots"], storm: ["owes", "price"] },
};

/**
 * Beat 7 (#496) by keyboard: the why card opens by itself after the storm's result, one row of chips at a time, focus on
 * Barren's line (row 2: the half-written sheet). One chip per row; the second pins the sheet. Then the result plate with its page line.
 */
async function pinWhyByKeyboard(page: Page, chips: [string, string], pageLine: string) {
  const row1 = page.getByRole("dialog", { name: "Why I own it" });
  await expect(row1).toBeVisible({ timeout: 30_000 });
  await expect(row1.getByText("Write why you own it, and what proves you wrong.")).toBeFocused();
  await page.keyboard.press(chips[0]);
  const row2 = page.getByRole("dialog", { name: "I'm wrong if" });
  await expect(row2).toBeVisible();
  // Row 2's header is the half-written sheet: the why just picked, so the "wrong if" is chosen beside it.
  await expect(row2.getByText(/^Your why: .+\.$/)).toBeFocused();
  await page.keyboard.press(chips[1]);
  await expect(row2).toHaveCount(0);
  await expectResult(page, "Write it down", "Pinned on the door. The flag is up.", pageLine);
}

/** Beats 3 to 5 with the right answer at once (a second run: the lesson is the storm). */
async function playToStormByKeyboard(page: Page) {
  for (const [name, line, key] of [
    ["Knock on the walls. Which walls?", "Strong walls: it makes money and owes little.", "2"],
    ["What stops others copying Pip's?", "A moat is what stops others copying it.", "3"],
    ["Worth about 10. Price 7. How much room?", "Worth 10, price 7. That gap is room to be wrong.", "1"],
  ] as const) {
    const card = page.getByRole("dialog", { name });
    await expect(card).toBeVisible({ timeout: 30_000 });
    await expect(card.getByText(line)).toBeFocused();
    await page.keyboard.press(key);
    await expect(card).toHaveCount(0);
  }
}

/**
 * The end of a full run, then "Play again" with the fridge storm (#549): the why from run 1 ("It starts owing a lot") is
 * carried in, the bell rings, "Look again" takes the sheet down and a fresh why is pinned. No banner the second time.
 */
const AFTER_PLAY_AGAIN: Run = {
  beat: "end",
  picks: { company: "pip", walls: ["granite"], moat: ["recipe"], price: ["lots"], storm: ["price", "owes"], look: ["again"], why: ["price", "owing"] },
  storm: "fridge",
  carried: ["money", "owing"],
};

test.describe("practice yard: the whole starter and Play again make no write", () => {
  test("keyboard: every beat with one miss at each check, the end, Play again with your why and the bell; the Book is full outside", async ({ page }) => {
    // Two runs, a walk out and the courtyard's load on CI's software WebGL take about three minutes.
    test.setTimeout(420_000);
    const problems = watch(page);
    await openYard(page);
    const before = await storage(page);
    const api = recordApi(page);

    // Beat 1: no tap. The arrival plate goes and Sal's card opens by itself, with focus on the one company.
    const card = page.getByRole("dialog", { name: "Sal's counter (practice)" });
    await expect(card).toBeVisible({ timeout: 60_000 });
    await expect(card.getByRole("button", { name: /Pip's Lemonade/ })).toBeFocused();
    // While the card is open the page's own hotkeys stay quiet.
    await page.keyboard.press("t");
    await expect(page.getByRole("complementary", { name: "Your towers in words" })).toHaveCount(0);

    // Beat 2: one key.
    await page.keyboard.press("1");
    await expect(card).toHaveCount(0);
    await expect(page.getByText("Knock on the walls", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("A share is a small piece of a business. This piece is yours.").first()).toBeVisible();

    // The yard's own Plain view, not the flat Fortress: the company is looked at, the rest is not yet.
    await page.getByRole("button", { name: /Plain view/ }).click();
    const plain = page.getByRole("complementary", { name: "Practice yard, plain" });
    await expect(plain).toContainText("Pip's Lemonade: a lemonade stand by the park");
    await expect(plain).toContainText("Not looked at yet");
    await expect(plain).not.toContainText("Half of one year: granite.");
    await plain.getByRole("button", { name: "Close" }).click();

    // Beats 3 to 6, each with one wrong pick.
    await playChecksByKeyboard(page);
    await playPriceAndStormByKeyboard(page);
    // The run has reached the why beat. (The "Pin your why" strip shows only while the storm's 3.5 s plate is up, then the why
    // card opens and the strip steps aside, so on a slow runner the strip itself can be gone before it is checked, #563.)
    await expect.poll(async () => JSON.parse((await storage(page))[STARTER_KEY]).run.beat).toBe("why");
    await page.getByRole("button", { name: /Plain view/ }).click();
    await expect(plain).toContainText("Owes 5. Made 10 last year. Half of one year: granite.");
    await expect(plain).toContainText("Narrow. Gran's secret recipe is hard to copy, not impossible.");
    await expect(plain).toContainText("3 coins on 10 (30%). Lots of room.");
    await expect(plain).toContainText("Every price fell 30%: 4.9 coins. Still made 10, still owes 5.");
    await plain.getByRole("button", { name: "Close" }).click();
    await assertNoWrite(page, before, api, AFTER_CHECKS);

    // Beat 7 (#496): pin the why, two keys ("It makes money every year", wrong if "It starts owing a lot"). All five pages:
    // the banner and the cheer, then Barren and the two buttons.
    await pinWhyByKeyboard(page, ["1", "2"], "New page: Write it down");
    const end = page.getByTestId("starter-end");
    await expect(end).toBeVisible({ timeout: 30_000 });
    await expect(end).toContainText("You can read a tower now. Next, real ones.");
    await expect(end.getByRole("button", { name: "Bring your real fortress" })).toBeFocused();
    let saved = JSON.parse((await storage(page))[STARTER_KEY]);
    expect(saved.finished).toBe(true);
    expect(saved.banner).toBe("now");
    expect([...saved.pages].sort()).toEqual(["moat", "room", "storms", "walls", "why"]);

    // Play again: back at Sal's counter, the Book and the why kept. The fridge storm: it broke, owes 15, brick walls.
    await end.getByRole("button", { name: "Play again" }).click();
    await expect(card).toBeVisible({ timeout: 30_000 });
    await page.keyboard.press("1");
    await playToStormByKeyboard(page);
    await expectNote(page, "The fridge broke. Pip's borrowed 10 coins.");
    const storm2 = page.getByRole("dialog", { name: "Storm! Prices fell 30%. What changed?" });
    await expect(storm2).toBeVisible({ timeout: 30_000 });
    await expect(storm2.getByText("Look at the cards, then the price.")).toBeFocused();
    await page.keyboard.press("3"); // Only the price: wrong this time
    await expect(storm2).toContainText("Owes 15 now. Look again.");
    await settle(page);
    await page.keyboard.press("2"); // It owes more now
    await expect(storm2).toHaveCount(0);
    await expectResult(page, "Storms", "It owes more now. The walls cracked.", "Already in your book.");
    // #549: "Check your why" reads run 1's "wrong if" back. Owing more is what it named, so Look again is right, and only
    // then does the bell ring (it is the reveal, never a clue), before the result plate.
    const look = page.getByRole("dialog", { name: "Check your why" });
    await expect(look).toBeVisible({ timeout: 30_000 });
    await expect(look.getByText("Wrong if: It starts owing a lot. Did that happen?")).toBeFocused();
    await page.keyboard.press("1"); // Look again
    await expect(look).toHaveCount(0);
    await expectNote(page, "Ding! What proves you wrong just happened.");
    await expectResult(page, "Check your why", "Sheet down. Write a fresh why.", "New page: Check your why", "Write it, wait, look again.");
    await pinWhyByKeyboard(page, ["3", "2"], "Already in your book.");
    await expect(end).toBeVisible({ timeout: 30_000 });
    await page.getByRole("button", { name: /Plain view/ }).click();
    await expect(plain).toContainText("Brick. Owes 15. Made 10 last year.");
    await expect(plain).toContainText("Every price fell 30%: 4.9 coins. Borrowed 10, so it owes 15.");
    await expect(plain).toContainText("Low 7, middle 9, high 11 coins.");
    await expect(plain).toContainText("Rang: the storm was your wrong if.");
    await expect(plain).toContainText("Why: Price below worth. Wrong if: It starts owing a lot.");
    await plain.getByRole("button", { name: "Close" }).click();
    saved = JSON.parse((await storage(page))[STARTER_KEY]);
    expect(saved.banner).toBe("done");

    // No real panel opens in the yard: T does nothing there, and the toolbar has no Towers or Quests tool.
    await page.keyboard.press("t");
    await expect(page.getByRole("complementary", { name: "Your towers in words" })).toHaveCount(0);
    await page.keyboard.press("q");
    await expect(page.getByRole("complementary", { name: "Quest log" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Towers/ })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Quests/ })).toHaveCount(0);
    await expect(page.getByTestId("practice-tag")).toBeVisible();

    await assertNoWrite(page, before, api, AFTER_PLAY_AGAIN);
    expect(JSON.parse((await storage(page))[STARTER_KEY]).pages).toEqual(["walls", "moat", "room", "storms", "why", "check"]);

    // The made-up company never reaches a real list: walk out and read the courtyard's Towers panel.
    await page.keyboard.press("b");
    await expect(page).toHaveTitle(/3D courtyard/);
    await page.keyboard.press("t");
    const towers = page.getByRole("complementary", { name: "Your towers in words" });
    await expect(towers).toBeVisible();
    await expect(towers).not.toContainText("Pip");
    await page.keyboard.press("t");

    // Outside the yard the Book is the first Quests card: all five pages learned, and no count anywhere.
    const quests = page.getByRole("complementary", { name: "Quest log" });
    // The sample fortress may already have opened the Quests panel by itself; Q would then shut it.
    if (!(await quests.isVisible())) await page.keyboard.press("q");
    await quests.getByRole("button", { name: "Read the Book" }).click();
    const book = page.getByRole("dialog", { name: "Book of Wisdom" });
    await expect(book).toBeVisible();
    const page_ = (title: string) => book.getByRole("listitem").filter({ has: page.getByRole("heading", { name: new RegExp(`^${title}`) }) });
    await expect(page_("Walls")).toContainText("Strong walls: it makes money and owes little.");
    await expect(page_("Moat")).toContainText("A moat is what stops others copying it.");
    await expect(page_("Room to be wrong")).toContainText("That gap is room to be wrong.");
    await expect(page_("Storms")).toContainText("The price fell. The business did not.");
    await expect(page_("Write it down")).toContainText("Write why you own it, and what proves you wrong.");
    await expect(page_("Check your why")).toContainText("When what proves you wrong happens, look again.");
    await expect(book).not.toContainText(/\d+\s*of\s*\d+/);
    await page.keyboard.press("Escape");
    await expect(book).toHaveCount(0);
    // Opening the Book put the Quests panel away, so two panels never stack; Escape leaves the courtyard clear.
    await expect(quests).toHaveCount(0);
    await problems.assertNone();
  });

  test.describe("touch", () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

    test("taps only: reopen each card from the goal strip; two misses at the moat keep its page locked", async ({ page }) => {
      // Six beats by touch on CI's software WebGL take about 100 s.
      test.setTimeout(240_000);
      const problems = watch(page);
      await openYard(page);
      const before = await storage(page);
      const api = recordApi(page);

      const card = page.getByRole("dialog", { name: "Sal's counter (practice)" });
      await expect(card).toBeVisible({ timeout: 60_000 });
      // A phone cannot walk back to the counter yet (#485): after closing the card, the goal strip brings it back.
      await card.getByRole("button", { name: "Close" }).tap();
      await expect(card).toHaveCount(0);
      await page.getByRole("button", { name: "Open Sal's counter" }).tap();
      await expect(card).toBeVisible();
      await card.getByRole("button", { name: /Pip's Lemonade/ }).tap();
      await expect(card).toHaveCount(0);
      await expect(page.getByText("Knock on the walls", { exact: true }).first()).toBeVisible();
      await expect(page.getByTestId("practice-tag")).toBeVisible();

      // Beat 3 by taps: put the card away, the goal strip brings it back (a phone cannot walk to the tower yet, #485).
      const walls = page.getByRole("dialog", { name: "Knock on the walls. Which walls?" });
      await expect(walls).toBeVisible({ timeout: 30_000 });
      await walls.getByRole("button", { name: "Close" }).tap();
      await expect(walls).toHaveCount(0);
      await page.getByRole("button", { name: "Knock on the walls" }).tap();
      await walls.getByRole("button", { name: /Rotted/ }).tap();
      await expect(walls).toContainText("Look again.");
      await settle(page);
      await walls.getByRole("button", { name: /Granite/ }).tap();
      await expectResult(page, "Walls", "Granite walls. One year's money pays its debt.", "New page: Walls");

      // Beat 4 by taps: two misses show the answer, fill the moat anyway, and keep the page locked.
      const moat = page.getByRole("dialog", { name: "What stops others copying Pip's?" });
      await expect(moat).toBeVisible({ timeout: 30_000 });
      await moat.getByRole("button", { name: /shiny new sign/ }).tap();
      await expect(moat).toContainText("Anyone can paint a sign.");
      await settle(page);
      await moat.getByRole("button", { name: /Cheapest lemonade/ }).tap();
      await expect(moat).toHaveCount(0);
      await expectResult(page, "Moat", "Narrow moat. A recipe is hard to copy.", "Play again to earn this page.");

      // Beat 5 by taps (#495): put the card away, the goal strip brings it back; one miss, then the right one.
      const price = page.getByRole("dialog", { name: "Worth about 10. Price 7. How much room?" });
      await expect(price).toBeVisible({ timeout: 30_000 });
      await price.getByRole("button", { name: "Close" }).tap();
      await expect(price).toHaveCount(0);
      await page.getByRole("button", { name: "Weigh the price" }).tap();
      await price.getByRole("button", { name: /No room/ }).tap();
      await expect(price).toContainText("Weigh it again.");
      await settle(page);
      await price.getByRole("button", { name: /Lots of room/ }).tap();
      await expectResult(page, "Room to be wrong", "Lots of room. Even a low guess beats the price.", "New page: Room to be wrong");

      // Beat 6 by one tap: 0 to start (it comes on its own), 1 to answer.
      const storm = page.getByRole("dialog", { name: "Storm! Prices fell 30%. What changed?" });
      await expect(storm).toBeVisible({ timeout: 30_000 });
      await storm.getByRole("button", { name: /Only the price/ }).tap();
      await expectResult(page, "Storms", "Only the price. Walls and moat held.", "New page: Storms");
      await expect(page.getByTestId("practice-tag")).toBeVisible();

      // Beat 7 by two taps (#496). Beat 8 by sight: the Moat page is still locked, so no banner and no cheer; Barren says to
      // play again to fill the book.
      const why1 = page.getByRole("dialog", { name: "Why I own it" });
      await expect(why1).toBeVisible({ timeout: 30_000 });
      await why1.getByRole("button", { name: /Price below worth/ }).tap();
      await page.getByRole("dialog", { name: "I'm wrong if" }).getByRole("button", { name: /Customers stop coming/ }).tap();
      await expectResult(page, "Write it down", "Pinned on the door. The flag is up.", "New page: Write it down");
      const end = page.getByTestId("starter-end");
      await expect(end).toContainText("Play again to fill your book.", { timeout: 30_000 });
      await expect(end.getByRole("button", { name: "Play again" })).toBeVisible();

      await assertNoWrite(page, before, api, {
        beat: "end",
        picks: { company: "pip", walls: ["rotted", "granite"], moat: ["sign", "cheap"], price: ["none", "lots"], storm: ["price"], why: ["price", "customers"] },
      });
      const saved = JSON.parse((await storage(page))[STARTER_KEY]);
      expect(saved.pages).toEqual(["walls", "room", "storms", "why"]);
      expect(saved.finished).toBe(true);
      expect(saved.banner).toBeUndefined();
      await problems.assertNone();
    });
  });

  test("a reload keeps the tower, opens the walls card, not Sal's", async ({ page }) => {
    const problems = watch(page);
    await openYard(page);
    await expect(page.getByRole("dialog", { name: "Sal's counter (practice)" })).toBeVisible({ timeout: 60_000 });
    await page.keyboard.press("1");
    await expect(page.getByText("Knock on the walls", { exact: true }).first()).toBeVisible();
    await openYard(page);
    // The tower still stands and the walls card opens by itself (its title carries the goal, so the strip steps aside).
    await expect(page.getByRole("dialog", { name: "Knock on the walls. Which walls?" })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole("dialog", { name: "Sal's counter (practice)" })).toHaveCount(0);
    await page.keyboard.press("Escape");
    // B walks back out to the courtyard, like every other place.
    await page.keyboard.press("b");
    await expect(page).toHaveURL((u) => u.search === "");
    await expect(page).toHaveTitle(/3D courtyard/);
    await problems.assertNone();
  });

  // #495: under reduced motion the tower does not shake; a plate says what the storm did instead. A reload into the storm
  // skips "Storm coming" (the price has already fallen) and opens the card straight away.
  test("storm under reduced motion says 'Prices fell 30%'; a reload into the storm opens its card at once", async ({ page }) => {
    test.setTimeout(180_000);
    const problems = watch(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    // Start at the price card: the earlier beats are played above. Seeded once, so the reload below keeps what was played.
    await page.addInitScript((key) => {
      if (sessionStorage.getItem("seeded")) return;
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem(key, JSON.stringify({ pages: [], finished: false, skipped: false, run: { beat: "price", picks: { company: "pip", walls: ["granite"], moat: ["recipe"] } } }));
    }, STARTER_KEY);
    await openYard(page);
    const price = page.getByRole("dialog", { name: "Worth about 10. Price 7. How much room?" });
    await expect(price).toBeVisible({ timeout: 30_000 });
    await expect(price.getByText("Worth 10, price 7. That gap is room to be wrong.")).toBeFocused();
    await page.keyboard.press("1"); // Lots of room
    await expectNote(page, "Storm coming");
    await expectNote(page, "Prices fell 30%");
    const storm = page.getByRole("dialog", { name: "Storm! Prices fell 30%. What changed?" });
    await expect(storm).toBeVisible({ timeout: 30_000 });

    await openYard(page);
    await expect(storm).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId("starter-note")).toHaveCount(0);
    await problems.assertNone();
  });

  // #549: the third storm is a rainy summer. With a carried "wrong if" that it does not name, the bell stays quiet and "It
  // still stands" is right: the page is earned, the sheet stays and the run ends. Reduced motion: no swing, no fall.
  test("rainy summer with a quiet bell: It still stands keeps the why and earns the page", async ({ page }) => {
    test.setTimeout(180_000);
    const problems = watch(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript((key) => {
      if (sessionStorage.getItem("seeded")) return;
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem(
        key,
        JSON.stringify({
          pages: ["walls", "moat", "room", "storms", "why"],
          finished: true,
          skipped: false,
          banner: "done",
          run: { beat: "price", storm: "rainy", carried: ["recipe", "copied"], picks: { company: "pip", walls: ["granite"], moat: ["recipe"] } },
        }),
      );
    }, STARTER_KEY);
    await openYard(page);
    const price = page.getByRole("dialog", { name: "Worth about 10. Price 7. How much room?" });
    await expect(price).toBeVisible({ timeout: 30_000 });
    await expect(price.getByText("Worth 10, price 7. That gap is room to be wrong.")).toBeFocused();
    await page.keyboard.press("1"); // Lots of room
    await expectNote(page, "Rain all summer. Pip's made 4 coins, not 10.");
    const storm = page.getByRole("dialog", { name: "Storm! Prices fell 30%. What changed?" });
    await expect(storm).toBeVisible({ timeout: 30_000 });
    await expect(storm.getByText("Look at the cards, then the price.")).toBeFocused();
    // In the rain the first choice reads "It made less this year": rain did not change the lemonade.
    await expect(storm.getByRole("button", { name: /It made less this year/ })).toBeVisible();
    await expect(storm).not.toContainText("The lemonade got worse");
    await page.keyboard.press("3"); // Only the price: wrong in the rain
    await expect(storm).toContainText("Made 4, not 10. Look again.");
    await settle(page);
    await page.keyboard.press("1"); // It made less this year
    await expectResult(page, "Storms", "Rain kept customers away. The walls cracked.", "Already in your book.", "Fewer customers is news.");
    // "Someone copies the recipe" is not what rain does: no bell, straight to the card.
    const look = page.getByRole("dialog", { name: "Check your why" });
    await expect(look).toBeVisible({ timeout: 30_000 });
    await expect(look.getByText("Wrong if: Someone copies the recipe. Did that happen?")).toBeFocused();
    const notes = await page.evaluate(() => ((window as unknown as { __plates?: { label: string; text: string }[] }).__plates ?? []).filter((p) => p.label === "note").map((p) => p.text));
    expect(notes).not.toContain("Ding! What proves you wrong just happened.");
    await page.keyboard.press("2"); // It still stands
    await expectResult(page, "Check your why", "Your why still stands.", "New page: Check your why", "Check it after the next storm.");
    const end = page.getByTestId("starter-end");
    await expect(end).toBeVisible({ timeout: 30_000 });
    await page.getByRole("button", { name: /Plain view/ }).click();
    const plain = page.getByRole("complementary", { name: "Practice yard, plain" });
    await expect(plain).toContainText("Year 1: 6 coins. Year 2: 8. Year 3: 4.");
    await expect(plain).toContainText("Brick. Owes 5. Made 4 last year. More than one year: brick.");
    await expect(plain).toContainText("Every price fell 30%: 4.9 coins. Rain all summer: made 4.");
    await expect(plain).toContainText("Quiet: the storm was not your wrong if.");
    await expect(plain).toContainText("Why: People love the recipe. Wrong if: Someone copies the recipe.");
    const saved = JSON.parse((await storage(page))[STARTER_KEY]);
    expect(saved.pages).toEqual(["walls", "moat", "room", "storms", "why", "check"]);
    expect(saved.run).toMatchObject({ beat: "end", storm: "rainy", picks: { look: ["stands"], why: ["recipe", "copied"] } });
    await problems.assertNone();
  });

  // #547: the second storm's fridge plate stays up until its card opens (3 s, no tap added), with no fall under reduced
  // motion. A reload into the second storm shows the plate again before the card, since the plate says why the debt grew.
  test("second storm: the fridge plate holds until the card opens, also on a reload", async ({ page }) => {
    test.setTimeout(180_000);
    const problems = watch(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript((key) => {
      if (sessionStorage.getItem("seeded")) return;
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem(
        key,
        JSON.stringify({ pages: [], finished: true, skipped: false, run: { beat: "price", second: true, picks: { company: "pip", walls: ["granite"], moat: ["recipe"] } } }),
      );
    }, STARTER_KEY);
    // Record when the plate comes and goes and when the storm card opens, in the page itself: a check by polling after a fixed
    // wait raced the plate's 3 s on a slow machine (#563).
    await page.addInitScript(() => {
      const w = window as unknown as { __notes?: { text: string; at: number; gone?: number; motion: string }[]; __cardAt?: number };
      w.__notes = [];
      const NOTE = '[data-testid="starter-note"]';
      const CARD = '[role="dialog"][aria-label^="Storm!"]';
      const find = (n: Element, sel: string) => (n.matches(sel) ? n : n.querySelector(sel));
      new MutationObserver((changes) => {
        const now = performance.now();
        for (const c of changes) {
          for (const n of c.removedNodes) {
            if (!(n instanceof Element) || !find(n, NOTE)) continue;
            const open = w.__notes!.find((x) => x.gone === undefined);
            if (open) open.gone = now;
          }
          for (const n of c.addedNodes) {
            if (!(n instanceof Element)) continue;
            const note = find(n, NOTE);
            if (note) w.__notes!.push({ text: note.textContent ?? "", at: now, motion: getComputedStyle(note).animationName });
            if (find(n, CARD) && w.__cardAt === undefined) w.__cardAt = now;
          }
        }
      }).observe(document, { childList: true, subtree: true });
    });
    const fridge = "The fridge broke. Pip's borrowed 10 coins.";
    const storm = page.getByRole("dialog", { name: "Storm! Prices fell 30%. What changed?" });
    /** The fridge plate as recorded in this load: when it came, when it went, its animation, and when the storm card opened. */
    const fridgeRecord = () =>
      page.evaluate((text) => {
        const w = window as unknown as { __notes?: { text: string; at: number; gone?: number; motion: string }[]; __cardAt?: number };
        const n = (w.__notes ?? []).find((x) => x.text === text);
        return n ? { upMs: n.gone === undefined ? null : n.gone - n.at, motion: n.motion, cardAfterMs: w.__cardAt === undefined ? null : w.__cardAt - n.at } : null;
      }, fridge);
    /** The plate stayed up at least 2 s (the old fall was 1.4 s), with no animation, and the card opened only as it went. */
    const expectFridgeHeld = async () => {
      await expect(storm).toBeVisible({ timeout: 30_000 });
      await expect(page.getByTestId("starter-note")).toHaveCount(0);
      const r = await fridgeRecord();
      expect(r, "the fridge plate showed").not.toBeNull();
      expect(r!.motion, "reduced motion: no fade or slide").toBe("none");
      expect(r!.upMs, "the plate stayed up at least 2 s").toBeGreaterThanOrEqual(2_000);
      expect(r!.cardAfterMs, "the card opened only once the plate went").toBeGreaterThanOrEqual(r!.upMs!);
    };

    await openYard(page);
    const price = page.getByRole("dialog", { name: "Worth about 10. Price 7. How much room?" });
    await expect(price).toBeVisible({ timeout: 30_000 });
    await page.keyboard.press("1"); // Lots of room
    await expectFridgeHeld();

    // A reload into the second storm shows the plate again before the card.
    await openYard(page);
    await expectFridgeHeld();
    await problems.assertNone();
  });
});
