# Decisions for Faiz

Every open question from the nine roles, deduplicated. The kit already assumes the recommended answer, so you only need to reply where you disagree.

**The top 8 are decided: Faiz said yes to all eight on 2026-12-03.** They are the first eight rows of the new repo's log (`template/specs/decisions.md`). D-08 decides that the name check happens; the check itself is still to do, before anything is public. The groups below the top 8 are still open; the kit keeps assuming their recommended answers.

How to answer: reply in a Decision issue (`.github/ISSUE_TEMPLATE/decision.yml` in the new repo) or in chat, e.g. "D-01 yes, D-04 no: keep versioned words". Each row names the kit files that assume the recommendation, so one answer flips cleanly.

## The top 8: decided, yes to all (Faiz, 2026-12-03)

| ID | Question | Recommended | Why, in one line | Raised by | Kit files that assume it |
|---|---|---|---|---|---|
| **D-01** (D-G1) | Is v1 only four places: the practice yard, the courtyard with Mr Market's cart at the gate, one land per holding, and the Book of Wisdom? | **Yes** | The smallest world that closes the loop. More places open after a newcomer playtest passes. | Game Director | `handbook/01-game-design/places-catalogue.md`, `handbook/07-process/roadmap.md` |
| **D-02** (D-T1) | No LLM in v1? The "Brain" comes back in tier M2 through its own spec. | **Yes** | The world needs no LLM. Dropping it removes Gemini, Mistral, the prompt log and most outbound data. | Architect, Compliance, AI Enablement | `template/docs/architecture.md`, `template/specs/constitution.md` rule 4, `template/docs/compliance/ai-use-record.md` |
| **D-03** (D-E-moat) | Until the Brain returns, does each tower show a "Returns record (proxy)" ring, or plain fog? The ring counts the years out of the last 5 that return on capital beat your hurdle: Strong 5, Mixed 3 or 4, Thin 0 to 2. It is fog when the data is thin, and is never called "moat". | **The labelled proxy** | Today the moat is the one shape the LLM sets. The proxy is pure arithmetic, says its limit in the label, and never feeds the mood or any reward. One setting flips it to fog. | Economy, Game Director, Architect | `handbook/05-economy/README.md` §4.3b, `economy-and-truth.md`, spec S501 |
| **D-04** (D-R1) | Stop freezing UI words? Words get edited in place and checked by a snapshot and a words lint. Prompts, schemas, stored-result rules and saved strings stay frozen. | **Yes** | 73 versioned word files and nothing ever reads which version was shown. Narrows your Rule 3 extension of 2026-11-17 (#378). | Player Experience, Process, AI Enablement | `constitution.md` rule 3, `3d-world.md` rule 38, `player-experience.md`, `dot-claude/hooks/guard_frozen.py` |
| **D-05** (D-P1) | Is your merge of one spec PR (specification, plan and tasks, 1,500 words or fewer) the only approval before code? Look-and-judge becomes once per sprint on your phone (about 20 min). | **Yes** | You review intent once, before code, instead of 400 small PRs merged in about 10 minutes each. | Process | `handbook/07-process/workflow.md`, `dot-claude/commands/*.md`, PR template |
| **D-06** | Whose worth range sets Mr Market's mood: the app's DCF range, or your own written range? | **App's range in v1; yours wins once written** | v1 works on day one, and your own judgement takes over when you write it. | Economy | spec S501, `economy-and-truth.md` |
| **D-07** | Nine agents instead of thirteen? Models: opus for the two drafters, haiku for `truth-checker`, sonnet for the rest. The four long persona skills stay in your account only. | **Yes** | Typical PR runs 3 to 5 checkers that are all needed, instead of a 12-row table with half skipped. | AI Enablement | `handbook/08-agentic/agent-roster.md`, `dot-claude/agents/` |
| **D-08** | Check the name "Mr Market" in trademark registers before anything is public (Patentstyret, EUIPO, WIPO, app stores, domains). | **Yes, before sharing anything** | It is a widely used Graham term and may be someone's mark. Not searched in this session. | Compliance | `handbook/09-compliance/README.md` §8 |

## Game and player experience

| ID | Question | Recommended | Raised by |
|---|---|---|---|
| D-G2 | Advisor names: keep the parody names Barren and Marlie (your 2026-11-22 call, #476), or new original names? The kit uses "the Oracle" and "the Partner" until you decide. | New original names | Game Director |
| D-G3 | Scrap the numbered Standing level and its torches, and show its gates on each tower? | Yes | Game Director |
| D-G4 | Remove "your price is in range" (the lit stall, watchlist `buy_zone`) from the game? | Yes: closest thing to a trade prompt | Game Director, Economy |
| D-G5 | Show the price change since a decision only in Plain view, not on the look-back card? | Yes | Game Director |
| D-G6 | Leave the duel (Trial by combat) behind? | Yes: it rewards speed and carries no fact | Game Director |
| D-G7 | Scrap First Steps and the Quest log list, keeping one goal strip plus the Book? | Yes | Player Experience |
| D-G8 | "Where to?" becomes a map of places only (no flat pages)? | Yes | Player Experience |
| D-G9 | Doors locked by Book pages for newcomers, with Skip always one tap (your #551 choice)? | Yes | Player Experience |
| D-G10 | Plain view doubles as the no-WebGL fallback and the screen-reader route? | Yes | Player Experience |

## Economy

| ID | Question | Recommended | Raised by |
|---|---|---|---|
| D-E2 | Cost of equity: CAPM with beta, or one fixed, versioned owner hurdle rate (for example 10 %)? | Fixed hurdle: beta is Mr Market's own past mood | Economy |
| D-E3 | Tower size: market weight with a dead band in v1, look-through owner earnings later? | Yes | Economy |
| D-E4 | Restart every rule version at v1 in the new repo, with a line naming its Aladdin source? | Yes | Economy, Game Director |
| D-E5 | Park the Printer, the macro sky and the Weather Tower? | Yes | Economy |
| D-E6 | A Book page needs a first-try right answer on a two-part card (luck at most 1 in 9)? | Yes | Economy |

## Technology

| ID | Question | Recommended | Raised by |
|---|---|---|---|
| D-T2 | Drop Rapier for a small circle-versus-box mover, and no jump in v1? | Yes: saves about 0.74 MB gzip | 3D Tech |
| D-T3 | Owner passphrase login with an HttpOnly cookie, instead of the key in the bundle? | Yes | Architect, Compliance |
| D-T4 | Which phone is the reference device, and will you run the one-hour phone check (#553 style) before spec S301 ships? | Your own phone; yes | 3D Tech |
| D-T5 | How many holding themes in v1? | One (the lemonade stall) plus one generic | 3D Tech |
| D-T6 | Ink outline on phones? | Characters only; confirm on a real screenshot | 3D Tech |
| D-T7 | Player progress stored on the server (one small table), not in the browser? | Yes | Architect |
| D-T8 | Sample town uses made-up names only, never real tickers? | Yes | Architect |
| D-T9 | Carry your Aladdin journal entries and tripwires across once, by an export you run? Nothing else moves. | Yes | Architect |
| D-T10 | Leave Ollama and the PC worker behind; scheduled jobs run on Railway? | Yes | Architect |
| D-T11 | Keep Aladdin running read-only for two months, then archive it? Mr Market never calls Aladdin. | Yes | Architect |

## Quality and process

| ID | Question | Recommended | Raised by |
|---|---|---|---|
| D-Q1 | "CI passed" is the one required check, and `main` is protected from the first commit? | Yes (only you can switch protection on) | QA, AI Enablement |
| D-Q2 | Headless draw-call count blocks a PR once each place is calibrated on a real GPU? | Yes | QA |
| D-Q3 | Whole playthroughs run nightly, out of the PR gate? | Yes | QA |
| D-Q4 | Visual comparison blocks for HUD screenshots after 20 green nights; the 3D canvas stays report-only? | Yes | QA |
| D-P2 | A sprint is one roadmap step with a goal and a done test, aimed at one week, closed by two weeks at most? | Yes | Process |
| D-P3 | Drop the claude.ai project mirror; the repo is the single source? | Yes | Process |
| D-P6 | Name the newcomer who plays the first ten minutes before Sprint 2 starts (#492 is still open in Aladdin)? | Yes | Process, Player Experience, QA |
| D-A2 | Agents may change `.claude/`, `CLAUDE.md`, the constitution and CI only after your click? | Yes | AI Enablement |

## Compliance

| ID | Question | Recommended | Raised by |
|---|---|---|---|
| D-C2 | Store quantity and value, but no cost basis, acquired date or notes, unless a spec names the rule that needs them? | Yes | Compliance, Architect |
| D-C3 | Keep Railway for v1, and check its region and backups in the dashboard? | Yes | Compliance |
| D-C4 | Which single price source? yfinance for the owner-only prototype, flagged as unlicensed, replaced before any sharing? | Yes | Compliance |
| D-C5 | Which tool made Aladdin's 2D pictures, and may they be used? If unknown, Mr Market does not carry them. | Leave them unless the terms are found | Compliance |
| D-C6 | Will anyone but you ever use Mr Market? If yes, stop and get a real legal answer first. | No, for v1 | Compliance |
| D-C7 | Adopt the banned-word list and the one-line "not advice" disclaimer as written? | Yes | Compliance |

## Already settled by the team

Clashes between the roles that were theirs to settle are in `workroom/RULINGS.md`, for example the spec file names, AC ID format, spec number ranges and mood names. Say if you want any of them reopened.
