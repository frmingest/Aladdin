# 04 Architecture: the system behind Mr Market

Owner: System Architect. Checked against Aladdin `main` at `aecf98a` (2026-12-02). Paths are Aladdin paths and
were opened in this session, unless the line says "not checked". The target design is in
`template/docs/architecture.md`. The file-by-file copy list is in `backend-reuse-manifest.md` (this folder).

## 1. Answer first

1. Same stack, smaller system: one FastAPI + Postgres backend, one React + R3F world, three Railway services.
2. The world reads **one "world state"** built by deterministic code. Today the 3D calls 48 client methods on 16 routers.
3. **Fresh schema from migration 0001**: about 18 tables. No legacy tables, no 44-migration history.
4. Build in tiers: a sample town (M0), the real fortress from stored facts (M1), then the LLM "Brain" (M2).
   The PC worker and Ollama stay behind.
5. Biggest change: **reads never fetch, and the browser never judges.** Scheduled jobs bring outside data in.
   The backend computes every fact. The 3D only draws it.

## 2. What exists today

### 2.1 What the 3D game calls

Method: I followed every import from `frontend/src/pages/Game3DPage.tsx` (1,912 lines) with a script. 398 source
files are reachable: 321 in `game3d/`, 42 in `lib/`, 34 in `components/`. They call 48 methods of `lib/api.ts`
plus `fetchDocumentFile`. Tables come from the models each service imports, not from SQL logs.

| Endpoint (called from) | Router | Services behind it | Tables read |
|---|---|---|---|
| `GET /game/state` (`Game3DPage.tsx:406`) | `api/game.py:82` | `services/game/state.py` → `portfolio_overview`, `holding_facts`, `thesis/monitor`, `precious_metals/holdings`, `snapshots`, `temperament`, `advisors` | holdings, accounts, portfolio_snapshots, portfolio_positions, financial_line_items, equity_analysis_runs, computed_snapshots, thesis_tripwires, decision_journal_entries, precious_metal_holdings |
| `GET /game/standing` (`:495`, `:534`) | `api/game.py:244` | `standing.py`, `thesis/nightly.last_check`, plus a second `get_game_state` | as above |
| `GET /game/history`, `/history/{day}` (`:864`, `:878`) | `api/game.py:93,102` | `game/history.py` | computed_snapshots |
| `GET /game/siege` (`game3d/useSiegeYard.ts:23`) | `api/game.py:115` | `siege_view`, `siege`, `sensitivity`, `market_data/beta`, `risk/price_history` | price_history_observations, market_observations, plus state tables |
| `GET /game/printer`, `/printer/ledger` (`game3d/useMint.ts:53,82`) | `api/game.py:152,159` | `printer`, `printer_view`, `macro/refresh.stored_points` | macro_observations, price_history_observations, plus state tables |
| `GET /game/ravens`, `/night-watch` (`:437`, `:432`) | `api/game.py:221,233` | `ravens.py`; `night_watch.py`, `frame_diff`, `history` | documents, financial_line_items, holdings; computed_snapshots, thesis_tripwires |
| `GET /game/holdings/{id}/advisors`, `/game/records` (`:605`, `:623`) | `api/game.py:313,321` | `rituals.py`, `ritual_inputs.py`, `journal.py` | decision_journal_entries, plus state tables |
| `GET`/`POST /game/drills` (`:418`, `:512`) | `api/storm_drill.py` | none | storm_drills |
| `/journal` GET, POST, PATCH, DELETE (`:413`, `components/Journal.tsx`) | `api/journal.py` | `journal.py`, `then_and_now.py` | decision_journal_entries, forecasts, holdings, equity_analysis_runs |
| `/thesis/monitor`, `/thesis/holdings/{id}`, `POST /thesis/tripwires/{id}/acknowledge` | `api/thesis.py` | `services/thesis/*` | thesis_tripwires, holdings, equity_analysis_runs |
| `/watchlist` GET, POST, PATCH; `/catalogue` (Sal, Hype booth) | `api/watchlist.py`, `catalogue.py` | `watchlist.py`, `ticker_catalogue.py`, valuation | watchlist_items, ticker_catalogue, prices |
| `/holdings`, `/holdings/{id}`, `/metrics`, `/periods`; `/valuation/board`, `/valuation/holdings/{id}` | `api/holdings.py`, `valuation.py` | `market_inputs`, `metrics`, `valuation/*`, `snapshots` | holdings, financial_line_items, market/fx/share-count observations, computed_snapshots |
| `/analysis/holdings/{id}`, `POST .../queue`, `/analysis/queue`, `POST /analysis/queue/ready-holdings` | `api/analysis.py` | `services/analysis/*` | equity_analysis_runs, analysis_worker_heartbeats |
| `/portfolio/overview`, `/performance/portfolio`, `/precious-metals/overview`, `/macro/indicators` (Town Hall, `useBoardHeadlines.ts:13-19`; Weather Tower) | four routers | overview, performance, metals, macro | positions, computed_snapshots, precious_metal_holdings, macro_observations |
| `/documents`, `/documents/{id}`, `/documents/{id}/file` (`:622`, `DocumentReader.tsx`) | `api/documents.py` | `documents/viewing` + object storage (R2) | documents, document_pages |
| `POST /sources/holdings/{id}/newsweb-annual-report/import` and `-interim-` | `api/sources.py` | `filings/newsweb_annual_report` | writes documents, financial_line_items |
| `PATCH /accounts/{id}` (`components/fortress/VaultEditor.tsx`); `GET`/`PUT /settings/demo-mode` (`lib/demoMode.tsx`) | `accounts.py`, `settings.py` | `demo_mode.py` | accounts, app_settings |

