# Review of Aladdin and its 3D game, seen from a restart (2026-12-02)

Issue #578. Written by the main session from the nine role drafts in `handbook/` and its own git measurements (`workroom/facts-main-session.md`). Every number below was measured by a role agent or the main session on `main` at `aecf98a`. The section named beside each finding holds its sources.

## In plain words

Aladdin works, and its core ideas are good: numbers come from code, not the LLM. Unknown stays fog. The game rewards knowing, not trading. But in 81 days it grew to about 127,000 lines, 284 docs and 13 agents. The 3D game alone is 43 % of the frontend. Some game rewards can be won by luck. Price moves the world. The browser repeats backend rules. One physics library is over half the download. Half of all commits went to docs.

Mr Market keeps the ideas and the habits that worked. It leaves the bulk behind.

## 1. Aladdin today, in numbers

| Measure | Value | Source |
|---|---|---|
| Age, commits, merged PRs | 81 days, 1,315 commits, 410 merged PRs (414 PRs in all, GitHub API) | facts sheet; `handbook/07-process` §2 |
| Code | backend 50,955 lines (328 files); frontend 75,910 lines | facts sheet |
| 3D game | 504 files in one flat folder; 32,708 non-test lines; 1,581 Vitest calls | `handbook/03-3d-tech` §2.1; `handbook/06-quality` §2 |
| The 3D page | `Game3DPage.tsx` 1,912 lines, 64 state hooks, 152 imports | `handbook/03-3d-tech` §2.1 |
| Docs | 284 docs, 174 of them game docs; 691 of 1,315 commits (53 %) touch `docs/`, or 633 of the 878 that are not merges (72 %) | facts sheet |
| Rules and agents | `CLAUDE.md` 219 lines, revised 25 times; 13 agents; 9 skills | facts sheet; `handbook/08-agentic` §2 |
| Backend shape | 24 routers, 134 routes, 44 migrations, 50 tables (4 with no model), 136 settings | `handbook/04-architecture` §2 |
| Tests | 1,914 backend tests; 2,460 Vitest calls; 139 Playwright tests | `handbook/06-quality` §2 |
| CI wait | browser tests take 14.3 to 20.8 min; every other job under 2.5 min | `handbook/06-quality` §2 |

## 2. What is genuinely good: keep it

- **Numbers from code, never the LLM** (Rule 1). The DCF and its guards, reverse DCF, the price zone, wall rules and FX are deterministic and tested. They are the heart of the finance engine (`handbook/05-economy` §3).
- **Unknown stays fog, and nothing says Buy or Sell.** These two truth rules make the world trustworthy. Mr Market keeps both as numbered, testable rules (`template/dot-claude/standards/economy-and-truth.md`).
- **Pure plan beside a test.** Each world mapping is a small pure function with its test next to it. This is the best engineering habit in the 3D code (`handbook/03-3d-tech` §3).
- **The practice yard works for newcomers.** A bare `/game3d` opens it with 0 taps. Picking the practice company takes 1 (`handbook/02-player-experience` §2).
- **Asset discipline.** The 3D models, sounds and effects are CC0, with licence texts beside them (`handbook/09-compliance` §2.4). Label plates are tested for 4.5:1 contrast.
- **Guardrails that enforce.** The PR-template hook, status honesty and read-only checkers that never fix their own findings all earned their place (`handbook/08-agentic` §3).
- **The game state needs no LLM.** `services/game` builds the world from the database with no provider call (`handbook/09-compliance` §2).

## 3. Game design: what the drafts found

