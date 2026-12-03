# Mr Market starter kit

Issue #578 · written 2026-12-02 to 2026-12-03 · status: **written, not used yet** (no Mr Market repo exists, and nothing in Aladdin's app changed).

## In plain words

This kit restarts the 3D game as a new app called **Mr Market**. Only the 3D world survives. The normal pages and the flat game mode stay behind.

The kit holds a review of Aladdin, a design for the new game, the reasons for every keep and scrap, and a ready-made repo. That repo comes with its rules, agents, checks and first specs. Work is spec-driven: you approve a short spec before any code is written.

The top 8 decisions are answered: yes to all, on 2026-12-03. They start the new repo's decisions log.

## Use it in four steps

1. **Read and decide** (about 30 minutes).
   - `review/aladdin-review-2026-12-02.md` explains what we learned.
   - `DECISIONS-FOR-FAIZ.md` lists the questions. The top 8 are answered (yes to all, 2026-12-03). The rest keep their recommended answers until you say otherwise.
2. **Create the repo.** Run this on your machine, from this folder:
   ```bash
   ./bootstrap.sh ../../../mr-market --reuse ../..
   ```
   It refuses a folder that already has files in it. It copies `template/` and renames the inert names. It copies the reused Aladdin files listed in `reuse/copy-list.tsv` and the handbook into `docs/handbook/`. Then it runs `git init`. It never adds a remote, commits or pushes. Check first with `./bootstrap.sh --check ../..`.
3. **Make the GitHub repo yourself** (private), and add it as the remote. Agents never create repos.
4. **Open the new folder in Claude Code** and paste `00-FIRST-SESSION-PROMPT.md`. Sprint 0 starts with spec S001.

## What is in the kit

| Path | What it is | Owner |
|---|---|---|
| `review/` | The review of Aladdin and its game: what worked, what did not, with numbers | main session |
| `DECISIONS-FOR-FAIZ.md` | Every open question, deduplicated, top 8 first, each with a recommendation | main session |
| `KEEP-REUSE-SCRAP.md` | 193 items from 9 areas: reuse as-is, reuse with changes, rewrite or scrap, each with its why | main session, from the roles' tables |
| `handbook/01-game-design/` | The game: Mr Market at the gate, the core loop, the four v1 places, the places catalogue | Game Director |
| `handbook/02-player-experience/` | Onboarding, controls, words, access, the "readable place" ladder | Player Experience Lead |
| `handbook/03-3d-tech/` | Engine, folders, budgets, phone tier, assets, reuse manifest | 3D Tech Lead |
| `handbook/04-architecture/` | Backend the world needs, one world state, tiers M0 to M2, backend manifest | System Architect |
| `handbook/05-economy/` | How numbers become the world, the finance engine, Mr Market's mood, rewards | Economy Lead |
| `handbook/06-quality/` | Test layers, CI under 10 minutes, AC traceability, tools | QA and Test Lead |
| `handbook/07-process/` | The spec-driven workflow, board, roadmap Sprint 0 to 6 | Scrum Master / Product Owner |
| `handbook/08-agentic/` | Constitution, nine agents, commands, hooks, skills: what changed and why | AI Enablement Lead |
| `handbook/09-compliance/` | Data map, vendors, AI use, asset licences, anti-gamification rules, security | Compliance and Security Officer |
| `template/` | The new repo's root (see below) | each role, for its own files |
| `reuse/copy-list.tsv` | Every Aladdin file to copy, with its destination and what to change | 3D Tech, Architect, QA |
| `bootstrap.sh` | Builds the new repo from all of the above | main session |
| `workroom/` | How the team worked: the brief, the rulings, each role's cross-review | everyone |

### `template/`: the new repo on day one