### 2.2 What the trace shows

- **Many calls, rebuilt work.** Entry fires 7 reads at once (`Game3DPage.tsx:402-441`). The Town Hall adds 7 more.
  Six game routes each call `get_game_state` and gather everything again (`api/game.py`: state, siege, printer,
  standing, advisors, records). The siege yard re-asks on every slider stop (`useSiegeYard.ts:21-33`).
- **Each query was slow.** About 113 ms per database query live (`docs/ops/page-load-root-cause-2026-10-03.md` §1).
- **Some reads fetch.** A GET can call yfinance when stored data is stale (`services/market_inputs.py` →
  `market_data/fx.py:24 get_or_refresh_fx`). A GET can build and write a snapshot (`services/snapshots.py:145`).
- **The browser judges.** The Hype booth judges a shop (`lib/marketplace.ts:427 judgeStore`). It computes a price
  with a 25% cushion (`lib/marketplace.ts:495`). The practice yard copies the wall rule into TypeScript
  (`game3d/practiceCompanyV1.ts:65-74`).
- **Exits to pages that will not exist.** "Plain view" links go to `/fortress`, `/journal`, `/holdings/:id`,
  `/fortress/siege`, `/macro` (`Game3DPage.tsx:199`, `JournalBooksPanel.tsx:47`, `SiegeYardResults.tsx:58`,
  `weatherTowerRoomLogic.ts:31`). With no WebGL, the page sends players to `/fortress` (`Game3DPage.tsx:190-205`).
- **Progress lives in one browser.** 10 localStorage keys, such as `aladdin.game3d.starter.v1` (`game3d/hudPanels.ts`,
  `celebrate.ts`, `lib/ravens.ts`, `lib/scrolls.ts`). A phone and a laptop do not share progress.
- **One LLM output.** The 3D reads the moat only. `verdict_rating` has no hit in `game3d/` or the page.
  `docs/reference/AI-VS-DETERMINISTIC.md` §2c agrees. `services/game` makes no LLM call (Compliance draft agrees).

### 2.3 The backend as a whole

- `backend/app/`: 50,955 lines of Python. 24 routers, 134 routes. 179 test files, about 1,914 test functions.
- `docs/architecture.md` still says 21 routers, 127 routes, 41 migrations. It is stale (dated 2026-10-19).
- Alembic: 44 files, root `a0f4172c5989`. 50 tables created. 4 have no model: `competence_marks`, `winter_orders`,
  `investment_theses`, `valuation_cases`. Kept since the wipe (`e5f6a7b8c9d0`): `analysis_runs`, `holding_analyses`,
  `factor_assessments`, `evidence_references`, `portfolio_risk_snapshots` (`models/legacy_analysis.py`), and the
  columns `holdings.asset_class`, `portfolio_positions.acquired_at`.
- Settings: 136 fields in `config/settings.py`, 20+ of them `active_*_version` switches that an env var can flip.
- Jobs: two schedulers run inside the API (`main.py` lifespan: macro, Newsweb watch). Seven run on the PC worker
  (`worker/runner.py:446-455`). PC off means no tripwire check, no frames, no siege price history.
- Auth: one shared key, baked into the frontend bundle (`security.py` docstring: "not real access control").
  The gate is off when `APP_AUTH_TOKEN` is unset. It compares with `!=`.
