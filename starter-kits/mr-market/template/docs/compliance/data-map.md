# Data map (Mr Market)

Starting version, 2026-12-02. Update this file in the same PR that adds or changes a stored field or a data flow.
Owner of the data and of this file: Faiz. Not legal advice.

## 1. Rules

- Controller: Faiz, for his own private use. If anyone else ever uses the app, stop and get a real legal answer (GDPR Art. 2(2)(c) household exemption no longer holds).
- No real holdings, amounts or documents in git, tests, fixtures, screenshots or docs. Use made-up data (Pip's Lemonade).
- No LLM and no uploaded documents in v1.

## 2. What is stored

| Field | Table (planned) | Class | Needed by the game | Keep in v1 | Retention |
|---|---|---|---|---|---|
| ticker, name, sector, currency | `holdings` | financial, personal | yes | yes | until the owner deletes |
| weight % | `positions` | financial | yes | yes | until deleted |
| market value | computed, not stored as a column unless a spec says so | financial | yes (size of buildings) | derived from quantity and price | n/a |
| last price and date | `prices` | public market data | yes | yes | UNKNOWN - owner: Faiz (suggest thin old rows) |
| quantity (shares held) | `positions` | financial | yes: the backend multiplies it by today's price to get the value (Rule 1: arithmetic in code). Settled with the Architect's table list, round 2 | yes | until deleted |
| cost basis, acquired date, position notes | none | financial, private | no. Gain or loss invites trading talk and the game shows none | **not stored in v1.** A spec must name the need first | n/a |
| cash per account | `accounts` | financial | yes (if a cash room exists) | yes | until deleted |
| account name (a label chosen by the owner) | `accounts` | personal | UNKNOWN - owner: Faiz | optional | until deleted |
| account number | none | identifier | no | **never stored** | n/a |
| notes, thesis, journal text | none in v1 | private opinion | no for v1 | no | n/a |
| uploaded documents and extracted text | none | financial documents | no | **not in v1** | n/a |
| LLM prompts and responses | none | evidence copies | no | **not in v1** | n/a |
| owner login (password hash or passkey) | `owner` | credential | yes | yes | until changed |
| game state (rooms opened, settings) | `game_state` | low | yes | yes | until deleted |

Today's Aladdin tables for comparison (opened 2026-12-02): `backend/app/models/holding.py`, `portfolio.py`, `account.py` (has `account_number`), `document.py`, `llm_prompt_log.py` (30 days retention default, `backend/app/config/settings.py:71`).

## 3. What leaves the app

| Flow | To | What | When | Needed |
|---|---|---|---|---|
| Price request | the chosen price source (see `third-party-register.md`) | ticker symbols only | on refresh | yes |
| Page load | host of the frontend (Railway or self-hosted) | visitor IP, browser details | each visit | yes |
| Fonts | none (self-hosted) | nothing | n/a | n/a |
| Everything else | none | nothing | n/a | n/a |

Rule: a new flow out needs a row here, a row in `third-party-register.md`, and a spec.

## 4. Where it is stored

| Store | What | Region | Backup |
|---|---|---|---|
| Postgres on the host | all tables above | UNKNOWN - owner: Faiz (check Railway dashboard) | UNKNOWN - owner: Faiz |
| Browser local storage | UI settings only, no holdings | owner's device | n/a |
| Logs | no request bodies, no holdings, no tokens | host | UNKNOWN - owner: Faiz |

## 5. Owner rights, built in

- Export everything: one endpoint (Spec 905).
- Delete everything: one endpoint, `confirm=true`, never called against production by an agent unless Faiz asks in the conversation.
- Demo mode: made-up data only; refuses writes.

## 6. Open items

- Region and backup of the database: UNKNOWN - owner: Faiz.
- Quantity is stored, cost basis is not (default, see README open decision 2). Faiz may flip it.
- Price retention: UNKNOWN - owner: Faiz.

## 7. Architect table list check (round 2)

`template/docs/architecture.md` Holdings row lists `companies`, `accounts` (name and cash, no account number), `position_snapshots` (file hash, not the file) and `positions`. That matches this map. Asked of the Architect: `positions` holds quantity and no cost basis, acquired date or notes; the import file itself is never kept.
