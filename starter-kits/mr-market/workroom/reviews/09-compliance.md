# Cross-review: Compliance and Security Officer (round 2, 2026-12-03)

## Agree

- Architect: no LLM in v1 (R10), owner login by cookie on one origin, no CORS, refuse to start without auth, no account number, file hash not the file. Matches my baseline.
- Game Director and Economy: rewards for knowing, never activity; "in your range" instead of buy zone (#375).
- Economy: the three-line "not gamified trading" rules match my 4.5 rules 1 to 6.
- Player Experience and QA: one words lint replaces 46 copies (R4). I supply its list.
- Constitution rules 5, 6, 7, 9 and section 5 say what I wrote.
- 3D Tech: the app loads no third-party runtime asset.

## Conflicts

| What | With | Ruling | Fix |
|---|---|---|---|
| Player Experience says "mr market" is a banned grown-up word in the yard's tests | Game Director (app name) | open | `banned-words.txt` allows "Mr Market". PX must drop it from its own list |
| Position fields: quantity and cost basis | Architect | open, settled by agreement | Quantity stored (value is price times quantity in code). No cost basis, acquired date or notes. Data map updated; Architect please confirm |
| Game Director keeps "Send the surveyor" and notifications are silent; Economy says "no notification" | none | none | no conflict |
| Constitution rule 3 scope (UI words editable) vs banned-words | R9 | R9 | Words are edited in place; the lint gates them |

## Challenges

- **Scrap the 2D "Stitch" art in the kit unless Faiz names the tool and terms.** Player Experience scraps the art rules but the pictures may still be copied via the copy lists. Why: ownership and terms are unrecorded (`asset-licences.md` section 2).
- **3D Tech keeps Kenney `.ogg` sounds as scrap, keeps licence text.** I agree. Keep the licence text only while a file ships.
- **Architect keeps `llm_prompt_log` (30 days) in M2.** I would not copy the table. At M2, make it a hash plus token counts, with full text opt-in and short retention.
- **QA's dependency audit stays "report only".** I would make high findings fail the build.
- **Game Director keeps the "Magic Lamp" act as "Send the surveyor".** Fine if it never means "go buy". Needs the nudge check.
- **Economy keeps the temperament meter** (rewrite). I would scrap it if it still scores holding through a fall; that is a reward for inaction, which also steers behaviour.

## Handoffs

Accepted:
- Game Director: Mr Market's banned words. Done: `banned-words.txt`.
- Player Experience: whether accessibility law applies to a personal app. Not checked. Likely not (private use), but it must be a real answer if shared. Added to my risks as unverified; no text change.
- 3D Tech: verify pack licences. Done for those named in `CREDITS.md`; the licence files were not each opened ("not checked").
- QA: fixture worlds hold made-up data; I need a real fixture check, see gap 5.
- Scrum Master: nudge, data and name checks are in the spec template. Seen and used.

## Guardrail check: gaps

Does the kit enforce my baseline and gamification rules? Partly. Gaps:

1. **Words lint is not wired.** CI (`template/dot-github/workflows/ci.yml`) has no words-lint step, and no hook reads `banned-words.txt`. Constitution rule 6 says "CI banned-word check" but nothing runs it. Owner: QA writes the step; AI Enablement adds the hook.
2. **gitleaks:** CI line 325 has a `# FILL` for a config. The kit has no `.gitleaks.toml` and no `.pre-commit-config.yaml`, so no local block on `.env`, uploads or real-data files. Only `guard_bash.py` blocks reading `.env`. Owner: AI Enablement and QA.
3. **Dependency audit is "report only"** and there is no licence report. I want `--audit-level=high` failing, plus `pip-licenses` and `license-checker`. Constitution section 5 promises it.
4. **No asset gate.** Rule 9 says every asset has a licence row; no script or CI job checks `public/` and `src/assets/` against `asset-licences.md` (Spec 903). The 3D Tech asset pipeline should call it.
5. **No real-data check.** Nothing fails a commit that holds a holding-like fixture or screenshot. Suggest a fixtures-only-made-up test and a pre-commit block on images outside `docs/` and `e2e/`.
6. **No test that every route is closed.** Seed S901-AC3 asks for it; no CI job yet. Also no bundle-secret scan and no third-party-request check (S901-AC10).
7. **Security headers and self-hosted fonts** are not in the Architect's nginx text.
8. **Rate limit on any LLM route:** not needed now (R10); keep it as a rule inside the M2 spec.
9. **The constitution-auditor** diffs dependencies, but nothing checks that a new vendor row appears in `third-party-register.md` in the same PR. Add to `check_pr.py` or the PR template.
