# 05 Economy: how real numbers become the world

Economy Lead, 2026-12-02, issue #578. Checked against Aladdin `main` at `aecf98a`. Paths are Aladdin paths unless named.
Companion file: [number-to-world-map.md](number-to-world-map.md) (every real number that changes the 3D world today).
Standard: `template/dot-claude/standards/economy-and-truth.md` (numbered, testable rules).

## 1. Answer first

1. Mr Market keeps Aladdin's best idea: the backend turns a stored number into a label with a versioned rule, and a small pure file turns the label into a shape. Unknown is fog.
2. Mr Market himself becomes the core mechanic: a cart outside the gate whose mood is just where his price sits against your value range. No value, no mood.
3. The v1 finance engine is small: owner-earnings DCF, the price zone, "what his price assumes", wall ratios, FX. The Printer, macro weather, regime tweaks and price-return scoreboards stay behind.
4. Rewards pay for knowing, never for activity, trading or luck. Today a blind guess earns a Book page 2 times in 3; that changes.
5. Biggest change from Aladdin: thresholds live in one place with a contract both sides test, and price can never move the value it is compared to.

## 2. What exists today

- **Two layers, one pattern.** Rules in `backend/app/domain/game_mapping/` (22 files) and `backend/app/services/game/rules.py` decide labels. `GET /game/state` builds them from stored data only, with no provider or LLM call (`services/game/state.py` header). Pure frontend files in `frontend/src/game3d/` (`stateToWorld.ts`, `holdingLandLogic.ts`, `landCondition.ts`, `marks.ts` and others) turn labels into shapes, each with a test beside it.
- **Active versions** are settings (`backend/app/config/settings.py`): game mapping `v2`, siege scenarios `v4`, standing `v3`.
- **The finance engine is plain Decimal code** that raises instead of guessing (`services/calculations.py` header). Valuation: owner earnings projected 10 years; bear and bull are the base growth minus or plus 3 points (`domain/valuation_assumptions/value_types.py`); CAPM cost of equity with an 8% floor, growth capped at 10% and faded, and a guard that withholds a value over 3x or under a third of the price (`valuation_assumptions/v2.py`); a median base for uneven earnings (`v4.py`); vendor betas outside 0 to 3 rejected (`v5.py`).
- **Mr Market's raw parts already exist:** the price zone (`services/valuation/board.py` `_zone`), the price post words "Lots of room / Some room / No room / Too dear" (`frontend/src/game3d/pricePostWordsV2.ts`), the reverse DCF (`services/valuation/dcf.py:211`), "what the price assumes" (`services/valuation/price_assumes.py`), and a lamp for "price at or under your written price" (`frontend/src/game3d/marks.ts` `litStalls`).
- **Rewards:** no XP, points or streaks (`.claude/skills/game-design-reward-knowing/SKILL.md`). Standing levels 1 to 5, recomputed on every call (`services/game/standing.py`). Book pages earned by right picks in practice (`frontend/src/game3d/starterPlanV5.ts`). A cheer once ever (`celebrate.ts`).
- **Buy/Sell is not gone.** The 3D world hides the analyst rating (`libraryShelves.ts:146`), but #375 is open, the watchlist status is still `buy_zone` (`services/watchlist.py`), and the temperament meter reads Buy and Sell verdicts (`services/game/temperament.py`).

## 3. Keep / Reuse / Rewrite / Scrap

Effort: S is under half a day, M is one to two days, L is three days or more.