- **Too many places, too many teachers.** The Game Director judged 42 places and systems. Many break "one building, one idea" (#503). Ten separate systems tell the player what to do next. Examples: First Steps, a Quest log with up to 8 card types, quest marks and advisor lines (`handbook/01-game-design/places-catalogue.md`; `handbook/02-player-experience` §2).
- **Rewards that luck can win.**
  - A practice check card gives 3 choices and 2 tries, so a blind guess earns the Book page 2 times in 3.
  - "Check your why" gives 1 in 2 (`starterPlanV5.ts`, `wallStoneV1.ts`).
  - Mr Market caps luck at 1 in 9 (`handbook/05-economy` §2).
- **A meter that rewards trades.** The temperament meter reads Buy/Sell verdicts. It restores itself for a sale after a tripwire fires (`services/game/temperament.py`).
- **Price moves the world.**
  - Tower size follows market weight, so price swings resize buildings.
  - The sky partly follows a macro regime.
  - The cost of equity uses beta, which is the market's own past mood.
  - Mr Market separates the business from the price shown (`handbook/05-economy/number-to-world-map.md`).
- **The moat is the one shape the LLM sets.** Every other world shape is arithmetic (`handbook/05-economy` §2).
- **Fallbacks that flatter.**
  - `breachTier` turns a missing number into an unhurt wall.
  - The siege yard drops a holding that has no shock from both lists.
  - Thesis status is shown by colour alone (`handbook/05-economy` §2).
- **Words piled up.** There are 73 versioned word files in 48 families, 3,511 lines. One advisor's lines pass through 7 files. No saved record ever reads which version a player saw, so the freeze protects nothing for UI words (`handbook/02-player-experience/words-catalogue.md`).
- **The loop did not close.** The 2026-11-28 contest found three gaps:
  - newcomers could not find the starter;
  - the starter ended on a list;
  - "Play again" went flat.
  The fixes since then went into Aladdin's last three milestones (`docs/game/game3d-next-phase-contest-2026-11-28.md`).

## 4. Technology: what the drafts found

- **One flat folder and one huge page.** The 3D folder is 504 flat files. The page holds the starter level inline. The engine imports Aladdin's 2D code: 105 imports from `lib/types` alone (`handbook/03-3d-tech` §2).
- **The physics library is over half the download.**
  - The game's first load is about 1.27 MB gzip.
  - Rapier's WebAssembly is about 0.74 MB of that, for one moving capsule against 74 boxes and 17 cylinders.
  - These are gzip sizes measured with a local `vite build`, not the server's real transfer size (`handbook/03-3d-tech` §2.5).
- **No real-device number exists.** The draw-call count has been report-only in CI since 2026-11-17, and nobody read it. On 2026-11-28 a planning doc still quoted 528 draws with "no later number found". Headless runs show 505 to 298 after batching. No real GPU or phone figure is in the repo (#553) (`handbook/03-3d-tech` §2.4; `handbook/06-quality` §2).
- **The same work is done many times.**
  - The 3D page calls 48 API methods across 16 routers.
  - Six game routes each rebuild the full game state.
  - Some GET requests fetch from yfinance or write snapshots.
  - The browser computes a price with a 25 % cushion and copies the wall rule into TypeScript (`handbook/04-architecture` §2).
- **Progress lives in one browser:** 10 localStorage keys, so phone and laptop do not share it (`handbook/04-architecture` §2).
- **Security and data.**
  - The shared API key ships in the frontend bundle, the gate is off when unset, and it compares with `!=`.
  - There is no per-caller rate limit.
  - Google Fonts sends each visitor's IP to Google.
  - The prompt log keeps full prompts and answers for 30 days.
  - No DPIA or processor register exists (`handbook/09-compliance` §2).
- **The browser tests are the whole CI wait.**
  - Two spec files take 7 to 11 minutes each.
  - The causes: 21 fixed sleeps, 14 tests with their own 120 to 420 s timeouts, no parallel workers, and a dev server instead of a built bundle.
  - Two runs were cut off at the old 20-minute cap and uploaded no report (`handbook/06-quality` §2).
- **Stale map.** `docs/architecture.md` still says 21 routers, 127 routes and 41 migrations (`handbook/04-architecture` §2).

## 5. Process and agents: what the drafts found

- **Review happens fast and thin.** The median PR is merged 9.7 minutes after it opens. 470 of 808 reviewer-table rows say "skipped" (`handbook/07-process` §2).
- **Docs cost more than they return.**
  - Most game steps have a plan doc, a write-up doc and often a review doc.
  - 23 PRs say "project mirror pending", and nothing in git shows the mirror caught up.
  - The starter-level spec is 14,314 words.
  (`handbook/07-process` §2)
- **Decisions wait.** 12 decisions wait on Faiz, the oldest for 20 days. `main` is still unprotected; #377 has asked for that since 2026-11-12 (`handbook/07-process` §2).
- **Rules grow by incident.** `CLAUDE.md` gained a dated rule after each problem. Some rules contradicted each other (`docs/ops/rule-contradictions-decided-2026-11-17.md`). Thirteen agents and long persona skills meant a 12-row table on every PR (`handbook/08-agentic` §2).
- **Throw-away files pile up.** Ten `_*.tmp.spec.ts` files and 47 `vitest.config.ts.timestamp-*.mjs` files sit untracked in the repo. The playtest agent has no checked-in place to run (`handbook/06-quality` §2).

## 6. What Mr Market changes: the ten big moves

1. **Mr Market is the heart of the game.** A price-crier with a cart at the gate. His mood is the margin-of-safety zone: Gloomy, Glum, Cheery or Giddy. He is Masked when no worth range exists and Asleep when the price is stale (`handbook/01-game-design/core-loop.md`; spec S501).
2. **v1 is four places:** the practice yard, the courtyard, one land per holding, and the Book of Wisdom (`handbook/01-game-design/places-catalogue.md`).
3. **Rewards pay for knowing, never for activity or luck:** at most 1 in 9 by guessing, no streaks, nothing scored on a later price (`economy-and-truth.md`).
4. **One world state** (`GET /api/world`) built by deterministic code. The browser draws and never judges (`template/docs/architecture.md`; spec S401).
5. **No LLM in v1.** The Brain comes back in tier M2 through its own spec (`handbook/04-architecture`, `handbook/09-compliance`).
6. **A small, fast engine.** No Rapier, one folder per place, a phone tier and per-place budgets checked in CI from the first spec (`handbook/03-3d-tech`; spec S301).
7. **Real login.** An owner passphrase sets an HttpOnly cookie. Closed by default (spec S901).
8. **Spec-driven work.** You approve by merging one short spec PR before any code. Tests carry the spec's AC IDs, and CI checks that every criterion has a test (`handbook/07-process/workflow.md`; `handbook/06-quality`).
9. **Nine agents and one constitution.** Rules live in one file, each with its check. `CLAUDE.md` shrinks to about 110 lines (`handbook/08-agentic`).
10. **A PR run under 10 minutes,** with slow playthroughs moved to a nightly run (`template/docs/test-strategy.md`).

What stays behind, and why: `KEEP-REUSE-SCRAP.md`. What needs your answer: `DECISIONS-FOR-FAIZ.md`.

## 7. What this review did not check

- No browser run, no real GPU, no phone. Every 3D finding comes from code and headless or build measurements.
- What is deployed on Railway was not checked.
- Regulatory notes on gamified investing (ESMA, SEC, Finanstilsynet) come from memory and were not checked in this session.
- The name "Mr Market" was not searched in any trademark register.
- Railway terms and region, Gemini terms and yfinance terms were not read.
