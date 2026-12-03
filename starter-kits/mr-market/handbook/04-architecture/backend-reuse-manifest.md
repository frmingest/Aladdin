# Backend reuse manifest

Source: Aladdin `main` at `aecf98a`. Left column paths start at the Aladdin repo root. Right column paths are
in the new repo layout (`template/docs/architecture.md` §4). Tier: **M0** skeleton and sample town, **M1** real
fortress, **M2** the Brain, **later** after M2.

How to copy:

1. Copy a file only when the spec that needs it starts. Bring its tests in the same PR.
2. Put one provenance line at the top: `# Source: Aladdin <path> at aecf98a`.
3. A rule table copied from Aladdin `vN` becomes Mr Market `v1`. The provenance line names the old version.
4. Before copying any test fixture, check it holds no real holdings, amounts or account numbers (Compliance).
5. Import checks below were done with `grep` in this session. Effort assumes the new folder names.

## A. Reuse as-is (copy, fix import paths only)

These files import nothing from the database or a provider (checked with `grep` for `Session`, `db.` and `provider`).

| Aladdin file | New place | Tier | Tests to bring |
|---|---|---|---|
| `backend/app/services/calculations.py` | `backend/app/engine/calculations.py` | M1 | `tests/unit/test_calculations.py`, `test_calculations_risk.py` |
| `backend/app/services/metrics.py` (imports `calculations` only) | `engine/metrics.py` | M1 | `test_metrics.py` |
| `backend/app/domain/financial_metrics.py` | `engine/financial_metrics.py` | M1 | `test_financial_metrics.py` |
| `backend/app/services/valuation/dcf.py`, `growth.py`, `financials.py`, `price_assumes.py`, `discount_rate.py` | `engine/valuation/` | M1 | `test_dcf.py`, `test_growth.py`, `test_price_assumes.py`, `test_discount_rate.py` |
| `backend/app/services/portfolio_import/csv_parser.py` (imports `domain/errors.py`) | `records/imports/csv_parser.py` | M1 | `test_portfolio_csv_parser.py` (check fixtures first) |
| `backend/app/domain/errors.py`, `sectors.py`, `period_dates.py` | `engine/` | M0 | none listed |
| `backend/app/services/documents/extraction/base.py`, `numbers.py`, `accepted_tag_rules.py` | `facts/filings/extraction/` | M1 | `test_extraction_numbers.py` |
| `backend/app/timing.py` | `backend/app/timing.py` | M0 | none today: write one |
| `backend/app/config/log_hygiene.py` | `config/log_hygiene.py` | M0 | `test_log_hygiene.py` |
| `backend/app/models/base.py`, `models/types.py` (GUID shim, only if tests stay on SQLite) | `models/` | M0 | none listed |
| `backend/alembic/env.py`, `alembic/script.py.mako`, `backend/alembic.ini` | same | M0 | CI up/down/up job |
| `docker/backend-entrypoint.sh` | `docker/backend-entrypoint.sh` | M0 | used by the `api` service only; `jobs` overrides the command |
| `backend/tests/conftest.py` ("never read the local `.env`") | same | M0 | n/a |

## B. Reuse with changes

