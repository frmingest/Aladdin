# Cross-review: System Architect (round 2, 2026-12-03)

## Agree

- QA Lead: one fixture world serves CI and laptops; a Postgres CI job for DB tests. Taken as the one fixture in architecture §7.
- Economy Lead: all thresholds in one place, one generated contract tested both sides. It fits `engine/` having no database imports.
- Compliance: no LLM in v1 (R10), no account numbers, file hash not file, closed by default, one origin.
- Game Director and R12: four places in v1, so `places` in the world state lists exactly those.
- 3D Tech: one `useWorld()` hook over `/api/world` and no Rapier in v1 (R15), which removes a client-side rule.
- Scrum Master: `specification.md`, R3 number ranges, seed specs without a plan.

## Conflicts

| What | With | Ruling | Fix |
|---|---|---|---|
| Positions table: quantity and cost basis | Compliance | open, settled by agreement | Confirmed: `positions` stores quantity only. No cost basis, acquired date or notes. Table list in `architecture.md` §5 now says so. The import note in the copy list says the same |
| My layout kept thresholds in `engine/tables/*_v1.py` | Economy (own package) | R9 | New `rules/` package with `export_contract.py`. Tables in the copy list now land in `engine/tables/`; at the first Economy spec they move into `rules/` (S501) |
| S901 says the walking skeleton is "S401" | Compliance | R3 | My S401 is world state. The skeleton should be S400. Compliance and Scrum Master please change that one line |
| My spec files were called `spec.md` in the layout | R1 | R1 | Fixed to `specification.md` |
| Mr Market moods: my world state had no mood field names | R13 | R13 | S401-AC6 uses Masked and Asleep; the mood itself is a rules output |

## Challenges

- **QA keeps `ruff format --check` and a fixture check in the same CI job.** I would split the fixture check into its own step so a failure names itself.
- **Economy wants a frames table soon.** I keep it "later". The world is rebuilt each request; frames add a job and storage before any spec needs history.
- **Compliance asks for stricter dependency audit.** I agree and would add it to the CI spec. Adding it costs one line.
- **Player Experience's `/plain` as a separate route.** I keep it: it is the no-WebGL fallback, and it reads the same world state.
- **I would scrap** the 44-migration history and keep one migration 0001. Nobody objected.

## Handoffs

- **QA Lead (fixture world, `--check`):** accepted. `world/fixtures/sample_town_v1.json`, `scripts/check_fixtures.py --check`, written into architecture §4 and §7 and as S401-AC3 and AC4. The exact fixture file schema is for the S401 plan.
- **Economy Lead (rules package, contract):** accepted. `rules/` plus `contract/rules_v1.json`, stale-file backend test, frontend test of the values it uses (architecture §4). S501 owns the content.
- **Compliance (positions fields):** confirmed above.
- Copy list: `reuse/copy-list-backend.tsv` has 193 rows. Every source exists (checked with `test -e`). Tests were located by file name under `backend/tests`. The frontend client and `lib/types.ts` are rewrites, so they are not listed.
- Not checked: the contents of copied test fixtures (rule 4 in the manifest still applies).

Files changed, conflicts open, needs Faiz: see the report.
