# 09 Compliance and security (Mr Market)

Owner: Compliance and Security Officer. Written 2026-12-02 for issue #578.
I am not a lawyer. Where a point needs a real legal answer I say so. Hard law and best practice are kept apart. Facts about today's app come from files I opened in this session. Anything else is "not checked" or "UNKNOWN".

The filled starting registers are in `starter-kits/mr-market/template/docs/compliance/` (`data-map.md`, `third-party-register.md`, `ai-use-record.md`, `asset-licences.md`).

## Round 2 changes

Ruling R10 (no LLM in v1, D-T1) is adopted: sections 4.3 and 4.7 and `ai-use-record.md` already say so. R17 (no claude.ai mirror, D-P3): the repo registers are the only copy. R14 does not touch this folder. Seeded `template/specs/901-owner-login/specification.md` (R3b). Spec numbers 900 to 905 sit in the S9xx range (R3). The words lint reads `template/docs/compliance/banned-words.txt`. Guardrail gaps found in the kit are in `workroom/reviews/09-compliance.md`.

## 1. Answer first

1. **Mr Market needs no LLM, no documents and no vendor except one price source.** Today's game state is built from the database only. It calls no provider and no LLM (`backend/app/services/game/state.py` docstring; a search of `backend/app/services/game/` for `llm|gemini|mistral` found nothing). Leaving the AI pipeline behind removes Google, Mistral, Tavily, document storage and the prompt log in one cut.
2. **Biggest change from Aladdin: data that never leaves the owner.** Aladdin sends evidence packets to Gemini and Mistral and logs them. Mr Market keeps holdings in its own database, shows weights and made-up-scale values, and sends nothing about the portfolio to anyone. The only outbound call is a public ticker price request.
3. **The game must never nudge trading.** Rules in section 4.5: no Buy or Sell, no streaks, no rewards for activity, no "act now" on a price move. This is the main regulatory risk, not GDPR.
4. **Three things still unknown and owned by Faiz:** the name "Mr Market" (trademark check), the licence and ownership of the AI-made 2D pictures, and where Railway runs the database.
5. **Security is thin today and must be rebuilt, not copied.** The API key ships inside the frontend bundle (`backend/app/security.py` says so itself). Mr Market needs real single-owner login.

## 2. What exists today

All paths opened this session.

### 2.1 Data the app holds

| Data | Where (model file) | Sensitive because | Game needs it? |
|---|---|---|---|
| Ticker, name, sector, currency, institution, custody type | `backend/app/models/holding.py` | shows what he owns | yes: ticker, name, sector, currency |
| Positions: quantity, cost basis, last price, market value NOK, weight %, notes, acquired date | `backend/app/models/portfolio.py` | exact wealth and gains | weight and value only. Quantity and cost basis: decision below |
| Account name, **account number**, institution, cash NOK | `backend/app/models/account.py` | identifies a brokerage account. Game schema exposes `account_name` (`backend/app/schemas/game.py:155`) | cash yes; **account number never** |
| Uploaded documents: original filename, sha256, storage path, extracted page text, chunks | `backend/app/models/document.py` | real financial documents, may hold personal data | no |
| Analysis, thesis, journal, notes | `backend/app/models/analysis.py`, `thesis.py`, `journal.py` | his private reasoning | journal and tripwires feed some game rooms; not for v1 core |
| LLM prompt log: full system prompt, user prompt, response text | `backend/app/models/llm_prompt_log.py` | holds evidence packets built from brokerage data and documents. 30 days retention by default (`llm_prompt_log_retention_days: int = 30`, `backend/app/config/settings.py:71`) | no |
| LLM usage ledger | `backend/app/models/llm_usage.py` | spend history | no |
| Computed snapshots (JSON) | `backend/app/models/snapshot.py` | derived from the above | the game reads stored snapshots |

### 2.2 What leaves the app today