| Aladdin file(s) | New place | Tier | Change | Tests |
|---|---|---|---|---|
| `services/game/rules.py`, `temperament.py`, `advisors.py`, `siege.py`, `standing.py`, `sensitivity.py`, `rituals.py` | `engine/world_rules/` | M0 to M1 | They import API schemas (`app.schemas.game`) and type classes kept in v1 table files (`standing.py:14` imports `standing_v1.StandingRules`; `siege.py:26` imports `siege_scenarios_v1.SiegeScenarios`). Move types to `engine/world_rules/types.py`. Drop `verdict_rating`. | `test_game_rules.py`, `test_game_temperament.py`, `test_game_advisors.py`, `test_game_siege.py`, `test_game_standing_v3.py`, `test_game_sensitivity.py`, `test_game_rituals.py` |
| `domain/game_mapping/v2.py`, `standing_v3.py`, `siege_scenarios_v4.py`, `margins_v1.py`, `advisor_lines_v1.py`, `retention_v1.py`, `rituals_v1.py`, `time_and_filings_v1.py`, `value_types.py`, `registry.py` | `engine/tables/*_v1.py` | M0 | Live versions only (`config/settings.py:250-270`), each renamed v1 with provenance | `test_game_registry.py`, `test_game_margins.py`, `test_game_retention.py`, `test_game_time_and_filings.py` |
| `domain/valuation_assumptions/v5.py`, `value_types.py` | `engine/tables/valuation_assumptions_v1.py` | M1 | Live version only (`settings.py:245`) | `test_valuation_assumptions.py`, `test_valuation_guardrails.py` |
| `services/game/state.py` | `world/gather.py` + `world/build.py` | M0 to M1 | Already split into gather and pure build. Drop metals, snapshots, LLM verdict; read the new tables; cap queries | `test_portfolio_overview.py`, parts of `tests/integration/test_game_api.py` |
| `schemas/game.py` (649 lines) | `schemas/world_v1.py` | M0 | One `WorldStateV1` from `TowerOut`, `VaultOut`, `StandingOut`, and the rest. No metals, no verdict | contract test (new) |
| `services/game/siege_view.py` | `world/siege.py` | M1 | Takes the built world; no second `get_game_state` | `tests/integration/test_game_siege_api.py` (adapt) |
| `api/storm_drill.py`, `models/storm_drill.py`, `schemas/storm_drill.py` | `api/records.py`, `models/`, `schemas/` | M1 | Route moves to `/api/drills` | `test_storm_drill_api.py` |
| `services/journal.py`, `services/game/ritual_inputs.py` | `records/journal.py` | M1 | No `then_and_now` until M2 | `test_journal_outcomes.py`, `test_journal_api.py` |
| `services/thesis/tripwires.py`, `monitor.py`, `nightly.py`, `metrics_registry.py`, `prices.py` | `records/tripwires/` | M1 | The nightly check becomes a job; prices from `price_points`; no analysis-run link until M2 | `test_thesis_tripwires.py`, `test_thesis_monitor.py`, `test_thesis_nightly.py`, `test_thesis_metrics_registry.py` |
| `services/valuation/holding_valuation.py` (903 lines, 35 provider references), `board.py`, `multiples.py` | `engine/valuation/` + `world/land.py` | M1 | No provider calls inside: stored price, FX and risk-free rate come in as arguments | `test_holding_valuation.py`, `test_valuation_board.py`, `test_valuation_trading_currency.py`, `test_multiples.py` |
| `services/documents/extraction/ixbrl.py`, `ixbrl_slim.py` | `facts/filings/extraction/` | M1 | Line 39 imports `CONCEPT_MAP` from `providers/sec_edgar_provider.py`: move that map to `facts/filings/concepts.py`. Keep the hardened parser (lines 1472-1473) unchanged | `test_extraction_ixbrl.py`, `test_extraction_ixbrl_debt.py`, `test_ixbrl_slim.py` |
| `services/holding_facts.py` | `facts/filings/facts.py` | M1 | Reads `financial_facts` | (covered by world tests) |
| `services/filings/newsweb_annual_report.py`, `newsweb_report_fetch.py`, `eligibility.py`; `providers/newsweb_filing_provider.py`, `newsweb_provider.py` | `facts/filings/newsweb.py`, `providers/` | M1 | A job plus one desk action. Store source URL and SHA-256, not the file (no R2) | `test_newsweb_report_fetch.py`, `test_newsweb_filing_provider.py`, `test_newsweb_provider.py` |
| `services/market_data/price.py`, `fx.py`, `shares.py`, `splits.py`, `beta.py`, `sanity.py`, `common.py`, `currency_check.py`; `services/risk/price_history.py`, `sensitivity_history.py` | `facts/market/` | M1 | Split each `get_or_refresh_*` into `read_*` (requests) and `refresh_*` (jobs only) | `test_share_count.py`, `test_splits_and_sanity.py`, `test_risk_price_history.py`, `test_sensitivity_history.py` |
| `providers/base.py`, `factory.py`, `rate_limit.py`, `yfinance_provider.py`, `fred_risk_free_rate_provider.py`; `domain/risk_free_rate_series.py` | `providers/`, `facts/rates/` | M1 | Keep market, filings and rates interfaces only (LLM in M2) | `test_fred_risk_free_rate_provider.py` |
| `services/portfolio_import/ingestion.py` | `records/imports/positions.py` | M1 | Do not store the CSV; keep its hash. No account numbers | `test_portfolio_import_ingestion.py` |
| `domain/instrument_types.py` | `engine/instrument_types.py` | M0 | Slim to stock, fund and other | `test_instrument_types.py` |
| `services/ticker_catalogue.py`, `domain/ticker_catalogue.py`, `providers/yfinance_catalogue.py`; `services/watchlist.py` | `facts/catalogue/`, `records/watchlist.py` | M1 late | Watchlist price tag computed by the engine | `test_ticker_catalogue.py`, `test_catalogue_api.py`, `test_watchlist.py` |
| `services/job_status.py` | `jobs/runs.py` | M0 | Own `job_runs` table instead of `app_settings` keys (it imports `AppSetting`, `MacroSeriesStatus`, `ComputedSnapshot`) | `test_job_status.py` |
| `config/database.py`, `config/settings.py` | `config/` | M0 | About 20 settings; rule versions as code constants | new |
| `backend/Dockerfile`, `frontend/Dockerfile`, `docker/docker-compose.yml` | same | M0 | No `pytest` in the image; nginx proxies `/api` to the api service; no `VITE_API_KEY`; keep the inline nginx heredoc (its comment explains why) | CI build |
| `backend/requirements.txt`, `requirements-dev.txt`, `pyproject.toml` | same | M0 | Drop `pymupdf`, `python-pptx`, `openpyxl`, `boto3` for v1; `google-genai`, `mistralai` return in M2 | CI |
| M2 Brain: `services/analysis/{blind_pass,reconciliation_pass,evidence_packet,packet_budget,pipeline,queue,readiness,latest,notes,paths,target_check}.py`; `prompts/analysis/blind_v2.md`, `reconciliation_v2.md`; `domain/analysis_schema/v1.py`, `domain/analysis_assumptions/v1.py`; `providers/google_ai_studio_provider.py`, `mistral_provider.py`, `gemini_retry.py`, `mistral_retry.py`, `budget.py`, `ledger_budget.py`, `ledger_recording.py`; `services/llm_ledger.py`, `llm_prompt_log.py`, `llm_errors.py`, `then_and_now.py` | `brain/`, `prompts/`, `providers/` | M2 | Equity path only. New schema v1 with no Buy/Sell verdict. Queue run by the jobs service, no Ollama | `test_analysis_pipeline.py`, `test_analysis_queue.py`, `test_analysis_readiness.py`, `test_evidence_packet.py`, `test_packet_budget.py`, `test_budget.py`, `test_llm_ledger.py`, `test_llm_prompt_log.py`, `test_llm_errors.py`, `test_mistral_provider.py`, `test_mistral_retry.py`, `test_gemini_retry.py`, `test_then_and_now.py` |