| Item | Decision | Why | Source path(s) in Aladdin | Effort |
|---|---|---|---|---|
| Core arithmetic (ratios, owner earnings, net debt, cover, ROIC, ROE, HHI, returns) | Reuse as-is | Pure, Decimal, raises on undefined, tested | `backend/app/services/calculations.py`; tests `test_calculations.py`, `test_calculations_risk.py` | S |
| DCF, growth, cost of equity, reverse DCF, "price assumes", bank P/B | Reuse as-is | Pure and tested; Mr Market needs a value range and "what his price assumes" | `services/valuation/dcf.py`, `growth.py`, `discount_rate.py`, `price_assumes.py`, `financials.py`; tests `test_dcf.py` (20), `test_growth.py`, `test_discount_rate.py`, `test_price_assumes.py` | S |
| Price zone `_zone` | Reuse as-is | It is Mr Market's mood | `services/valuation/board.py:114`; `test_valuation_board.py` | S |
| Valuation assumptions v1 to v5 | Reuse with changes | Bring v5's numbers only, as the new repo's v1, with a provenance line. Four old files teach nothing new | `domain/valuation_assumptions/`; `test_valuation_guardrails.py` (53) | S |
| Holding valuation orchestrator | Rewrite | 903 lines mixing database, providers, FX and maths. Keep the guard; split a pure core from the reads | `services/valuation/holding_valuation.py`; `test_holding_valuation.py` (17) | L |
| Metrics from filing facts | Reuse with changes | Walls and ravens need it; its input shape depends on the new ingestion | `services/metrics.py`; `test_metrics.py` | M |
| Game rules and mapping | Reuse with changes | The best part. Merge v1, v2 and margins into one `world_rules_v1`; drop shantytown and temperament fields | `services/game/rules.py`, `domain/game_mapping/v1.py`, `v2.py`, `margins_v1.py`; `test_game_rules.py` (43), `test_game_margins.py` | M |
| Standing | Reuse with changes | Rewards knowing and can drop. Move named gaps to data; level 4 needs a written line, not a "seen" click | `services/game/standing.py`, `standing_v1.py` to `v3.py`, `registry.py`; 35 tests | M |
| Two wall ladders | Rewrite | `workplaceCondition` and `landCondition` group one fact differently | `frontend/src/game3d/holdingLandLogic.ts`, `landCondition.ts` | S |
| Practice thresholds copied by hand | Reuse with changes | Keep Pip; generate thresholds from one contract tested on both sides | `frontend/src/game3d/practiceCompanyV1.ts`, `V2.ts` | M |
| Realm verdict thresholds in the frontend | Rewrite | A rule that decides meaning belongs in the backend rules | `frontend/src/lib/realmVerdict.ts` | S |
| Book page earn rule | Rewrite | Pays luck: 2 in 3 by guessing on a check card | `starterPlanV5.ts` `answerCheck`, `wallStoneV1.ts` `earnsPage` | S |
| Temperament meter | Rewrite | Reads Buy/Sell verdicts; restores the meter for a sale after a tripwire; pays for holding through a fall whether or not you looked | `services/game/temperament.py`; `test_game_temperament.py` (27) | M |
| `buy_zone`, "buy-below" naming | Rewrite | #375. Becomes "your price" and "in your range" | `services/watchlist.py`, `marks.ts` | S |
| Game history frames | Rewrite | Kept as overwritten keyed blobs in `computed_snapshots`; the header says history cannot be backfilled | `services/game/history.py` | M |
| Siege simulator and Siege Field | Reuse as-is (later, v1.1) | Pure, honest about unmodelled share. Fix the two fallbacks in the map first | `services/game/siege.py`, `sensitivity.py`, `siege_scenarios_v4.py`; `frontend/src/game3d/siegeFieldLogic.ts` | M |
| Siege back-test | Reuse as-is, as a test tool only | A good check on the siege method; one episode is too thin for a world feature | `services/game/backtest.py`, `domain/game_mapping/backtest_v1.py`; `test_game_backtest.py` | S |
| Printer and Royal Mint | Scrap (park) | Central-bank levers teach macro, not ownership; most cells are "game judgement, Low", so almost nothing shows an amount (`docs/game/printer-p1-ledger-engine-2026-10-20.md`) | `services/game/printer.py`, `printer_sensitivity.py`, `domain/game_mapping/printer_v1.py`, `frontend/src/game3d/mintRoomLogic.ts` | 0 |
| Macro sky, regime classifier, Weather Tower | Scrap | Outside an owner's circle. Weather moves to Mr Market's cart | `services/risk/regime.py`, `frontend/src/game3d/weatherPlan.ts`, `weatherTowerRoomLogic.ts` | 0 |
| Regime-adjusted DCF and regime-aware risk bands | Scrap | They let market mood move your value or your risk; both off by default in Aladdin | `domain/regime_adjustments/v1.py`, `domain/risk_bands/v1.py`; `docs/valuation/regime-aware-risk-bands-2026-11-15.md` | 0 |
| Portfolio performance and "Total return" board | Scrap | Re-prices today's positions backwards (its own header says so); a price scoreboard | `services/performance/portfolio_performance.py`, `frontend/src/game3d/boardHeadlines.ts` | 0 |
| Margin-of-safety board ranking | Scrap | Sorting by margin of safety is an opportunity list | `services/valuation/board.py` `_sort_key` | 0 |

## 4. Target design for Mr Market

### 4.1 One rules package, one contract

All thresholds that decide what a number means live in one versioned backend package (`world_rules_v1`, `valuation_v1`, `mood_v1`, `standing_v1`, `rewards_v1`). The backend exports them as a generated JSON contract. The frontend and the practice yard read the contract; a backend test and a frontend test both check it. Every output carries its rule version and as-of date (Aladdin already does this: `mapping_version` in `schemas/game.py`). Numbering restarts at v1 with a provenance line ("= Aladdin valuation_assumptions v5").

