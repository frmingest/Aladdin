# Third-party register (Mr Market)

Starting version, 2026-12-02. Update in the same PR that adds, changes or drops a vendor. Terms and regions were not checked by the author (no web access): each is UNKNOWN until Faiz reads it.

Role words: **processor** = handles data for us on our instructions; **controller** = decides on its own what to do with data; **none** = receives no personal or financial data.

## 1. Vendors in v1

| Vendor | What it sees | Role | Runs where | Terms the repo relies on | Status |
|---|---|---|---|---|---|
| Railway (host, Postgres) | everything stored: holdings, weights, values, cash, login hash | processor (if Faiz is controller) | UNKNOWN - owner: Faiz | none recorded in Aladdin | needs region, backup and data-processing terms check |
| One price source (decision pending) | ticker symbols; the vendor also sees the server IP | controller of its own data; sees no holdings, but a list of tickers is a hint of what he owns | UNKNOWN - owner: Faiz | Yahoo data via `yfinance` in Aladdin (`backend/app/providers/yfinance_provider.py`); terms of use not checked | decide: keep for owner-only prototype, replace before sharing |
| GitHub | source code, issues | processor | UNKNOWN - owner: Faiz | repo stays private | no real data ever in git |

## 2. Vendors dropped from Aladdin (do not bring back without a spec)

| Vendor | What it saw in Aladdin | Aladdin path | Why dropped |
|---|---|---|---|
| Google AI Studio (Gemini) | prompts with evidence text from documents and holdings; research prompts with ticker and sector | `backend/app/providers/google_ai_studio_provider.py`, `gemini_research_provider.py` | no LLM in v1 |
| Mistral | prompts with evidence text | `backend/app/providers/mistral_provider.py` | no LLM in v1 |
| Tavily | search queries (off by default) | `backend/app/providers/tavily_research_provider.py` | no LLM in v1 |
| Object storage (S3 compatible, R2 or Supabase aliases) | original uploaded financial documents | `backend/app/providers/object_storage_s3.py` | no documents in v1 |
| Google Fonts | visitor IP and browser details on every page load | `frontend/index.html:9-13` | replaced by self-hosted fonts |
| FRED, Norges Bank, SSB | series ids; the FRED key sits in a URL parameter | `backend/app/providers/fred_risk_free_rate_provider.py`, `macro_data_providers.py` | macro pages left behind |
| Oslo Bors Newsweb | issuer lookups (public announcements) | `backend/app/providers/newsweb_provider.py` | not needed by the game |
| SEC EDGAR, ESEF index, Gold API, Xtrackers and LGIM holdings | public lookups (not read in detail: not checked) | `backend/app/providers/` | not needed by the game |
| Supabase (retired 2026-10-14, per `CLAUDE.md`) | was the database host | n/a | already gone |

Ollama (local model worker, `backend/app/providers/ollama_provider.py`) sends nothing to a third party unless exposed through a tunnel. Not in v1.

## 3. Rules for adding a vendor

1. A spec says why. A cheaper way with no vendor is tried first.
2. Fill a row here: what it sees, role, region, the terms link, date read, who read them.
3. Update `data-map.md` section 3.
4. Anything that sees holdings, weights or values needs Faiz's decision, in writing, in the PR.
5. Free tiers of LLM services may use inputs to improve the vendor's products. This is a general risk, not checked for any vendor here. Never send real holdings to a free tier.
6. Secrets by variable name only; never in this file.

## 4. Enterprise copy

Not applicable to this app. If someone copies this kit into an employer's repo, none of the vendors above is approved there by default. The controller, approved processors and data residency change. See `COMPLIANCE-CONCERNS.md` in Aladdin for shape only.