- Demo mode: a database flag checked at the top of each endpoint (`services/settings/demo_mode.py`). Fakes:
  1,145 lines in `synthetic_data.py` and 314 in `services/game/demo.py`. It shows 7 real watchlist tickers
  (`docs/ops/demo-mode-watchlist-picks-2026-11-12.md`).
- Deploy: `backend/Dockerfile`, `docker/backend-entrypoint.sh` (migrate, then uvicorn), `frontend/Dockerfile`
  (nginx, key baked in). No Railway config in git (`git ls-files`: none).
- Good to keep: the ESEF parser already refuses entities, DTDs and network (`ixbrl.py:1472-1473`).

### 2.4 Why each big area exists, and whether the 3D needs it

Tier: **M1** = needed for the first real fortress, **later**, **leave** = left behind.

| Area | Why it exists | Does the 3D need it? | Tier |
|---|---|---|---|
| Broker CSV import, accounts, cash | Positions are the towers | Yes: size, vault | M1 |
| Prices, FX, history (yfinance) | Values, betas | Yes: size, land, siege | M1, as jobs |
| ESEF facts + Newsweb report fetch | Walls come from filed debt and earnings | Yes: walls | M1 |
| PDF, PPTX, Excel uploads, reader, R2 | Excerpts for the LLM | Only the Library report | leave (revisit in M2) |
| SEC EDGAR, ESEF index | US filings; EU filing index | No | later |
| Tag review inbox | Fix ESEF tag gaps by hand | No (Workshop leaves the world, contest decision 4) | leave; keep accepted rules as code |
| Valuation (DCF, board) | Margin of safety | Yes: land signs | M1 |
| Tripwires + nightly check, journal, storm drills | The owner's "why" and "wrong if" | Yes: flags, Records, standing | M1 |
| Watchlist + ticker catalogue | Find shops (Sal) | Market Quarter | M1, late |
| Risk clusters, stress, regime | Risk page | Shared weak walls; regime is off by default (`settings.py:280,303`) | later |
| Macro (Norges Bank, SSB, FRED series) | Macro page, evidence | Weather Tower, Mint | later |
| Performance | Performance page | One Town Hall board | leave |
| Precious metals | Physical coins | Vault ounces, one board | leave |
| Funds and ETF look-through | Value funds by holdings | No: fund towers get no walls (`rules.wall_for_non_stock`) | leave |
| The Brain: research, evidence packet, blind + reconciliation, 4 paths | Cited Buffett/Munger judgement | Moat width only | M2, equity path only |
| Ollama, PC worker, queue | Free local runs; jobs on the PC | No | leave |
| Snapshots + keep-warm | Hide slow rebuilds | No: one world build replaces them | leave |
| Demo mode | Safe screen-share; test stack | Yes | rewrite |
| Legacy and orphan tables, multi-asset columns | Left from the old app | No | leave |

## 3. Keep / Reuse / Rewrite / Scrap