| Path in the new repo | What it is |
|---|---|
| `CLAUDE.md` | About 115 lines: session routine, workflow, guardrails, status words, machine notes. Points to the constitution. |
| `specs/constitution.md` | The one home of the rules (phase 0). Each rule says how it is checked. |
| `specs/decisions.md` | The decisions log, starting with the top 8 answered on 2026-12-03 |
| `specs/_templates/` | `specification.md`, `plan.md`, `tasks.md`, `decisions.md` |
| `specs/001`, `101`, `201`, `301`, `401`, `501`, `601`, `901` | Eight seed specs, `Status: Draft`, ready for `/clarify` |
| `.claude/agents/` | 9 agents: 2 draft, 2 build, 5 check |
| `.claude/commands/` | `/specify`, `/clarify`, `/plan`, `/tasks`, `/implement`, `/review`, `/ship-pr`, `/verify` |
| `.claude/hooks/` | Frozen-file guard, words guard, bash guard, PR check, session start, with their tests |
| `.claude/skills/` | 7 skills, including `spec-writing`, `test-from-spec`, `reward-knowing` and `warren-munger` |
| `.claude/standards/` | `3d-world.md`, `player-experience.md`, `economy-and-truth.md` |
| `.github/` | CI (one required check, "CI passed"), PR template, issue forms (Spec, Task, Bug, Decision) |
| `docs/` | `architecture.md`, `test-strategy.md`, `compliance/` (data map, vendors, AI use, asset licences, banned words) |
| `frontend/perf/budgets.json` | Draw-call, triangle and byte budget per place and tier |

**Why `dot-claude`, `dot-github` and `CLAUDE.md.tmpl`?** Inside Aladdin these names stay inert. If they were real `.claude` or `CLAUDE.md` files, Aladdin's own Claude Code sessions would load Mr Market's rules. `bootstrap.sh` renames them.

## The method: spec-driven development

From specdriven.ai: the spec is the source of truth, and tests come from it. Humans approve, agents carry out well-defined tasks. The site describes the method only; no tool is needed and nothing is sent anywhere.

| Phase | Command | Artifact | Who writes | Gate |
|---|---|---|---|---|
| 0 Constitution | (Decision issue) | `specs/constitution.md` | main session | Faiz merges |
| 1 Specify | `/specify` | `specification.md`: stories, Given/When/Then ACs with IDs (`S101-AC2`) | `spec-writer` | none yet |
| 2 Clarify | `/clarify` | answers written into the spec | `spec-writer` | `spec-checker` reads it cold |
| 3 Plan | `/plan` | `plan.md`: decisions, data, API, tests, rollback | `architect` | `constitution-auditor`, `economy-checker` |
| 4 Tasks | `/tasks` | `tasks.md`: 1 to 4 hour tasks, one PR each | `architect` | `spec-checker`; **Faiz merges the one spec PR** |
| 5 Implement | `/implement`, `/review`, `/ship-pr` | code and tests; test names start with the AC ID | `engine-builder`, `world-builder` | CI passed, the checkers, Faiz merges |
| 6 Verify | `/verify` | live check, look-and-judge once a sprint | main session | Faiz on his phone |

Our additions to the method: the nine-agent roster, AC-to-test traceability checked in CI, and hooks that refuse a task PR whose spec is not merged. Details: `handbook/07-process/workflow.md` and `handbook/08-agentic/agent-roster.md`.

## How the kit was made

1. **Brief.** One shared brief for all roles (`workroom/BRIEF.md`).
2. **Round 1: map.** Nine role agents each mapped one area of Aladdin in code and wrote their handbook folder and template files.
3. **Round 2: cross-review.** Each role read the others' drafts and wrote a review: agreements, conflicts, challenges and accepted handoffs. Then it fixed its own files and wrote one seed spec. Clashes went to the integrator, who settled them in `workroom/RULINGS.md`.
4. **Integration.** The main session wrote the review, the decisions list, the master table, this README, the bootstrap script and the first-session prompt.

Round 1 ran on one model, with each agent holding its full research context. Two usage-limit stops interrupted the work. Round 2 restarted the remaining roles as fresh agents on a lighter model, working from the files round 1 wrote. Every role still wrote its own review.

## What was not checked

- No browser run, no real GPU and no phone. 3D findings come from code, headless runs and one local build.
- What is deployed on Railway was not checked.
- The trademark check (D-08), Railway terms, price-source terms and regulator texts were not read.
- `bootstrap.sh` was test-run into a scratch folder only; no real Mr Market repo has been made. In that scratch repo the hook tests (30) and the tool tests pass, and the settings, budget and YAML files parse. It copied 281 files and held back 39 for tier M2. It listed 31 copied files that still name real exchange tickers: the first session replaces them (D-T8).
- The template's CI has not run on GitHub. Lines marked `FILL` need the new repo's paths.
