# Integrator rulings for round 2 (main session, 2026-12-03)

Round 1 surfaced clashes between drafts. These rulings settle the ones that are the team's to settle, so round 2 aligns in one pass.

Rulings marked **(default, D-xx)** change a rule Faiz set or pick a product direction. The kit adopts the recommendation as its default and lists the question in `DECISIONS-FOR-FAIZ.md`. Write those files so one decision flips cleanly: name the decision ID beside the rule.

## Naming and files

- **R1. Spec files:** `specs/NNN-slug/specification.md`, `plan.md`, `tasks.md`, plus `evidence.md` (QA). Not `spec.md`. Reason: the specdriven.ai name, and the Scrum Master's templates and the QA checker already use it.
- **R2. AC IDs:** `S003-AC2`. Test names start with the AC ID. Each `tasks.md` line lists the AC IDs it covers. `check_ac_coverage.py` is the checker.
- **R3. Spec numbers by area range** (Scrum Master proposal) are adopted, matching the handbook folders:
  - S0xx bootstrap and constitution, S1xx game design, S2xx player experience, S3xx 3D tech, S4xx architecture;
  - S5xx economy, S6xx quality, S7xx process, S8xx agentic, S9xx compliance and security.
  The Scrum Master writes this table into `workflow.md`. Other roles renumber their "First specs" to fit.
- **R3b. Seed specs.** The kit ships a few first specs as `template/specs/NNN-slug/specification.md`. Each uses the Scrum Master's template, has `Status: Draft`, is 1,500 words or fewer, and has AC IDs. They contain no plan or tasks yet: the new repo runs `/clarify` and `/plan` on them as its first real use of the method.
- **R4. Words:** one words file per place (`places/<place>/words.ts`), shared strings in `data/words/`. One words lint replaces per-file wording checks.

## Gates and status

- **R5. Approval (default, D-P1):** Faiz's merge of the spec PR (specification, plan and tasks together) is the approval before code. No separate "Approved by Faiz" line.
- **R6.** After a spec merges, the main session opens the Task issues. At Verify, the main session does the live check with the release checker. Status words: written, PR open, merged, deployed, verified live.
- **R7.** The QA Lead owns the Definition of Done (`template/docs/test-strategy.md`). Others link to it and do not restate it.
- **R8. CI (default, D-Q1):** "CI passed" is the one required check on `main` from the first commit.

## Rules

- **R9. Rule 3 scope (default, D-R1):** frozen means LLM prompts, analysis schemas, rule versions whose output is stored (standing, wall and threshold rules), and strings saved into a record. UI words (labels, dialogue, plates) are edited in place, guarded by a plain-text snapshot and the words lint. Fix `3d-world.md` rule 38 and the Game Director's lessons table to match, citing D-R1. In the new repo every concept starts at v1 with a provenance line naming its Aladdin source.
- **R10. No LLM in v1 (default, D-T1).** Compliance, Architect and Economy agree. The Brain arrives in tier M2 through its own spec, with `ai-use-record.md` filled first.
- **R11. Moat before the Brain:** in v1 the moat is fog, unless the Economy Lead and Game Director agree on a deterministic proxy that passes `economy-and-truth.md` (for example returns on capital against a hurdle over N years, labelled as a proxy). Settle it in round 2 and record the outcome in both files. If you propose a proxy, add it as decision D-E-moat.

## Game

- **R12. v1 world (default, D-G1):** four places: the practice yard, the courtyard with Mr Market's cart at the gate, one land per holding, and the Book of Wisdom. The roadmap uses exactly these.
- **R13. Mr Market's moods:** the Game Director owns the names; the Economy Lead owns the thresholds and fog rules. Names: **Gloomy, Glum, Cheery, Giddy**. When there is no worth range he is **Masked** (unknown is fog). When the price is stale he is **Asleep**. The bands are the margin-of-safety zone. Economy changes "Chirpy" to "Cheery".
- **R14. Advisor names (D-G2):** until Faiz decides, the kit uses role names ("the Oracle", "the Partner"). It does not use Barren or Marlie.
- **R15. Physics (default, D-T2):** v1 drops Rapier for a small circle-versus-box mover, and there is no jump in v1.

## Reuse and docs

- **R16. Copy lists.** Each row is `source<TAB>destination<TAB>note`. Source is relative to the Aladdin root; destination is relative to the new repo root. Only *Reuse as-is* and *Reuse with changes* rows belong here; a "with changes" note says what to change. Owners:
  - the 3D Tech Lead writes `reuse/copy-list-3d.tsv`;
  - the Architect writes `reuse/copy-list-backend.tsv`;
  - the QA Lead writes `reuse/copy-list-quality.tsv`, which also places the kit's own `handbook/06-quality/tools/` files (source prefix `kit:`).
  The main session merges the three into `reuse/copy-list.tsv`, which `bootstrap.sh` reads.
- **R17. Docs mirror (default, D-P3):** no claude.ai project mirror. The repo is the single source.
- **R18. Length:** do not trim for length alone. Cut text that repeats another folder and link to it instead.

## Round 2 rulings (main session, 2026-12-03)

The Game Director's and Economy Lead's round-2 reviews left six points open about Mr Market's cart. They are written into the clarification logs of S101 and S501 as recommended answers, so the new repo's `/clarify` closes them with Faiz.

- **R19. The price-move line:** Plain view only, always paired with the worth-move line (Game Director; it is also Economy's own S501 safeguard "no lone price change"). D-G5.
- **R20. The answer card writes a dated journal line, no reward** (Economy). Closing the card writes nothing. The habit is "write why, look again", so the answer must last.
- **R21. The card opens only on a crossing into Gloomy or Giddy** (Economy). Any mood change would make a daily nudge; fewer interruptions is the safer side.
- **R22. Answer choices are the Game Director's set,** where "Can't tell yet" counts as right. S501 aligns.
- **R23. Pip's Giddy example uses 13** against a high guess of 12. Edge values live in the edge-test criterion only.
- **R24. Standing torches are scrapped** (D-G3). The gates show on each tower. Economy's map row is changed to match.
- **R25. Economy spec numbers:** S501 mood, S502 rules package and contract, S503 owner value range, S504 walls and one condition ladder, S505 returns record (proxy), S506 rewards, S507 practice week. S101 cites S505 for the returns-record tier.
- **R26. Public filings (Architect and Compliance).** A job fetches public filings for tier M1, keeps the extracted facts plus the source URL and a SHA-256 hash, and never stores the file. No upload, no object storage. This meets the Architect's need for company facts and Compliance's "no documents" rule.
- **R27. M2 rows wait.** Copy-list rows whose note starts with "M2" (the LLM Brain) are held back by `bootstrap.sh` until `--include-later`, so the v1 repo carries no dead LLM code.