### 4.2 Finance engine: what Mr Market needs

| When | Engine parts |
|---|---|
| **v1** | Core arithmetic; metrics from filing facts; owner-earnings DCF with growth cap, fade, median base, beta guard and plausibility guard; bank P/B; reverse DCF and "price assumes"; `_zone`; wall rules and margins; FX conversion of price into the valuation currency |
| **Later** | Siege simulator (storm drill on real towers); fund look-through; vault (cash share); concentration (HHI) for a realm view; ROIC track record beside the moat; look-through owner earnings as the owner's scoreboard and tower size |
| **Never** | Regime-adjusted DCF; regime-aware risk bands; macro regime sky; price-return performance as a score; Printer (unless Faiz revives it, then as-is) |

### 4.3 Mr Market, the mechanic

Visual verb and scene: **Weigh.** Mr Market's cart stands on the road outside the gate. Price lives outside the walls; the business lives inside. Beside the cart stands a carved worth post with your value range. His price is a marker that slides along it.

**The mood rule (`mood_v1`, deterministic, backend):**

| Mood | His price against your range | Price post words (today) |
|---|---|---|
| Gloomy | below your low value | Lots of room |
| Glum | low to middle | Some room |
| Cheery | middle to high | No room |
| Giddy | above your high value | Too dear |
| Masked | no range, range withheld by the guard, unknown currency, or range older than 180 days. Unknown is fog | No worth guess yet |
| Asleep | his price is older than 5 days (stale price). Shown as Asleep even when a range exists; the old price is greyed with its date | Back soon |

Masked wins when both apply (no range means nothing to compare). Names are the Game Director's (R13); thresholds and fog rules are here. The mood is never computed from a stale or missing input.

The zones are `board.py` `_zone`, unchanged. The cart also shows two lines: what his price assumes (`dcf.reverse_dcf_implied_growth`, or `price_assumes.py` for a loss-maker), and "His price moved X% this week. Your worth moved Y%." The second line never appears alone.

**What the player does:**

1. **Walk past.** Free. Ignoring him is always a good move. 0 taps.
2. **Weigh his offer.** 1 tap. Reads price, range, room to be wrong and what he assumes.
3. **Answer him.** Only when his mood crossed into Gloomy or Giddy since the last stored frame. One card: "He's giddy. Did the business change?" Choices: walls changed, my why broke, nothing changed. The right answer is computed from stored facts since the last crossing (wall tier, tripwire or thesis review, a report raven). Your answer becomes one dated journal line. The six-month look-back reads it later. 2 taps.

**Practice first: "Mr Market's week".** Pip's worth stays 8 / 10 / 12 coins. His quotes run 9, 11, 12.5, 7, 4.9 (Glum, Cheery, Giddy, Gloomy, Gloomy). Then the fridge storm lowers Pip's worth by one coin a piece, so "nothing changed" is wrong once. A new practice-company version carries these numbers (Game Director owns the beats).

**The warren-munger check.**

- *Buffett:* the parable is about temperament. You must know what a piece is worth before he can fool you. Fog until then is right.
- *Munger, inverted:* it fails if Gloomy becomes a shopping list, if visiting the cart becomes a habit loop, if a narrow model range poses as certainty, or if beta lets his past mood into your value.

| Principle | Score | Assessment |
|---|---|---|
| Circle of competence | 4/5 | No value, no mood. The mechanic forces "what is it worth?" first |
| Durable economic moat | 3/5 | The mood says nothing about the moat; the v1 returns-record proxy (4.3b) shows a past, not a moat; the answer card brings walls and the why back |
| Margin of safety | 5/5 | The mood is the margin-of-safety zone, nothing else |
| Incentives and management | 3/5 | Designers want engagement; the safeguards below are the counterweight |
| Inversion test | 4/5 | Passes only with every safeguard; fails without them |

**Verdict: PASS, with the safeguards as acceptance criteria.**

