# 02 Player experience: onboarding, controls, HUD, words, access, place quality

Owner: Player Experience Lead. Written 2026-12-02 against Aladdin `main` at `aecf98a`. Every path below was opened in this
session unless it says "not checked". Counts are from `grep`/`ls` runs on that tree. Nothing here was seen in a browser.

Standard this folder feeds: `template/dot-claude/standards/player-experience.md`.
Extra file: `words-catalogue.md` (the case against Rule 3 for UI copy, and the catalogue that replaces it).

## 1. Answer first

1. Mr Market is only the 3D world, so the world is the whole interface. One path in, one HUD, one words catalogue, one standard.
2. Biggest change: there is no flat app behind the world. "Where to?" becomes a map of places, and every place carries its own Plain view.
3. A newcomer lands in the practice yard with 0 taps and acts with 1 tap. That part of Aladdin works; keep it and delete the four older tutorials stacked around it.
4. UI words live in one catalogue per place, edited in place, guarded by a text snapshot and voice tests. Rule 3 stays for LLM prompts, schemas and rules whose output is stored.
5. "Does it look like a game?" is the wrong test when nothing else exists. The new test: can you read the place, and do its task, without the panels?

## 2. What exists today

### The newcomer's path (counted from code and spec, not measured in a browser)

| Step | What happens | Taps (key / touch) | Source |
|---|---|---|---|
| Cold load, new browser, bare `/game3d` | Opens the practice yard. Any `?at=` link wins. | 0 | `frontend/src/game3d/starterGateV1.ts` (`opensInYard`); `frontend/e2e/regression/gate.spec.ts:31` |
| Arrival | Two lines from Barren and Marlie on a plate, up to 8 s | 0 | `starterPlanV1.ts:126` (`ARRIVAL_MS = 8000`) |
| First useful act | Sal's card opens by itself; pick Pip's Lemonade | 1 | spec `docs/game/game3d-starter-level-spec-2026-11-22.md:147` |
| Beats 3 to 6 | Walls, moat, weigh, storm: one check card each | 1 each | spec table, lines 113-124 |
| Beat 7 | Pin your why: two chips | 2 | same |
| Beat 8 | Banner, Book, a final choice | 0 + 1 | same |
| Whole practice | "7 taps plus the final choice" | planned | spec line 124 |
| Hand-over | "Bring your real fortress" goes to your largest tower, or Sal's counter with no holdings | 1 | `handoverV1.ts`; `pages/Game3DPage.tsx:1030` |

- The committed tests play every beat by keyboard and by taps (`practice.spec.ts:274`, `:412`), but no test asserts a tap total.
- On touch I could not tell from code whether a tap ends the 8 s arrival plate early: not checked.
- After the practice, Book pages unlock doors: Storms opens the drill post, "Write it down" the Hall of Records, "Room to be wrong" the Market Quarter. Town Hall, Weather Tower and Mint stay "Later" (`starterGateV2.ts`).
- A returning player's route, gate to Barren to Sal to the desk, was 3 holds and 5 taps on emulated touch (`docs/game/game3d-touch-controls-plan-2026-11-22.md`, "Build"; headless only).

### Ten systems teach "what next"

Loading line (`LoadingLine.tsx`), key hint for 3 visits (`hintLine.ts`, `HINT_VISITS = 3`), newcomer gate in two versions, practice yard (8 beats, 6 Book pages), First Steps (`guideQuests.ts`, `guideWordsV1-V3.ts`; kept for any browser that started it), two "real steps" (`starterGateV1.ts` `realSteps`), the hand-over and "Which walls?" card, quest diamonds (`QuestMarks.tsx`), advisor guide lines (`dialogueV8.ts`), and a Quest log with up to 8 card types (`QuestLog.tsx`: Book, round, First Steps, real steps, Standing, whys, look-back, drill). The 2026-11-22 review found six lists in one panel and "0 of 5 done" with step 3 ticked (`docs/game/game3d-review-starter-level-2026-11-22.md`, item 3).

