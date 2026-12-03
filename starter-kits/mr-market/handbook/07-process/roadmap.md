# Roadmap: Sprint 0 to Sprint 6

Owner: Scrum Master / Product Owner. Round 2 (2026-12-03), aligned to rulings R3, R10, R11 and R12. Game content belongs
to the Game Director: game lines say "see 01-game-design".

## In plain words

Sprint 0 sets up the repo and the rules. Sprint 1 puts an empty 3D world live behind a login. Sprints 2 and 3 build the
sample town: the practice yard and Mr Market's cart. Sprints 4 and 5 bring in Faiz's real holdings and the Book of
Wisdom. Sprint 6 makes it fast, accessible and safe, and checks whether the method paid. There is no LLM in v1.

## How to read this

- A sprint is a roadmap step with a goal and a done test. Aim for one week; close by two weeks at most.
- The done test is checked on the **live** app, not on a branch ("verified live", [workflow.md](workflow.md)).
- Spec numbers follow the area ranges in workflow.md. Seed specs ship in `template/specs/`: **S001** (this folder's
  owner), **S101, S201, S301, S401, S501, S601, S901**. Other numbers are placeholders the owning role fixes when the
  spec is written, always inside its range.
- Each sprint ends with look-and-judge and a retro.

## The v1 world (R12, decision D-G1)

Four places, nothing else: **the practice yard**, **the courtyard with Mr Market's cart at the gate**, **one land per
holding**, and **the Book of Wisdom**. A place not on this list needs a new decision.

## The Architect's tiers (`handbook/04-architecture/README.md`)

| Tier | What it is | Sprints | Status |
|---|---|---|---|
| M0 | A sample town: made-up company and data, no real holdings | 1 to 3 | v1 |
| M1 | The real fortress from stored facts: holdings, prices, filed numbers; moat stays fog (R11, decision D-E-moat if a proxy is proposed) | 4 to 6 | v1 |
| M2 | The LLM "Brain", through its own spec, with `ai-use-record.md` filled first (R10, D-T1) | after Sprint 6 | not v1 |

## Sprint 0: Bootstrap (M0 groundwork)

**Goal.** A new repo built from the kit, with its board, guardrails and constitution, and one page verified live.

| Spec | Owner |
|---|---|
| S000 Constitution (`specs/constitution.md`) | AI Enablement Lead |
| **S001** Bootstrap to a live "hello" page behind the full gate (seed spec) | Scrum Master / Product Owner, with the QA and Test Lead |
| S002 Board, labels, issue forms, milestone for Sprint 1 | Scrum Master / Product Owner |
| S003 Merge gate: protect `main`, "CI passed" required (R8, D-Q1), PR checker, linked-issue check | QA and Test Lead; Faiz turns protection on |

**Done test.** S001's criteria pass on the live URL. A direct push to `main` is refused. A PR without the template fails.

## Sprint 1: Walking skeleton (M0)

**Goal.** An empty 3D world, behind a real login, live on Faiz's phone, inside its frame budget from day one.

| Spec | Owner |
|---|---|
| **S401** API and database skeleton (health, one table, one migration) | System Architect |
| **S901** Owner login, closed by default | Compliance Officer, System Architect |
| **S301** Canvas shell, tier switch and budget gate | 3D Tech Lead |
| **S601** Test harness and demo world | QA and Test Lead |
| S701 Spec checker in CI | Scrum Master / Product Owner |

**Done test.** Faiz logs in on his phone and walks in the empty world. The headless draw-call count in CI is under
budget. His look-and-judge notes the frame rate on the real phone. The spec checker runs on every PR.

## Sprint 2: The practice yard (M0)

**Goal.** A newcomer learns the first ideas on a made-up company with no real data. See 01-game-design for the yard's beats.

| Spec | Owner |
|---|---|
| S1xx Practice yard with Mr Market's four days, see 01-game-design | Game Director |
| **S501** Rules package and number contract, then the practice numbers | Economy Lead |
| **S201** First ten minutes: first-run onboarding, Plain view, game voice | Player Experience Lead |
| S9xx Nudge guard: banned-word check in CI | Compliance Officer |
| S702 Look-and-judge list | Scrum Master / Product Owner |

**Done test.** A newcomer finishes or skips the yard on the live app. The banned-word check is green. One real playtest
with the person Faiz named (Aladdin #492 is still open) passes the yard's look ACs. The practice name passed its name
check before any art was made.

## Sprint 3: The courtyard and Mr Market's cart (M0)

**Goal.** Mr Market arrives at the gate with a mood from the sample numbers. Unknown is Masked, a stale price is Asleep (R13).

| Spec | Owner |
|---|---|
| **S101** Mr Market's cart and moods (seed spec) | Game Director |
| S501 Mood thresholds and fog rules on sample data | Economy Lead |
| S2xx Map and the courtyard's doors | Player Experience Lead |

**Done test.** The cart shows each mood on sample data and Masked and Asleep when data is missing or stale. Each mood has a
test named with its AC ID. Nothing rewards opening the app more often or trading.

## Sprint 4: One land per holding (M1)

**Goal.** Faiz's real holdings become lands. Unknown stays fog. Every number comes from tested code.

| Spec | Owner |
|---|---|
| S4xx Holdings import (broker CSV) and facts jobs | System Architect |
| S502 + S504 Rules package, walls and one condition ladder (holdings to world, deterministic) | Economy Lead |
| S9xx Data model minimum (R12 data map: quantity stored, no cost basis) | Compliance Officer, System Architect |
| S1xx First real land, see 01-game-design | Game Director |

**Done test.** Faiz imports his holdings on the live app and sees one land per holding. A holding with missing data shows
fog, never a made-up number. Moat is fog (R11). Each shown number has a test named with its AC ID.

## Sprint 5: The Book of Wisdom and the loop (M1)

**Goal.** What the yard taught works on real lands: write your why, see what changed, come back. See 01-game-design.

| Spec | Owner |
|---|---|
| S1xx The Book of Wisdom and the loop on real holdings | Game Director |
| S506 Rewards for knowing, never activity | Economy Lead |
| S2xx Return visit without streaks | Player Experience Lead |

**Done test.** The loop spec's ACs are verified live. Nothing rewards opening the app more often or trading.

## Sprint 6: Phone, access, trust, and does the method pay? (M1 close)

**Goal.** Fast on a phone, usable with a screen reader, Faiz can take his data out and wipe it, and the method is judged.

| Spec | Owner |
|---|---|
| S3xx Phone tier measured on Faiz's phone | 3D Tech Lead |
| S2xx Screen-reader lines and Plain view for every place | Player Experience Lead |
| S9xx Export and delete | Compliance Officer |
| S6xx Visual checks against the live site (read-only) | QA and Test Lead |
| S703 Method retro: Faiz's minutes per sprint, spec sizes, revisions, rules added and removed | Scrum Master / Product Owner |

**Done test.** The frame rate on Faiz's phone meets the budget at look-and-judge. Export, wipe and import round-trip on
a test account. The retro answers "did spec-driven work save Faiz time?" with numbers and names one ritual to drop.

## Not on this roadmap

- No LLM features in v1 (R10, D-T1). The Brain is tier M2, with its own spec.
- A fifth place, or a place outside the four above (R12, D-G1).
- No normal app pages and no flat game (`workroom/BRIEF.md` section 1).
- Anything without a spec.