## C. Rewrite (keep the idea, write new code)

| Aladdin file(s) | New place | Tier | Why |
|---|---|---|---|
| `api/game.py` and the 3D's use of `holdings.py`, `valuation.py`, `thesis.py`, `watchlist.py`, `portfolio.py` | `api/world.py`, `api/records.py`, `api/desk.py` | M0 to M1 | One world read plus a few detail routes |
| `security.py` | `auth/session.py`, `api/auth.py` | M0 | Owner passphrase and HttpOnly cookie; constant-time compare; closed by default |
| `services/settings/demo_mode.py`, `demo_guard.py`, `synthetic_data.py`, `services/game/demo.py` | `world/sources.py`, `world/sample_town_v1.json`, `scripts/seed_sample.py` | M0 | A source, not a per-route flag |
| All 27 files in `models/` | fresh `models/` + `alembic/versions/0001_initial.py` | M0 | New table list in `template/docs/architecture.md` §5 |
| `worker/runner.py` | `jobs/` (`run-due`, advisory locks) | M1 | Railway cron instead of a PC |
| `services/system_status.py`, `api/system.py` | `api/health.py` (`/ready`), desk status | M0 | E2E needs only the migration check |
| `services/deletion.py` | records delete with `confirm=true` | M1 | Same guardrail, far fewer tables |
| `frontend/src/lib/api.ts` | `frontend/src/api/client.ts` | M0 | Keep `request()` and `ApiError`; send the cookie, not a key |
| `frontend/src/lib/types.ts` | `frontend/src/api/types.gen.ts` | M0 | Generated from OpenAPI; CI fails on a stale file |

