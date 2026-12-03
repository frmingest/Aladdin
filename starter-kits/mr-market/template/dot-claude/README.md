# .claude: the Mr Market agent setup

Rules: `specs/constitution.md`. How to work: `CLAUDE.md`. This file is only the index.

| Folder or file | What is in it |
|---|---|
| `agents/` | 9 agents. Draft: `spec-writer`, `architect`. Build: `engine-builder`, `world-builder`. Check (read-only): `spec-checker`, `constitution-auditor`, `economy-checker`, `player-checker`, `truth-checker`. |
| `commands/` | `/specify`, `/clarify`, `/plan`, `/tasks`, `/implement`, `/review`, `/ship-pr`, `/verify`: one per spec-driven phase. |
| `skills/` | `spec-writing`, `test-from-spec`, `reward-knowing`, `player-experience`, `feel-and-performance`, `security-and-compliance`, `warren-munger`. |
| `standards/` | `3d-world.md` (3D Tech Lead), `player-experience.md` (Player Experience Lead), `economy-and-truth.md` (Economy Lead). |
| `hooks/` | `guard_frozen.py`, `guard_words.py`, `guard_bash.py`, `check_pr.py`, `session_start.py`, and `test_hooks.py` (run in CI). |
| `settings.json` | Deny rules for secrets, force-push and merge; ask rules for edits to guardrail files; the hook wiring. |
| `frozen-versions.sha256` | The list of frozen rule, prompt and schema files (constitution rule 3). Append-only on `main`. |

Who checks a PR: always `spec-checker` (if it has a spec), `constitution-auditor` and `truth-checker`; plus
`player-checker` when `frontend/` changes and `economy-checker` when economy code or a rule file changes.
The paths are in `hooks/check_pr.py`. Builders never check their own work; checkers never fix what they find.

Changing anything here needs Faiz's click (`settings.json` asks). Agent and skill changes are tuned after real use:
count how often each checker runs and finds something, and cut what never earns its tokens.