### Controls and HUD

- **Keys:** W A S D or arrows, Shift run, Space jump, E act, Q quests, T towers, G "Where to?", M sound, H back to today, B back outside, P or F3 stats, Esc. Mouse: click to lock, wheel zoom (`movement.ts:113`, `hudPanels.ts:14`, `soundPlan.ts:13`, `Game3DPage.tsx:945`, `:1437-1492`).
- **B is a hidden key.** The "← Back outside" button does not show it, and the hint line does not list it (`hintLine.ts`, `Game3DPage.tsx` Back button).
- **Touch:** a floating compass stick, a wax seal with the prompt's verb, drag to look, pinch to zoom. Targets 44 px (`TouchControls.tsx`, `touchInput.ts`, `useTouchScreen.ts`).
- **E actions:** 31 kinds in one `acts` table (`Game3DPage.tsx:1198`) over one spot list (`near.ts`, `SPOTS`). Before #411 there were 27 separate "near" switches (`docs/game/game3d-one-list-camera-walls-2026-11-14.md`).
- **Prompt text is parsed.** `actionPromptLogic.ts` splits "Press E to ..." strings into key and verb; some prompts are literals in the page, others come from word files.
- **Toolbar** (`Toolbar.tsx`): Quests, Towers, Where to?, Sound, Swap hands (touch), Stats (`?debug`). Icons are emoji (📜 🏰 🪧), an anti-pattern in `.claude/standards/game-visual-identity.md` section 2.

### Noise and duplication found

1. **"Plain view" means two things in the Mint.** The top-left "← Plain view" leaves for the flat `/fortress`. The book in the room opens the Mint's own plain panel (`Game3DPage.tsx:1349-1355` and `:1834-1842`).
2. **"Where to?" is the old app's menu.** 24 flat routes from `parity3d.ts`, shown as framed pages (`WorldPanel.tsx`). The review called it "the app's menu, not a game map" (item 6).
3. **Touch words are keyed by desktop strings** (`touchWordsV2.ts`, `TOUCH_LINES`). A reworded desktop line silently loses its touch twin unless a test lists it.
4. **Prompts once disagreed with E:** up to 28 prompts of 12 kinds (`.claude/standards/game3d-standard.md` section 6). Fixed by the one list in #411.
5. **The key hint repeated the toolbar** and showed forever until C2 (`docs/game/game3d-c2-clear-the-screen-2026-11-12.md`).

### Words

- **73 word files** in `frontend/src/game3d/`: 64 `*WordsV*.ts`, 8 `dialogueV*.ts`, `voiceV2.ts`. 48 families, 3,511 lines. 14 more versioned rule files (`starterPlanV1-V5`, `starterGateV1-V2`, `practiceCompanyV1-V2`, and others): 87 in all.
- **6 word files have no importer outside tests:** `dialogueV3`, `pricePostWordsV1`, `recordsHallWordsV1`, `siegeFieldWordsV1`, `siegeYardWordsV1`, `worldWordsV1`.
- **Barren's lines pass through 7 files:** `dialogueV8` imports V7 and V6, V6 imports V5 and V4, down to V1.
- **Two live versions of one family:** `starterWordsV4` (9 importers) beside V5; `guideWordsV2` beside V3. `QuestLog.tsx` imports from 9 versioned word files.
- **No word version is ever stored.** Each `*_VERSION` constant is read only by its own file and tests (grep of `frontend/src`).
- **Enforcement is review only.** The Rule 3 hook covers `backend/prompts/` alone (`.claude/hooks/block_used_prompt_edit.py`).
- 12 test files assert "V(N-1) left as it was". 19 test files carry their own banned-word regex.
- The practice has the best word tests: 35 words per screen, a grown-up word list, no counts in the Book (`starterWordsV4.test.ts:11-48`). That grown-up list bans "mr market", the new app's name; the new voice test drops that ban (round 2).