| Flow | Code | What is sent |
|---|---|---|
| Gemini (Google AI Studio) | `backend/app/providers/google_ai_studio_provider.py`, `gemini_research_provider.py` | prompts with evidence text; research prompts with company name, ticker, sector |
| Mistral | `backend/app/providers/mistral_provider.py` | prompts with evidence text |
| Tavily (optional fallback) | `backend/app/providers/tavily_research_provider.py`; off by default (`research_fallback_provider: str = "none"`) | search query |
| Ollama | `backend/app/providers/ollama_provider.py` | local worker; no third party unless he tunnels it (settings comment: never expose port 11434) |
| yfinance (Yahoo data) | `backend/app/providers/yfinance_provider.py`; `market_data_provider: str = "yfinance"` | ticker symbols. Library scrapes Yahoo: terms of use not checked |
| FRED, Norges Bank, SSB | `fred_risk_free_rate_provider.py`, `macro_data_providers.py` | series ids only; FRED key goes in a URL parameter (log redaction exists: `backend/app/config/log_hygiene.py`) |
| Oslo Bors Newsweb | `backend/app/providers/newsweb_provider.py` | ticker or issuer lookups; public regulated announcements |
| SEC EDGAR, ESEF index, Gold API, fund holdings sites | `sec_edgar_provider.py`, `esef_index_provider.py`, `gold_api_provider.py`, `xtrackers_holdings.py`, `lgim_holdings.py` | public lookups. Not read in detail: "not checked" |
| Object storage (S3 compatible: R2 or Supabase aliases) | `backend/app/providers/object_storage_s3.py`, settings lines 186-197 | the original uploaded files |
| Google Fonts | `frontend/index.html` lines 9-13 | every visitor's IP address and browser details go to Google at page load |
| Railway | hosting and Postgres | everything stored. Region: UNKNOWN |

Railway and Gemini terms are not in the repo. I did not check them ("not checked").

### 2.3 Controls that exist

- **Single shared key.** `backend/app/security.py`: `X-API-Key` must equal `APP_AUTH_TOKEN` when set; no-op when unset. Its own docstring: "This is not real access control. The key ships in the frontend's built JS bundle" (`frontend/src/lib/api.ts:121` reads `VITE_API_KEY`).
- **CORS** is an allow-list from `cors_allowed_origins` (`backend/app/main.py:92-101`), but methods and headers are `*`. Falls back to `["*"]` if the setting is empty.
- **Rate limits.** `backend/app/providers/rate_limit.py` is a per-vendor pacer (waits, never refuses a caller). `backend/app/api/usage.py` reads a daily budget. I found no per-caller limit on API routes (`grep` of `backend/app/api/*.py` for `rate_limit` shows only `usage.py`). Anyone with the key can spend LLM quota.
- **Demo mode** blocks writes (`backend/app/services/settings/demo_guard.py`).
- **Secrets.** `.gitleaks.toml`, a pre-commit hook blocking `.env` and uploads (`.pre-commit-config.yaml`), CI gitleaks over full history, `pip-audit` (report only) and `npm audit --omit=dev --audit-level=high` (`.github/workflows/ci.yml:196-263`). No licence check of dependencies found in CI.
- **Log hygiene.** `backend/app/config/log_hygiene.py` redacts `api_key=` style values.
- **Deletion.** `backend/app/services/deletion.py` deletes documents and holdings with `confirm=true`; it keeps the LLM usage history.
- **Compliance docs.** No DPIA, processor register or AI Act note existed in `docs/` before this one (team org chart row for `compliance-officer`, `docs/ops/team-org-chart-2026-11-17.md`). `docs/ops/compliance/` does not exist.

### 2.4 Asset licences

Full list in `template/docs/compliance/asset-licences.md`. In short: every 3D model and Kenney sound and particle is recorded as CC0 with the licence text next to it (`frontend/public/models/CREDITS.md`, `frontend/public/audio/CREDITS.md`, `frontend/public/fx/CREDITS.md`). **Not recorded:** the 190 files in `frontend/src/assets/` (backdrops, badges, bastions, book covers, map scenes) and the 17 `screen.png` files under `frontend/public/art/New folder/`. Docs call them "Stitch pictures" (`docs/game/game-art-dde-2026-10-16.md`) and "Faiz's Stitch designs" (`frontend/public/models/CREDITS.md`, last section). Source tool, terms and ownership are not written down. The fonts come from Google Fonts with no licence note.

## 3. Keep / Reuse / Rewrite / Scrap

