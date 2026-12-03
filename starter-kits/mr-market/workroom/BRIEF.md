# Mr Market starter kit: shared brief for every agent (2026-12-02, issue #578)

Read this whole file before you start. It is the same for every agent on the team.

## 1. The mission

Faiz is restarting his game as a **new application called "Mr Market"**. Only the **3D game** survives. The normal app pages (dashboard, holdings list, risk, macro and so on) and the flat 2D "Fortress" game mode do **not** come along as pages. Whatever the 3D game needs from them comes along only as data, rules or engine code behind the world.

We are building a **starter kit**: everything a new, empty repo needs so a new team (Faiz plus Claude Code agents) can start fast and right. That means the technical facts, the system architecture, the game design, the economy, quality and testing, the way of working, and the agents, skills and guardrails.

Three standing orders from Faiz:

1. **Same tech stack**, and **reuse whatever we can** (code, tests, assets, scripts, rules) so onboarding is fast. Every reuse names the exact source path in this repo.
2. **Challenge "why we have it".** You are free, and expected, to scrap or leave behind any feature, rule, ritual, agent or process that does not earn its place. Each scrap gives the reason. Each keep gives the reason too.
3. **Spec-driven development** (specdriven.ai) becomes the way of working. See section 4.

The name: "Mr Market" is Benjamin Graham's parable (The Intelligent Investor) of the moody business partner who offers a price every day. Sometimes the price is silly, and you are free to ignore him. Buffett and Munger built on it. This fits the app's purpose: a Buffett/Munger owner's mind, value versus price, patience, "reward knowing, not trading".

## 2. Hard rules for this task

- **Write only inside `starter-kits/mr-market/`.** Never edit Aladdin's app code, docs, `.claude/` or `.github/`. Never run git commit, push, branch or reset. The main session commits.
- **Write only the files your role owns** (section 6). If you want something in another owner's file, put it in the "Handoffs" section of your own file.
- **Evidence first.** Every claim about today's app names a file path (and a line or doc where useful) that you actually opened in this session. If you did not check it, write "not checked". Never call something built, live or deployed unless you saw it. Read code, not just docs: docs here have been wrong before.
- **No secrets and no real portfolio data** in anything you write: no keys, no real holdings, no real amounts. Use made-up examples (the practice company "Pip's Lemonade" is fine).
- The kit files must be **inert inside Aladdin**: inside `template/` use `dot-claude/` for what will become `.claude/`, `dot-github/` for `.github/`, and `CLAUDE.md.tmpl` for `CLAUDE.md`. Never create a file named `CLAUDE.md` or a folder named `.claude` or `.github` anywhere in the kit. A bootstrap script renames them in the new repo.
- **Plain words** (Aladdin `CLAUDE.md` "Plain words"): answer first, short sentences, one idea per sentence. This is a technical handbook, so technical terms are allowed, but give a few plain words beside a term the first time. Tables are welcome.
- Do not create an artifact, issue, PR or comment. Do not message anyone outside this session.

## 3. What we know already (checked by the main session today)

- Repo: `frmingest/Aladdin`, `main` at `aecf98a`. Stack: FastAPI + SQLAlchemy + Alembic + Postgres (Railway), React 18 + Vite 5 + TypeScript + Tailwind 3, react-router 7, `three` 0.170, `@react-three/fiber` 8.18, `@react-three/drei` 9.122, `@react-three/rapier` 1.5, Vitest 2, Playwright 1.63. LLMs: Google AI Studio (Gemini), Mistral, and a local Ollama worker. Deploy: Railway.
- The 3D game lives at route `/game3d` (`frontend/src/pages/Game3DPage.tsx`, about 2,000 lines) and `frontend/src/game3d/` (504 files, about 32,700 lines of non-test TS/TSX). Many versioned word and plan files have piled up there (`dialogueV1..V8.ts`, `starterPlanV1..V5.ts`, `starterWordsV1..V5.ts`, `siegeYardWordsV1..V3.ts`, and so on) because of Rule 3 ("a used version is never edited").
- Standards: `.claude/standards/game3d-standard.md`, `game-visual-identity.md`, `game-ui-standards.md`, `aladdin-rules.md`. Agents: 13 in `.claude/agents/`. Skills: 9 in `.claude/skills/`. Commands: `ship-pr`, `game-review`, `game-ideas`. Hooks: `block_used_prompt_edit.py`, `require_pr_template.py`. PR checker: `.github/scripts/check_pr_template.py`. CI: `.github/workflows/ci.yml`, `smoke.yml`, `pr-template.yml`, `pr-linked-issue.yml`.
- Docs index: `docs/README.md`. Architecture: `docs/architecture.md`. 3D history: about 120 `docs/game/game3d-*.md` files. Latest 3D strategy: `docs/game/game3d-next-phase-contest-2026-11-28.md` ("Close the loop", Keystone plan). Team: `docs/ops/team-org-chart-2026-11-17.md`. Audits: `docs/ops/agentic-coding-audit-2026-11-01.md`, `docs/ops/claude-setup-assessment-2026-10-09.md`, `docs/ops/rule-contradictions-decided-2026-11-17.md`, `docs/ops/pr-guardrails-2026-11-15.md`, `docs/ops/test-strategy-2026-11-12.md`, `docs/ops/pr-language-review-2026-11-27.md`.
- Known 3D facts from the 2026-11-28 contest doc: courtyard measured 528 draw calls against a 300 budget; shadows and 2x resolution on every device, no phone tier; the practice yard ("Pip's Lemonade") is the starter level.
- Open 3D issues include #574 to #576 (Town Hall council chamber), #552 to #555 (town clean-up, phone tier, phone check, second practice shop), #503 ("one building, one idea"), #499 (practice name check), #492 (who playtests), #464 (screen-reader gate line), #375 (no Buy/Sell wording). Read them with `gh issue view N` if you need them.
- An earlier, different starter kit exists outside git (`aladdin-enterprise-starter-v2.zip`, `00-SETUP-PROMPT.md` at the repo root, for a GitLab/Copilot setting). You may read it for shape. Do not copy its GitLab or company specifics.