## D. Leave behind

| Aladdin file(s) | Why |
|---|---|
| `api/funds.py`, `services/funds/`, `services/instruments/`, `models/fund.py`, `domain/instrument_facts.py`, `services/valuation/fund_look_through.py`, `providers/xtrackers_holdings.py`, `lgim_holdings.py`, `constituent_multiples.py`, `domain/analysis_schema/{fund,income,commodity}_v1.py`, `prompts/analysis/*_{fund,income,commodity}_v1.md` | Funds are not walled businesses in the world |
| `api/precious_metals.py`, `services/precious_metals/`, `models/precious_metal.py`, `domain/precious_metals.py`, `providers/gold_api_provider.py` | Coins are not businesses |
| `worker/`, `providers/ollama_provider.py`, `backend/scripts/start-worker.ps1`, `services/warmup.py` | No PC in the loop |
| `services/snapshots.py`, `snapshot_refresh.py`, `models/snapshot.py` | Replaced by `world_frames` (later) and one build |
| `api/documents.py`; `services/documents/{anchoring,sectioning,viewing,quality}.py`; `extraction/{pdf,pptx,xlsx,tabular,tag_review}.py`; `providers/object_storage.py`, `object_storage_s3.py` | No uploads in v1. `hashing.py`, `csv_statement.py`, `xbrl_json.py`: later, if uploads or SEC return |
| `api/tag_review.py`, `services/tag_review.py`, `tag_rules.py`, `tag_export.py`, `models/tag_mapping_rule.py` | Admin tool; accepted rules travel as code |
| `models/legacy_analysis.py`, all 44 files in `alembic/versions/`, older tables `game_mapping/v1.py`, `standing_v1.py`, `standing_v2.py`, `siege_scenarios_v1..v3.py`, `valuation_assumptions/v1..v4.py`, `prompts/analysis/blind_v1.md`, `reconciliation_v1.md` | History. Aladdin keeps it |
| `services/game/calibration.py`, `backtest.py`, `backtest_view.py`, `printer.py`, `printer_view.py`, `printer_sensitivity.py`; their `*_v1.py` tables | Later (Mint, hit rate); copy when a spec asks |
| `services/game/ravens.py`, `night_watch.py`, `history.py`, `frame_diff.py`; `services/filings/newsweb_watch.py`, `newsweb_watch_scheduler.py`, `announcements.py`; `api/newsweb_watch.py` | Later (Ravens, Hourglass) |
| `api/macro.py`, `services/macro/`, `domain/macro_series.py`, `providers/macro_data_providers.py`, `models/macro.py` | Later (Weather Tower) |
| `api/research.py`, `services/research/`, `providers/gemini_research_provider.py`, `tavily_research_provider.py`, `composite_research_provider.py`, `prompts/research/` | Decide in the M2 spec |
| `api/risk.py`, `services/risk/{correlation,portfolio_risk,regime,stress}.py`, `domain/risk_bands/`, `domain/regime_adjustments/` | Later; regime switches are off by default |
| `api/performance.py`, `services/performance/`, `api/usage.py` (until M2), `services/bank_detection.py`, `services/filings/sec_edgar.py`, `esef_index.py`, `providers/sec_edgar_provider.py` (except its concept map), `esef_index_provider.py` | Not used by the world in v1 |