### Access

- Reduced motion: `motionPref.ts` (read and subscribe), used in about 45 files.
- Screen reader: 25 live regions in 14 components; the canvas has a name (`Scene.tsx:519`; touch wording `touchWordsV2.ts`). #464 (a line at the Siege Field fingerpost) is open.
- Contrast: 4 pairs in `LABEL_PAIRS` (`gameTokens.ts:64`) and 3 in `SIGN_PAIRS` (`signTexture.ts:43`) are tested at 4.5:1. `mintPlateArt.ts:17` and `weatherPlateArt.ts:23` paint with their own inline `SOFT` ink, untested. I computed it: 7.47:1 on the plate, 5.78:1 on the fog plate. It passes by luck, not by test.
- Inline colours: 170 quoted hex literals in 42 non-test `game3d/` files outside `gameTokens.ts` (my grep). The 2026-11-01 audit counted 65 by its own method.
- Colour-blind: state is shape and word (`landCondition.ts`: "shape, lean and rubble, never colour"; `mintPlateArt.ts`, `weatherPlateArt.ts`).
- Phone text: #439 (Town Hall tags in a one-word column), #440 (Weather Tower banners clipped), #434 (Mint plates cut off in portrait). All found by eye, after merge.
- Word budgets (`lib/wordBudget.ts`) cover 2D pieces only. In 3D only the practice has a cap.

### Identity

- The ladder is 2D-first; the 3D standard translates it (`game3d-standard.md` section 1). `/game3d` scored 2 in the #537 review (touch plan doc).
- Plain views exist for 3 places: Mint, a holding's land, the yard (`MintPlainPanel.tsx`, `LandPlainPanel.tsx`, `PracticePlainPanel.tsx`). Everywhere else "Plain view" links to the flat `/fortress`, which Mr Market will not have.

## 3. Keep / Reuse / Rewrite / Scrap

Effort: S = a day or less, M = 2 to 3 days, L = 4 days or more, with agents.