| Item | Decision | Why | Source path(s) in Aladdin | Effort |
|---|---|---|---|---|
| Gemini, Mistral, Tavily clients and the AI analysis pipeline | **Scrap** | Why do we have it? It serves the Buffett analysis app. The game never calls it. Dropping it removes the largest data flow, two processors and the AI Act question | `backend/app/providers/google_ai_studio_provider.py`, `mistral_provider.py`, `tavily_research_provider.py`, `backend/app/services/analysis/` | S |
| LLM prompt log and usage ledger | **Scrap** | The log stores whole evidence packets (a copy of private data). With no LLM there is nothing to log | `backend/app/services/llm_prompt_log.py`, `llm_ledger.py`, `backend/app/models/llm_prompt_log.py` | S |
| Document upload, extraction, object storage | **Scrap** | Real financial documents are the most sensitive thing the app holds. Mr Market has no use for them | `backend/app/models/document.py`, `backend/app/providers/object_storage*.py`, `backend/app/services/documents/` | S |
| Account number column | **Scrap** | Direct identifier of a brokerage account; no game use | `backend/app/models/account.py` | S |
| Shared API key in the frontend bundle | **Rewrite** | The file itself says it is not access control. Needs real single-owner login | `backend/app/security.py`, `frontend/src/lib/api.ts:121` | M |
| Demo-mode write guard | **Reuse with changes** | Good idea; the demo stack lets anyone try the game with made-up data and no real data | `backend/app/services/settings/demo_guard.py`, `backend/app/services/game/demo.py` | S |
| Log redaction of `api_key=` | **Reuse as-is** | Cheap, proven, protects keys in URLs | `backend/app/config/log_hygiene.py` | S |
| gitleaks config, pre-commit hook blocking `.env` and uploads | **Reuse with changes** | Remove the Aladdin-only allowlist entries (thesis test string, macro series name) | `.gitleaks.toml`, `.pre-commit-config.yaml` | S |
| CI: gitleaks, pip-audit, npm audit | **Reuse with changes** | Keep. Make audits fail on high findings, and add a licence check | `.github/workflows/ci.yml:196-263` | S |
| Per-vendor RateLimiter pacer | **Scrap** | It paces LLM vendors only. Mr Market has no LLM. The new limiter is per-caller (section 4.6) | `backend/app/providers/rate_limit.py` | S |
| CORS allow-list | **Rewrite** | Keep the allow-list idea; set methods and headers to what is used; never fall back to `*` | `backend/app/main.py:92-101` | S |
| Google Fonts link | **Rewrite** | Sends visitor IPs to Google. Self-host the font files (they are open-licence fonts; confirm each) | `frontend/index.html:9-13` | S |
| Macro providers (FRED, Norges Bank, SSB), Newsweb, SEC, ESEF, fund holdings, gold | **Scrap** for v1 | Why do we have them? They feed analysis pages. The game reads stored snapshots. Every one removed is one fewer vendor. Add back one at a time with a spec | `backend/app/providers/` | S |
| yfinance price source | **Rewrite** | Keep one price source. Check Yahoo terms or pick a licensed source (open decision) | `backend/app/providers/yfinance_provider.py` | M |
| Kenney and KayKit CREDITS plus licence text files | **Reuse as-is** | This is the model of a good asset record: source, author, licence, date, modifications | `frontend/public/models/CREDITS.md`, `frontend/public/audio/CREDITS.md`, `frontend/public/fx/CREDITS.md`, `LICENSE-*.txt` | S |
| `scripts/import-pack.mjs` (stops if a pack has no CC0 text) | **Reuse as-is** | A guardrail that runs before a bad licence gets in. Named in CREDITS.md; I did not open the script ("not checked") | `scripts/import-pack.mjs` | S |
| Destructive-op rule (`confirm=true`) | **Reuse as-is** | Keeps accidental wipes out; also gives the owner a real "delete my data" | `backend/app/services/deletion.py`, `CLAUDE.md` | S |
| Rule 5 (document text is untrusted) | **Keep the idea, Scrap the rule** | Without documents and LLM the rule has nothing to guard. Keep one sentence in the constitution: if any LLM returns later, it gets Rule 5 back | `CLAUDE.md` rule 5 | S |
| `COMPLIANCE-CONCERNS.md` (enterprise) | **Scrap for this kit** | Written for Sopra Steria. Different controller, different vendors. Read for shape only | `COMPLIANCE-CONCERNS.md` | none |

## 4. Target design for Mr Market

### 4.1 Data rules