## 4. Spec-driven development (specdriven.ai), as read today

specdriven.ai describes a **method**, not a tool. No CLI or commands are named, and nothing is sent to a service. Its six-phase cycle:

| # | Phase | Artifact | Review checkpoint |
|---|---|---|---|
| 0 | Constitution: set the guardrails | `constitution.md`: principles, tech stack, coding standards, security rules | Team agrees on the rules |
| 1 | Specify: what and why | `specification.md`: user stories, acceptance criteria, constraints, no implementation | Product review |
| 2 | Clarify: remove ambiguity | answers written back into the spec (edge cases, empty states, errors) | Developer check |
| 3 | Plan: technical blueprint | `plan.md`: architecture decisions, data models, API contracts, dependencies | Architecture review |
| 4 | Tasks: atomic breakdown | `tasks.md`: small, testable chunks, one PR each (1 to 4 hours), in dependency order | Scope and order review |
| 5-6 | Implement and iterate | code and tests from spec slices; humans check against the spec; after merge, change starts by revising the spec | Commit only when AI and human both validated |

Its principles: the spec is the source of truth ("living contract"); tests and acceptance criteria are embedded in the spec from the start; specs are versioned like code; humans orchestrate and review, AI executes well-defined tasks. It says nothing about multi-agent teams, so our agent roster is our own addition. GitHub's open-source "Spec Kit" follows a very similar phase list; treat that as optional and say "not checked" about its details.

## 5. The target layout of the kit

```
starter-kits/mr-market/
  README.md                     start here (main session)
  00-FIRST-SESSION-PROMPT.md    paste into Claude Code in the new repo (main session)
  DECISIONS-FOR-FAIZ.md         open decisions in one place (main session)
  KEEP-REUSE-SCRAP.md           master table built from your tables (main session)
  bootstrap.sh                  copies template/ into a new repo and renames dot-files (main session)
  review/                       the review of today's app (main session, from your drafts)
  handbook/                     the knowledge, one folder per role (owners below)
  template/                     becomes the new repo's root (owners below)
  workroom/                     this brief, your cross-reviews, provenance
```

## 6. The team and who owns what

| Role (agent) | Owns in `handbook/` | Owns in `template/` |
|---|---|---|
| Game Director | `01-game-design/` | none (seed specs come in round 2) |
| Player Experience Lead | `02-player-experience/` | `dot-claude/standards/player-experience.md` |
| 3D Tech Lead | `03-3d-tech/` | `dot-claude/standards/3d-world.md` |
| System Architect | `04-architecture/` | `docs/architecture.md` |
| Economy Lead | `05-economy/` | `dot-claude/standards/economy-and-truth.md` |
| QA and Test Lead | `06-quality/` | `docs/test-strategy.md`, `dot-github/workflows/ci.yml` |
| Scrum Master / Product Owner | `07-process/` | `specs/_templates/`, `dot-github/ISSUE_TEMPLATE/`, `dot-github/pull_request_template.md` |
| AI Enablement Lead | `08-agentic/` | `CLAUDE.md.tmpl`, `specs/constitution.md`, `dot-claude/` (agents, skills, commands, hooks, `settings.json`; not the standards above) |
| Compliance and Security Officer | `09-compliance/` | `docs/compliance/` |

## 7. What every handbook folder must contain

Your main file is `handbook/<NN-area>/README.md`. Add more files in your folder only when it helps. Aim for 1,500 to 3,500 words in total for the folder. Depth beats length.

`README.md` sections, in this order:

1. **Answer first**: five lines on what Mr Market should do in your area and the biggest change from Aladdin.
2. **What exists today**: the facts in your area, with paths you opened.
3. **Keep / Reuse / Rewrite / Scrap table**: columns `Item | Decision | Why | Source path(s) in Aladdin | Effort`. Decision is one of: *Reuse as-is* (copy the file), *Reuse with changes*, *Rewrite* (keep the idea, new code), *Scrap* (leave behind). Include at least 5 scraps or rewrites with a real "why do we have it?" challenge.
4. **Target design for Mr Market**: what the new version looks like in your area.
5. **Lessons learned**: what went wrong or cost time in Aladdin, and the rule that prevents it now. Cite the doc or issue.
6. **First specs**: the 3 to 6 specs your area needs first, each as one line "Spec NNN: title, why first".
7. **Risks**.
8. **Open decisions for Faiz**: each one a question with your recommended answer.
9. **Handoffs**: what you need from or give to each other role, by role name.

Finish with a three-line summary in your final message to the main session: files written, top 3 recommendations, top open decision.