| Item | Decision | Why | Source path(s) in Aladdin | Effort |
|---|---|---|---|---|
| Practice yard (Pip's Lemonade, 8 beats, check cards, Book) | Reuse with changes | The one onboarding that teaches by doing. Collapse V1-V5 rules into one file. | `game3d/practiceYardLogic.ts`, `starterPlanV5.ts` (+V1-V4 it imports), `PracticeYard.tsx`, `PracticeYardHud.tsx`, `StarterCheckCard.tsx`, `PracticeCounterCard.tsx`, `usePracticeYard.ts`, `e2e/regression/practice.spec.ts` | M |
| Newcomer gate (new or veteran from older keys) | Rewrite | A new app has no veterans. Keep only: bare URL opens the yard, a link wins, Skip is 1 tap. | `starterGateV1.ts`, `starterGateV2.ts`, `gate.spec.ts` | S |
| Book pages as keys to doors | Reuse with changes | It rewards knowing, which is the game's promise. | `starterGateV2.ts`, `BookOfWisdom.tsx`, `bookKeys.spec.ts` | S |
| First Steps guide | **Scrap** | Why have it? It only survives for browsers that started it before the yard. A second tutorial that competes with the first. | `guideQuests.ts`, `guideWordsV1-V3.ts`, `dialogueV7.ts` guide talk | S |
| Quest log with 8 card types | **Rewrite** | Why a list? A newcomer needs one next thing. Becomes one goal strip ("Build your first tower" pattern) plus the Book. | `QuestLog.tsx`, `questWordsV3.ts`, `StarterHud.tsx` (goal strip) | M |
| "Where to?" menu of 24 flat pages and the parity register | **Scrap** the register and framed pages; **Rewrite** as a Map | Why have it? It existed so every flat page stayed reachable. No flat pages now. | `parity3d.ts`, `WorldPanel.tsx`, `WhereToPanel.tsx` | M |
| "← Plain view" link to `/fortress` | **Rewrite** | No flat app. Each place gets its own panel from one shell. | `MintPlainPanel.tsx`, `LandPlainPanel.tsx`, `PracticePlainPanel.tsx`, `landPlain.ts` | M |
| Sidebar fold and "☰ Menu" on `/game3d` | **Scrap** | No app shell to fold. | `components/Layout.tsx:361`, `:475` | S |
| Towers panel (T) | Rewrite | Your towers stand in the world and on the Map. A list duplicates both. | `TowerPanel.tsx`, `hudPanels.ts` | S |
| 73 versioned word files | **Rewrite** as one catalogue per place | See `words-catalogue.md`. Seed it from the newest version of each family. | `game3d/*WordsV*.ts`, `dialogueV*.ts`, `voiceV2.ts` | M |
| 19 copies of a banned-word regex | Rewrite | One voice test over the whole catalogue. | `dialogueV7.test.ts:22`, `starterWordsV4.test.ts:11` | S |
| Touch words keyed by desktop text | Rewrite | Each catalogue entry holds its touch form beside it. | `touchWordsV1.ts`, `touchWordsV2.ts` | S |
| One spot list and one action table | Reuse with changes | Keeps prompt and action in one entry. Prompts become `{verb, object}`, not parsed "Press E" text. | `near.ts`, `nearStore.ts`, `actionPromptLogic.ts`, `ActionPrompt.tsx`, `Game3DPage.tsx:1198` | S |
| Touch controls (stick, seal, look, pinch) | Reuse as-is | Built, tested, fits the 2-tap gate. | `TouchControls.tsx`, `touchInput.ts`, `useTouchScreen.ts`, `components/fortress/kit/TouchControlsArt.tsx`, `touch.spec.ts` | S |
| HUD bottom stack and toolbar | Reuse with changes | Good bones. At most 5 chips, each showing its key. | `HudBottomStack.tsx`, `Toolbar.tsx` | S |
| Reduced-motion helper | Reuse as-is | Small, correct. | `motionPref.ts` | S |
| Label tiers and fog pass-through | Reuse as-is | Unknown stays fog by construction. | `labelPlan.ts`, `labelPlan.test.ts` | S |
| Tokens and contrast test | Reuse with changes | One token file for every text pair, plate painters included. | `gameTokens.ts`, `gameTokens.test.ts`, `signTexture.ts` | S |
| Key hint for 3 visits | Reuse with changes | Hide it once the player has walked and acted, not after a visit count. | `hintLine.ts` | S |
| Skip as its own button, never on E | Reuse as-is | Stops habit-presses from dropping the practice. | `ActionPrompt.tsx` (`aside`) | S |
| Advisor dialogue panel | Reuse with changes | Keep the panel; one words file per speaker. | `DialoguePanel.tsx` | S |
| 2D identity ladder, "compare with normal mode", scene header, Stitch object art rules | **Scrap** for Mr Market | Why have them? They guarded against "the normal app in a costume". There is no normal app. | `.claude/standards/game-visual-identity.md`, `.claude/skills/game-visual-identity/SKILL.md` | S |
| Stats chip (P) | Rewrite | A developer tool. Keep F3 and `?debug` only. | `Toolbar.tsx`, `PerfBreakdown.tsx` | S |

## 4. Target design for Mr Market

**The first ten minutes.** Cold load opens the yard (0 taps). The first card is up within 10 s of the world drawing, and any key or tap skips the arrival. First act: 1 tap. Practice: about 8 taps. Hand-over: 1 tap to your first real tower, or to the practice counter with an empty portfolio. Skip: 1 tap, always visible, never on E.

**One teacher.** A goal strip at the top says the one thing to do now. A pure function picks it from the game state (`nextStep(state)`), with a test per state. The Book holds what you learned. No other tutorial, checklist or quest list.

**One HUD.**
- Top: goal strip, and at most 5 chips (suggested: Map, Book, Plain view, Sound, plus Swap hands on touch).
- Bottom centre: the one prompt.
- At most one panel (left) and one card (bottom) open at a time.
- Touch controls hide under any panel.

**One input model.** Every action is one entry: verb, object, key, what it does. The keyboard, the prompt button and the touch seal all call that entry. Every key shows on its chip or prompt on desktop; touch shows no key letters. Suggested keys: movement, E, Esc, and one letter per chip. Spec 202 fixes the letters.

**One Map.** "Where to?" lists places, not pages. Picking one fades and names the place. A locked door says why ("After practice", or the Book page it waits for).

**Plain view everywhere.** One shell, one key. Rows come from the same pure plan that draws the place, so the numbers cannot differ. It is also the fallback when WebGL is missing and the main screen-reader route.

**Words.** One catalogue file per place (`places/<place>/words.ts`) plus shared files in `data/words/`. Edited in place, dumped to a text snapshot that every PR diff shows. Details: `words-catalogue.md`.

**Place quality: the Readable Place ladder (replaces the identity ladder).**

| Score | Name | Test |
|---|---|---|
| 0 | Menu | The main task happens in a panel or list; the world is a backdrop. |
| 1 | Dressed | The place looks like itself, but no real fact is drawn. You must open a panel to know anything. |
| 2 | Readable (ship minimum) | A labels-off screenshot names the place. One real fact is drawn through a tested pure mapping, with unknown as fog. The main task is an act in the world, 2 taps or fewer. Plain view exists. Access rules pass. |
| 3 | Taught by touch | A newcomer learns what the drawn fact means by acting on it, as the yard's walls and moat do. Shown by a real playtest, or a scripted pass labelled "proxy". |

This answers the 2026-11-22 verdict ("the investing app in a castle costume", fun 3/10) directly. The risk in Mr Market is not a page that looks like an app. It is a pretty world whose facts live in panels.

## 5. Lessons learned

| What went wrong | Source | Rule now |
|---|---|---|
| Breadth beat onboarding: 7 places and 18 lands before a newcomer could follow. Fun 3/10, understandable 2/10. | `docs/game/game3d-review-starter-level-2026-11-22.md` | Spec 201 (first ten minutes) ships before any second place. |
| The practice yard was reachable only by a link. | `docs/game/game3d-next-phase-contest-2026-11-28.md:48` | Every place has a door and a Map row; a test checks each. |
| Prompts promised what E did not do. | `game3d-standard.md` section 6; #411 | Prompt and action come from one entry. Tested. |
| Text clipped on phones, found by eye after merge. | #439, #440, #434 | Each plate painter has a fit test at its smallest size; e2e screenshots at 390 x 844. |
| A raw share reached the screen: "16.559...%". | `docs/game/game3d-advisors-plain-words-2026-11-11.md` | Every number goes through one formatter. A test rejects 3 or more decimals in any rendered string. |
| About 30 invented names to learn. | review 2026-11-22, item 7 | A glossary of world nouns; a new noun needs a spec line naming the fact it carries. |
| Word versions piled up; one panel reads 9 files; shortening one banner meant a new file. | section 2 above; #440 (fixed in drawing code instead, PR #454) | Words catalogue, edited in place, snapshot-diffed. |
| The 2D identity standard did not fit 3D and needed a translation file. | `docs/ops/agentic-coding-audit-2026-11-01.md`, contradiction 4 | One standard, written for 3D only. |
| Many 3D docs end "not seen in a browser". | C2, one-list, advisors and playtest-fixes docs | Tap counts and screenshots come from a browser run. "Headless only" when that is all. |

## 6. First specs

Numbers are placeholders; the Scrum Master sets the final ones.

- Spec 201: First ten minutes (cold load to first real tower), because it is the whole promise to a newcomer. Seed written: `template/specs/201-first-ten-minutes/specification.md`.
- Spec 202: Input and HUD map (one action table, keys, touch, HUD regions), because every place builds on it.
- Spec 203: Words catalogue and voice tests, because it must exist before the first string is written.
- Spec 204: Plain view shell and no-WebGL fallback, because there is no flat app to fall back on.
- Spec 205: The Map (places, fades, locked-door reasons), because "Where to?" cannot survive without flat pages.
- Spec 206: Access baseline (reduced motion, keyboard path, screen-reader place lines, contrast, portrait fit), because retrofitting it cost Aladdin a run of issues.

## 7. Risks

- **Copy drift without Rule 3 friction.** Mitigation: the snapshot text diff, the voice test, a reviewer who quotes changed lines.
- **Screen-reader play of a 3D world is hard.** Plain views and live lines are the floor, not equal play. Say so in the app.
- **Phone frame rate is a UX problem.** 528 draw calls against 300 (contest doc). A slow phone makes every tap count feel worse. Owned by the 3D Tech Lead.
- **The ladder is still a judgement.** The labels-off screenshot needs a debug switch (handoff below).
- **Seeding the catalogue loses tuned wording** if rewritten from memory. Copy the newest Aladdin string of each family, then edit.
- **Aladdin's yard tests ban "mr market".** Not copied: the new voice test allows the name (round 2).

## 8. Open decisions for Faiz

1. Should Rule 3 stop covering UI words (labels, dialogue, plates), while still covering LLM prompts, schemas, stored-result rules and strings saved in a record? **Recommend yes.** The constitution draft already says so; two other drafts do not. See `words-catalogue.md`.
2. Scrap First Steps and the Quest log list, and keep one goal strip plus the Book? **Recommend yes.**
3. Make "Where to?" a Map of places only? **Recommend yes.**
4. Keep doors locked by Book pages for newcomers? **Recommend yes, with Skip always one tap.** You chose this in #551.
5. Make Plain view the no-WebGL fallback and the screen-reader route? **Recommend yes.**
6. Who plays the first-ten-minutes test (#492 is still open)? **Recommend one person who has never seen the game, before a second place ships.**

## 9. Handoffs

- **Game Director:** which places exist at launch (Map rows); whether jump survives; the noun glossary and its cap for the first ten minutes. Your lessons table says "a new version only after it was shown" for words. That keeps Rule 3 for UI copy; please align with the constitution's rule 3, or raise it as Faiz's decision 1. Done in round 2: the ban is gone from this folder's files. Advisors use role names (R14).
- **3D Tech Lead:** a `?labels=off` switch for the labels-off test; portrait camera framing (#434); one fit function for plate painters; the phone tier (#554). `3d-world.md` rule 38 says "A used wording file is changed only by a new version" and puts words in `data/words/`, while your README puts `words.ts` in each place folder. Please point rule 38 at `player-experience.md` rules 17 and 18. I matched your phone sizes (360 x 640, 390 x 844).
- **System Architect:** `places/<place>/words.ts`, `data/words/` and the `nextStep(state)` function in the layout; Plain view rows from the same pure plan as the world; no framed flat pages.
- **Economy Lead:** the number formatter ("about 17%", "3.39 bn"); unknown and stale words; no Buy/Sell (#375).
- **QA and Test Lead:** a committed tap-count script that asserts totals (desktop, 390 px touch); portrait screenshots; the contrast test over every pair; the voice test; a reduced-motion run; an accessibility-tree check.
- **Scrum Master:** spec template sections: player verb and scene, taps, words on screen, Plain view, unknown look.
- **AI Enablement Lead:** your `player-checker` and skill `player-experience` should read `player-experience.md` and carry the method of Aladdin's `game-ux-designer`, `game-visual-identity` and `game-ux-onboarding-accessibility` (all three retire). Your constitution rule 3 already unfreezes UI words: thank you, keep it. Add a check that no `*WordsV*` file appears under `places/` or `data/words/`.
- **Compliance and Security Officer:** whether an accessibility law applies to a personal app (not checked); onboarding keeps state in the browser only.