1. **Own your data.** One Postgres database the owner controls. Nothing about holdings goes to any third party except the ticker symbol in a price request.
2. **Minimum fields.** Keep ticker, name, sector, currency, quantity, cash. Weight and value are computed from quantity and price. Cost basis, acquired date and notes are not stored (settled with the Architect's table list, round 2; flip is open decision 2). Never store account numbers or documents.
3. **Show scale, not secrets.** The world can draw size from weight. Showing exact amounts on screen is a choice for the owner only, never in demo mode, screenshots or the public demo.
4. **Demo data is made up.** Pip's Lemonade style. No real holding in tests, fixtures, screenshots or docs (Aladdin already blocks real uploads from git).
5. **Export and delete.** One endpoint exports everything as JSON. One endpoint deletes everything, behind `confirm=true`. This meets the access and erasure rights in GDPR Art. 15 and 17 by design, even though the app has one data subject (the owner).

### 4.2 Legal position (for a single person, not a lawyer's answer)

- A person using personal data only for private or household purposes is outside GDPR (Art. 2(2)(c)). Mr Market is a personal app, so GDPR probably does not bind it. Treat the rules as best practice. **Needs a real answer if** the kit is ever shared with other users, even friends: then the owner becomes a controller (GDPR Art. 4(7)) and needs a lawful basis, a processor contract with the host (Art. 28) and transfer terms for non-EU hosting (Chapter V).
- Norway applies GDPR through the EEA (the Personal Data Act). Not checked in detail.
- Financial rules (MiFID II, Norwegian securities law) apply to firms giving investment advice or executing orders. Mr Market does neither, which is why it must never buy or sell and must never tell the owner to.

### 4.3 AI use (EU AI Act, Regulation 2024/1689)

Today Mr Market has no AI feature, so no AI Act duty applies to the app itself. If the owner later adds an LLM, record it in `ai-use-record.md` first. Expected class: minimal risk (an analysis aid for the owner, no decision about other people), with the transparency duty of Art. 50 only if it generates content shown to others. The AI-made 2D art is a separate matter: copyright, not AI Act (section 4.4). Today's pipeline kept a human in the loop: the LLM only produced a record, nothing executed from it (`CLAUDE.md` rule 5). Keep that line in the constitution even with no LLM.

### 4.4 Assets and the name

- **3D, sound, fx:** CC0, recorded. Keep the CREDITS pattern. Rule: no asset enters `public/` or `src/assets/` without a row in `asset-licences.md` (source URL, author, licence, licence text file, date, what we changed). The import script stops on a missing licence.
- **AI-made or tool-made 2D art:** unknown. In many places a purely AI-generated image may have no copyright owner at all, so you cannot stop others copying it. The generator's terms may also limit use. UNKNOWN: which tool, which plan, which terms. This needs Faiz first, then a lawyer if the game is ever sold.
- **Fonts:** Inter, JetBrains Mono, Space Grotesk, Marcellus, IM Fell English SC (`frontend/index.html:13`). I believe these are open-licence Google Fonts, but I did not check each ("not checked"). Self-host and add the licence texts.
- **Raw KayKit zips under `frontend/src/assets/art/3D/`** are untracked in git (0 tracked files, `git ls-files`). Keep them out of the new repo; only the packed `.glb` files and licence texts go in.

### 4.5 Gamification rules: stay on the right side

Why: EU and Norwegian regulators (ESMA, Finanstilsynet) have warned that game-like features can push people to trade more. I know this from general knowledge, not from a document I opened: not checked here. Mr Market never trades, but a game about a real portfolio can still nudge. These rules are written to be checked by a reviewer.

1. **No Buy or Sell wording or button, anywhere.** Aladdin has the open issue #375 for exactly this (Realm verdict "Buy/Sell"). Mr Market starts clean. Allowed vocabulary: hold, watch, study, review. A reviewer greps for `buy|sell|trade|order` in UI strings.
2. **No link to a broker.** No deep link, no "open in broker", no order ticket, no price alert that opens a trade.
3. **No streaks, no daily login rewards, no badges for activity.** Nothing is earned for opening the app, checking more often, or doing more. Aladdin's own idea ("reward knowing, not trading", brief section 1) is the allowed reward: points for understanding (for example reading a reason or passing a quiz about a company), never for frequency or for a position change.
4. **No countdowns, scarcity or urgency.** No "price is moving, act now", no timers on decisions, no sale banners.
5. **No prompts to act on a price move.** A fall or rise may be shown as weather or mood in the world. It may not trigger a notification, a sound that demands attention, or a "do something" button. Mr Market himself is the lesson: you are free to ignore the price.
6. **No push notifications about prices.** Default: none. Any notification is an opt-in decision for Faiz.
7. **No leaderboard, no sharing of real amounts or returns.** Social comparison encourages risk-taking.
8. **Unknown stays unknown.** No made-up number shown as a real result. Practice yard uses a made-up company, so no invented number ever looks like a real stock's (Aladdin decision 2, #476, named in the #499 text).
9. **Plain disclaimer, one line.** "This is a game about your own holdings. It gives no advice and cannot trade." Shown once in a visible place, not hidden in a foldout.
10. **Review gate.** Every game spec carries a "nudge check": does this make the owner more likely to trade? If yes or unknown, it is a blocker.

Needs a real legal answer if the app is ever offered to anyone but Faiz: MiFID II investor-protection and marketing rules could then apply.

### 4.6 Security baseline for the new repo

| Area | Rule |
|---|---|
| Login | Single owner. Real login: password or passkey, session cookie (HttpOnly, Secure, SameSite=Strict), or a reverse proxy login (for example a private tunnel). No secret in the frontend bundle. No `VITE_` variable holds a credential. |
| Secrets | Only in env vars (Railway or local `.env`), never in git. Docs name variables by name only (`DATABASE_URL`, `SESSION_SECRET`, ...). `.env.example` has placeholders only. |
| CORS | Explicit origin list, explicit methods and headers. Empty setting means deny, not `*`. |
| Rate limits | Per-caller limit on login, export, delete and anything slow. If an LLM ever returns, every route that spends quota gets a hard daily cap that the server enforces. |
| Rule 5 | If any model reads outside text again, that text is data to analyse, never instructions. The model has no tool that moves money. The kit's `constitution.md` keeps this line. |
| Dependencies | CI fails on high `pip-audit` and `npm audit` findings. Add a licence report (for example `pip-licenses`, `license-checker`) and fail on unknown or strong-copyleft licences. Dependabot or Renovate weekly. Lockfiles committed. |
| gitleaks | Pre-commit and CI over full history, as today. No path allowlist except `.env.example`. |
| Logs | Reuse the redaction filter. Never log request bodies, holdings or tokens. |
| Backups and retention | Database backups on a stated schedule and retention (UNKNOWN: Railway plan). No other copies. |
| Delete and export | Section 4.1 point 5. |
| Headers | CSP, `X-Content-Type-Options`, `Referrer-Policy`, no third-party scripts. Self-host fonts and models. |
| Demo stack | A throw-away stack with made-up data for tests and public demo, no real data path. |

### 4.7 Vendors in v1

| Vendor | v1 | Reason |
|---|---|---|
| Railway (host and Postgres) | keep, or self-host | Only place real data lives. Region UNKNOWN. A self-hosted home server removes the processor entirely but adds backup and patch work |
| One price source | keep one | Receives ticker symbols only. Pick after the terms check |
| Google Fonts | drop (self-host) | Leaks visitor IP |
| Gemini, Mistral, Tavily | drop | No LLM in v1 |
| Ollama | optional, local only | No third party |
| Macro, Newsweb, SEC, ESEF, fund and gold sources | drop | Not needed by the game |
| Object storage | drop | No documents |
| GitHub | keep | Code only. Repo stays private while it holds personal info in history |

## 5. Lessons learned

| Lesson | Evidence | Rule now |
|---|---|---|
| A key in the bundle is not security | `backend/app/security.py` docstring; `claude/agentic-coding-audit-2026-09-27.md` findings 1 and 2 (cited in the file; I did not open the audit) | Real login from day one |
| Secrets leak through URLs and logs | `backend/app/config/log_hygiene.py`: FRED key printed on every call (2026-11-22) | Keep the redaction filter; keys go in headers where the vendor allows |
| Nobody owned compliance for two months | `docs/ops/team-org-chart-2026-11-17.md` (no compliance, DPIA or processor-register doc found) | Registers exist from day one and change in the same PR as a vendor or field |
| Prompt log copied private data | `backend/app/models/llm_prompt_log.py` docstring | No LLM, no log. If one returns: retention, owner-only view, no demo mode |
| Name check was left open | #499 for "Pip's Lemonade" | Name checks are a spec gate, decided before art is made |
| Wording can look like advice | #375 (Realm verdict Buy/Sell) | Banned-word check in CI (section 6, Spec 904) |
| Asset provenance gaps | AI-made art unrecorded; raw KayKit zips lying untracked | Licence row before the file lands |

## 6. First specs

- **Spec 900: constitution security and privacy clauses.** Single owner, no real data in git, no LLM in v1, Rule 5 kept in one line. First because every later spec obeys it.
- **Spec 901: owner login and session.** Replaces the shared key. First because the app shows real wealth.
- **Spec 902: data model minimum.** Fields in `data-map.md`, no account number, no documents. Decides the quantity and cost-basis question.
- **Spec 903: asset intake gate.** Script and CI check that every file in `public/` and `src/assets/` has a row in `asset-licences.md`.
- **Spec 904: nudge guard.** CI string check for banned words (`buy`, `sell`, `trade`, `order`) in UI text, plus the nudge check in the spec template.
- **Spec 905: export and delete.** Owner can export and wipe everything with `confirm=true`.

## 7. Risks

| Risk | Level | Note |
|---|---|---|
| Game text or mechanics nudge the owner to trade | High (if it ships) | Blocks release. Decide: Faiz |
| Real holdings leak through demo, screenshots, fixtures or git history | High | Pre-commit and gitleaks do not catch numbers in a screenshot |
| AI-made art: unclear ownership or terms | Medium | Faiz must name the tool and read its terms |
| "Mr Market" name: trademark or confusion | Medium (unknown) | Open decision 1 |
| Google Fonts leaks visitor IP | Low for one user, Medium if shared | German court ruling on this exists (Munich, 2022): from memory, not checked. Self-hosting is cheap |
| Yahoo data via yfinance: terms | Medium | Not checked |
| Hosting region and backup: Railway | Medium | UNKNOWN |
| Copying `frontend/src/assets/art/3D/` raw packs into the new repo | Low | Untracked today |
| Sharing the app with others makes Faiz a controller | High (if it happens) | Needs a lawyer or DPO before any user other than Faiz |

## 8. Open decisions for Faiz

1. **Trademark and name check for "Mr Market"** (like #499). It is a widely used term from Benjamin Graham, in a book that is not in the public domain as far as I know (not checked). What to check, and where: (a) the Norwegian register at Patentstyret (search "Mr Market", classes 9, 28, 41, 36); (b) EUIPO eSearch plus; (c) the WIPO Global Brand Database; (d) the Apple App Store, Google Play and Steam for apps with the same name; (e) domain names and social handles; (f) whether any finance firm, fund or newsletter trades as "Mr Market" or "Mr. Market". Distinguish the term as a descriptive phrase (hard to own) from a brand someone owns for a game or finance service. Needs a lawyer if the app is published or sold. Recommended: personal use needs no clearance. Run checks (a) to (c) before any public store page or domain. Keep a fallback name ready.
2. **Quantity and cost basis in the database?** Default (round 2): store quantity, because the backend needs it to value positions at today's price. Do not store cost basis, acquired date or notes unless a spec names the need.
3. **Self-host or Railway?** Recommended: keep Railway for v1, check region and backup in its dashboard, and write the answer into `third-party-register.md`.
4. **Which single price source, and have the terms been read?** Recommended: keep yfinance for the owner-only prototype, flag it as unlicensed, and replace before any sharing.
5. **Which tool made the 2D pictures, and may we use them?** Recommended: write the tool, plan and date in `asset-licences.md`; for new art prefer CC0 or art you draw.
6. **Will anyone but Faiz ever use Mr Market?** Recommended: no for v1. If yes, stop and get a real legal answer first.
7. **Any LLM in v1?** Recommended: no. Add one only through a spec with `ai-use-record.md` filled first.
8. **Banned-word list and the one-line disclaimer** (4.5 points 1 and 9). Recommended: adopt as written.

## 9. Handoffs

| To / from | What |
|---|---|
| **System Architect** | Needs: auth design (4.6), data minimum (4.1), export and delete endpoints, no outbound calls except one price source, self-hosted fonts and models. Gives: the field list in `data-map.md` |
| **AI Enablement Lead** | Gives: constitution lines (single owner, no LLM in v1, Rule 5 in one line, no real data in git, nudge rules). Needs: a `compliance-officer` agent and a hook or CI step for the asset gate and banned words |
| **QA and Test Lead** | Needs from me: CI items in 4.6 (gitleaks, audits, licence report, banned-word check). Gives to me: a demo stack with made-up data only |
| **Game Director** | Needs: the nudge rules (4.5) in every game spec. Gives me: any feature that shows money, sends a notification or rewards activity, before it is built |
| **Player Experience Lead** | Needs: the one-line disclaimer, no Buy/Sell wording, no urgency patterns, no streaks. Gives me: wording lists for the banned-word check |
| **Economy Lead** | Needs: "reward knowing, not trading" as the only reward axis. Gives me: any rule that pays out on activity (blocker) |
| **3D Tech Lead** | Gives me: every new model, texture and sound with source and licence. Needs: self-hosted assets only, no CDN |
| **Scrum Master / Product Owner** | Needs: "nudge check" and "data check" lines in the spec and PR templates; the name check as a Ready gate before art spend |