**Why this is not gamified trading.** Regulators have looked hard at game features in trading apps (ESMA on gamification, the US SEC's 2021 questions on "digital engagement practices": from memory, not checked in this session; Compliance owns the real reading). Mr Market executes nothing, but the behavioural risk is real. Safeguards, each a test:

1. No order, trade, buy, sell or target wording or control, and no broker link (#375).
2. Nothing pays for a price move. No code reads a later price to score an earlier act.
3. No streak, daily reward, notification or badge count. The mood shows only when you walk to the cart.
4. No urgency: no timers, no "today only".
5. No ranking by mood or margin of safety. The cart lists holdings by name.
6. Fog first: no worth, no mood ("Write down what it's worth first").
7. Worth never takes today's price as an input (a test feeds two prices and gets the same range).
8. No celebration on a price event.
9. Real holdings for the owner only; a child plays practice only (decision 2 in `docs/game/game3d-next-phase-contest-2026-11-28.md`).

### 4.3b The moat in v1 (R11, decision D-E-moat)

**Outcome: v1 shows a deterministic proxy, labelled "Returns record (proxy)". It is never called "moat".** Without the Brain (R10) the moat would be fog on every tower, and the wall-and-moat picture would teach half a lesson. A proxy built from numbers the engine already computes (ROIC in `services/calculations.py`) is arithmetic, so it passes ET-1 to ET-9. If Faiz prefers, D-E-moat flips it to plain fog with no other change.

**Definition (`returns_record_v1`, backend, pure):**

- Input: return on invested capital for each of the last **N = 5** fiscal years, and one owner hurdle rate (the same versioned hurdle as the discount rate, decision 2; example 10%).
- Count the years where ROIC is at or above the hurdle.
- Tiers: **Strong** 5 of 5; **Mixed** 3 or 4 of 5; **Thin** 0 to 2 of 5.
- The ring on the tower: wide for Strong, narrow for Mixed, a dry ditch for Thin. Shape differs, not only colour (ET-16).

**Fog rule (it is fog, never a tier):** fewer than 5 years of data; any year with undefined ROIC (zero or negative invested capital); a bank or insurer (ROIC does not apply); a change of reporting currency inside the window; the latest year older than 18 months; hurdle missing. Fog says which one.

**Label and words:** the ring's tooltip says "Returns record (a rough proxy): 4 of 5 years above your 10% hurdle." Always with the count and the hurdle. The words "moat", "wide moat" and "durable" never appear for it. A real moat rating arrives only with the Brain in M2, as a second ring beside this one, from its own spec.

**What it cannot say:** why returns are high, or whether they last. A rich year of luck counts the same as skill. The card that teaches it says so in one line.

**Effects:** the Game Director's "what changed" answer reads `returns_record` tier where its draft reads `moat tier`. The proxy never feeds the mood, the value range or any reward.

### 4.4 The reward economy

| Reward | Paid for today | Knowing or activity? | Luck by blind guessing | Mr Market call |
|---|---|---|---|---|
| Standing levels and torches | Survey done, reasons and "wrong if" written, wires looked at, look-backs written | Knowing; level 4 "seen" is one click | none | Keep. Level 4 needs one written line per fired wire |
| Book pages and door keys | Right pick on a practice card, 2 tries over 3 choices | Knowing in intent | 2 in 3 (check card), 1 in 2 ("Check your why") | Change: first try right on a two-part card (tier and the deciding number), or on two different cases. Luck 1 in 9 at most |
| Banner, cheer, confetti | Five pages held; first own journal entry | Knowing | inherits page luck | Keep, once ever |
| Survey lanterns | Report opened, analysis fresh, "wrong if" written, value available | "Opened" is a click | none | Change: one written line on what changed |
| Round ticks | The act at a spot | Mixed | none | Keep as a checklist, never counted |
| Temperament restores | A sale after a tripwire; holding through a 15% fall; look-backs | Trading and inaction | high | Rewrite: restores only for written answers (a fired wire, Mr Market at an extreme, look-backs) |
| Calibration hit rate | Outcomes of past calls | Being right | high | Later, never a reward (already its rule: `domain/game_mapping/calibration_v1.py`) |
| Coins | Nothing; practice money only | n/a | n/a | No spendable currency, ever |

## 5. Lessons learned

| What went wrong | Rule now |
|---|---|
| A doc said a change helped the Toll Gate most; the engine showed the opposite (`.claude/agents/valuation-reviewer.md`, 2026-11-15) | A claim about a number is run, not reasoned (standard ET-17) |
| A bank's DCF came out about 17 times its price and read "Strong Buy" (`docs/valuation/valuation-guardrails-build-2026-09-29.md`) | Implausible values are withheld and drawn as fog (ET-4) |
| "rf 428.6%": a percent shown as a fraction (same doc) | One unit per field, named (ET-10) |
| A negative vendor beta was hidden by the cost-of-equity floor (`valuation_assumptions/v5.py` header) | Out-of-range inputs are rejected and labelled (ET-6) |
| Endpoint growth on uneven earnings gave wild rates (`docs/valuation/valuation-v4-normalised-base-certificates-2026-10-07.md`) | Median base for uneven earnings stays |
| The sky read calm from a stress test that covered part of the book (`domain/game_mapping/v2.py`); the siege headline hid an unmodelled half (`docs/game/siege-backtest-c1-2026-10-13.md`) | Partial coverage can never read calm (ET-5) |
| Thresholds copied into TypeScript with no backend check (`practiceCompanyV1.test.ts` header) | One contract, tested on both sides (ET-2) |
| The version registry lived inside v1 files, so new versions edited frozen files (#449, `registry.py` header) | Registry apart from versions |
| A real ticker sits in rule files (`standing_v1.py` `named_gaps`) | No real data in rules (ET-13) |
| A whole room was built before checking the evidence could show an amount (`printer-p1-ledger-engine-2026-10-20.md`) | Check the evidence supports the output before building the place |

## 6. First specs

Numbers follow ruling R3 (S5xx), assigned by the main session in integration.

- S502: Rules package and number contract. Why first: every mapping reads it.
- S503: Owner value range v1 (pure valuation core, guards, worth never reads today's price). Why: Mr Market cannot talk without it.
- S501: Mr Market's mood v1 (mood rule, cart, weigh card, fog). Why: the title mechanic. Seed spec: `template/specs/501-price-zone-and-mood/specification.md` (S501) covers the price zone, moods and safeguards.
- S505: Returns record (proxy), the v1 stand-in for the moat (D-E-moat). Why: the Game Director's "What changed?" card (S101) reads its tier.
- S504: Walls and one condition ladder v1. Why: the first real fact drawn in the world.
- S506: Rewards v1 (Standing changes, luck ceiling, no currency). Why: rewards shape behaviour from day one.
- S507: Practice "Mr Market's week". Why: practice before real numbers.

## 7. Risks

- **Fog everywhere.** The owner-earnings DCF fails for loss-makers, funds and young firms, so Mr Market is silent on many holdings. Fog says why; a player-written range (Spec E3 follow-up) fills the gap.
- **The mood becomes a signal.** A player acts on Gloomy in a real account. Safeguards 1 to 9 and a Compliance review.
- **False precision.** Bear and bull are only growth plus or minus 3 points, narrower than real uncertainty. Show the assumptions beside the range.
- **Price moves the world.** Tower size follows market weight. Dead band now, look-through earnings later.
- **Drift.** A threshold changed on one side only. The contract test stops it.
- **Version pile-up.** 22 rule files in `game_mapping/` today. Freeze only rules shown on real data.

## 8. Open decisions for Faiz

1. **Whose range sets the mood: the app's DCF range or your own written one?** Recommend: the app's range in v1, yours wins once written (v1.1).
2. **Cost of equity: CAPM with beta, or one fixed owner hurdle rate?** Recommend: a fixed, versioned hurdle (for example 10%). Beta is Mr Market's own past mood.
3. **Tower size: market weight or look-through owner earnings?** Recommend: weight with a dead band in v1, earnings later.
4. **Restart rule versions at v1 in the new repo, with a provenance line?** Recommend: yes.
5. **Park the Printer, the macro sky and the Weather Tower?** Recommend: yes.
6. **Book pages need a first-try right answer on a two-part card?** Recommend: yes (luck 1 in 9).
7. **D-E-moat: in v1, show the "Returns record (proxy)" ring (5 years of ROIC against your hurdle), or leave the moat as fog until the Brain?** Recommend: the labelled proxy. It is arithmetic and honest about its limit; fog is the fallback and flips with one setting.

## 9. Handoffs

- **Game Director:** agree the returns-record proxy (4.3b): rename the ring and the "what changed" input from moat tier to returns record tier. The cart outside the gate, the mood names (Gloomy, Glum, Cheery, Giddy, Masked, Asleep), the "Mr Market's week" beats and a new practice-company version.
- **Player Experience Lead:** mood faces and cart shapes that differ by shape, not colour; weigh in 1 tap, answer in 2; fog look.
- **3D Tech Lead:** the worth post with a sliding marker; a dead band for tower size; one condition ladder.
- **System Architect:** the rules package and generated contract; an append-only valuation history; a frames table; price and FX jobs.
- **QA and Test Lead:** the luck-ceiling enumeration test, null and NaN fog tests per mapping, the Buy/Sell word test, the contract test, edge tests on both sides of every threshold.
- **Scrum Master:** Specs E1 to E6, in that order.
- **AI Enablement Lead:** bring `valuation-reviewer` and the `warren-munger` skill; scope "frozen versions" to rules that decide a number's meaning, not words.
- **Compliance Officer:** a real reading of gamification and digital-engagement rules (ESMA, EU retail investment work, SEC), the investment-advice line, and child play.