| Item | Decision | Why | Source path(s) in Aladdin | Effort |
|---|---|---|---|---|
| Pure maths: ratios, metrics, DCF, growth | Reuse as-is | No database, no provider, well tested | `services/calculations.py`, `metrics.py`, `domain/financial_metrics.py`, `services/valuation/{dcf,growth,financials,price_assumes}.py` | S |
| Game rules engine | Reuse with changes | Pure, but imports API schemas and v1 type files | `services/game/{rules,temperament,advisors,siege,standing,sensitivity,rituals}.py` | S |
| Active rule tables | Reuse with changes | Copy the live version only, renamed v1, with a provenance line | `domain/game_mapping/v2.py`, `standing_v3.py`, `siege_scenarios_v4.py`; `domain/valuation_assumptions/v5.py` | S |
| ESEF parser | Reuse with changes | Hardened, 1,626 lines; one import from the SEC provider to move | `services/documents/extraction/ixbrl.py` | S |
| World state | Rewrite | Six routes rebuilt one state; one build per request instead | `services/game/state.py`, `api/game.py` | M |
| Board and booth reads | Rewrite into world slices | The 3D borrowed normal-app endpoints | `api/holdings.py`, `valuation.py`, `thesis.py`, `watchlist.py`, `portfolio.py` | M |
| Demo mode | Rewrite | Per-endpoint checks missed one (`docs/ops/test-strategy-2026-11-12.md` F-1); real tickers shown | `services/settings/*`, `services/game/demo.py` | M |
| Auth | Rewrite | A key in the bundle is not access control | `security.py`, `frontend/src/lib/api.ts` | S |
| PC worker + Ollama | Scrap | The world must not go stale when a PC sleeps | `worker/runner.py`, `providers/ollama_provider.py` | none |
| Schedulers inside the API | Scrap | Two API copies would run them twice | `services/macro/scheduler.py`, `filings/newsweb_watch_scheduler.py` | none |
| Snapshots + keep-warm | Scrap | Existed to hide slow rebuilds | `services/snapshots.py`, `snapshot_refresh.py`, `warmup.py` | none |
| Funds, ETC and income paths | Scrap | The 3D never shows them | `services/funds/`, `services/instruments/`, `providers/xtrackers_holdings.py`, `lgim_holdings.py` | none |
| Precious metals | Scrap | Coins are not businesses | `services/precious_metals/`, `providers/gold_api_provider.py` | none |
| 44 migrations, legacy tables | Scrap | Fresh schema from 0001 | `backend/alembic/versions/`, `models/legacy_analysis.py` | none |
| Hand-typed TS mirror | Rewrite: generate from OpenAPI | 2,873 hand-kept lines drift | `frontend/src/lib/types.ts` | S |
| The Brain | Reuse with changes, M2 | Equity path only; new schema with no Buy/Sell verdict (#375) | `services/analysis/`, `prompts/analysis/blind_v2.md`, `reconciliation_v2.md` | L |
| Timing middleware, log hygiene | Reuse as-is | Cheap observability | `timing.py`, `config/log_hygiene.py` | S |
| Settings | Rewrite | 136 fields down to about 20; rule versions live in code | `config/settings.py` | S |

## 4. Target design for Mr Market

Full design, diagrams and env var names: `template/docs/architecture.md`. The core ideas:

- **One read model.** `GET /api/world` returns `WorldStateV1`. `world.gather()` reads stored facts with a capped
  number of queries. `world.build()` is a pure function over those inputs. Four detail routes stay: tower detail,
  siege what-if, practice outcomes, records.
- **Thresholds in one `rules/` package** with a generated JSON contract both sides test (Economy Lead). **One fixture world** checked against demo mode by `check_fixtures --check` (QA Lead). **Positions store quantity only** (Compliance). Every write answers with the new world version.
- **A source, not a flag.** `RealSource` reads Postgres. `SampleSource` reads a made-up fixture (Pip's Lemonade and
  friends). One request dependency picks the source. Tests run on a throw-away database seeded from the same fixture.
- **Owner login.** A passphrase sets an HttpOnly session cookie. nginx serves the world and proxies `/api` on one
  origin, so there is no CORS and no key in the bundle. Production refuses to start without auth settings.
- **Jobs, not reads, fetch.** A `jobs` service on Railway cron runs `run-due`. Each job is idempotent and locked.
- **App shell.** Routes `/` (the world), `/plain` (the same world state as HTML), `/desk` (owner chores), `/login`.

### How the five rules read for Mr Market

| Aladdin rule | Survives? | Mr Market wording |
|---|---|---|
| 1. Arithmetic is code, never the LLM | Yes, wider | Every number, and every judgement made from numbers, is backend code. Not the LLM, not the browser. |
| 2. Evidence-first | Yes, two levels | Every fact in the world carries its source and as-of date; unknown stays fog. In M2, every Brain claim cites an evidence ID from its packet. |
| 3. Versioned prompts and schemas | Yes, narrower | Rule tables, prompts and LLM schemas that produced a stored or shown result are versioned files. Frames and runs store the versions they used. UI words are copy: git versions them. |
| 4. Blind pass never sees notes | Yes, dormant until M2 | The blind pass never sees the player's why. Also: your why never paints a wall. |
| 5. Documents are untrusted | Yes | Filings, search results and typed text are data. XML parses with entities, DTD and network off. Text renders as text. |
| New A | Proposed | Reads never fetch: a GET never calls an outside service and never writes. |
| New B | Proposed | One owner, closed by default: no auth settings, no start. |

## 5. Lessons learned

| What cost time in Aladdin | Source | Rule now |
|---|---|---|
| Backend and database far apart: 113 ms per query | `docs/ops/page-load-root-cause-2026-10-03.md` | api, jobs and Postgres in one region; a test caps `/world` queries (via `X-DB-Queries`) |
| Six routes rebuilt one state | `api/game.py` | One build per request; detail routes reuse it |
| Night jobs ran only when the PC was on | `docs/architecture.md` §5 | Jobs on Railway cron |
| Demo check forgotten on one route | test-strategy F-1 | Demo is a source picked once |
| Key in the bundle; gate off when unset | `docs/ops/backend-auth-cors-gate-2026-09-27.md` | Cookie session; refuse to start without auth |
| Architecture doc drifted (21 vs 24 routers) | `docs/architecture.md` header | A test compares the doc's route table with the app |
| Legacy tables kept live foreign keys | `docs/architecture.md` §6, §11 | Fresh schema; any removal ships its migration |
| Rule versions switchable by env var | `config/settings.py` | Versions are code constants, changed by PR only |
| Railway settings only in the dashboard | `git ls-files` | Railway config as code (format not checked) |
| Test tools in the production image | `backend/requirements.txt` "Test tooling" | Split runtime and dev requirements |

## 6. First specs

- Spec 001 (seed S401 covers the world state; numbering follows R3): Walking skeleton (api, web, Postgres, migration 0001, login, `/health`, `/ready`, deploy). Everything needs it.
- Spec 002: World state v1 and the sample town. The 3D team can port the world before real data exists.
- Spec 003: Owner records in (companies, accounts, positions by broker CSV). Towers need positions.
- Spec 004: Facts jobs (prices, FX, history, ESEF facts from Newsweb, risk-free rate). Walls, land and siege need them.
- Spec 005: The courtyard loop (journal, tripwires and nightly check, storm drills, standing). The game's core verbs.
- Spec 006: Player progress on the server. Phone and laptop share one game.

## 7. Risks

- **Copying too much.** 50,955 lines tempt a lift-and-shift. Copy a file only when a spec needs it.
- **Fragile sources.** yfinance is unofficial and Newsweb is undocumented (`docs/reference/llm-and-technology-overview.md` §5).
  Jobs must fail soft; the world shows fog and age.
- **Moat fog in M1** may feel empty until the Brain lands.
- **World payload growth.** Keep detail out of `/world`; budget 150 KB gzipped for 30 towers.
- **Sample town leaking real data.** Mitigated by separate sources plus a test that the sample path opens no session.
- **Not checked:** Railway cron limits, private networking and config-as-code format.

## 8. Open decisions for Faiz

1. Moat in M1: fog until the Brain lands in M2, or port the Brain first? **Recommend fog first.** The world loop must work with no LLM.
2. Leave Ollama and the PC worker behind? **Recommend yes.** API-only LLM with a daily budget; revisit if quota blocks.
3. Owner login with a session cookie instead of the bundled key? **Recommend yes.**
4. Sample town with made-up names only, no real tickers? **Recommend yes.**
5. Player progress on the server? **Recommend yes**, one small table.
6. Carry Aladdin's journal entries and tripwires across once? **Recommend yes**, an owner-run export; nothing else moves.
7. Keep Aladdin running? **Recommend read-only for two months**, then archive. Mr Market never calls Aladdin.

## 9. Handoffs

- **Game Director:** which places are lit in M1 given the data tiers (Weather Tower, Mint, Ravens are later). Is moat fog acceptable in M1?
- **Player Experience Lead:** `/plain` is the accessible twin and the no-WebGL fallback. It replaces every "Plain view" link.
- **3D Tech Lead:** one `useWorld()` hook over `/world` replaces 48 client methods. Practice outcomes come from
  `/world/practice`; drop `practiceCompanyV1.ts` maths. Reuse `game3d/placeLink.ts` for `?place=`.
- **Economy Lead:** the engine owns every judgement, including the cushion price (`lib/marketplace.ts:495`) and shop gates (`:427`).
  Brain schema v1 has no Buy/Sell verdict.
- **QA and Test Lead:** decide SQLite (fast, `models/types.py` GUID shim) versus Postgres for DB tests; I suggest both, Postgres in CI.
  Add a `/world` contract test, a query-cap test and an e2e login. Ignore `*.timestamp-*.mjs` (dozens untracked today).
- **Scrum Master / Product Owner:** specs 001 to 006 in this order; one PR per task.
- **AI Enablement Lead:** constitution text for the seven rules in section 4. Rule 3 no longer covers UI word files
  (87 versioned files in `game3d/` today).
- **Compliance and Security Officer:** review the login and cookie design, no account numbers stored, no CSV kept
  (hash only), the M2 LLM data flow, and the new dev dependency `openapi-typescript`.
