# AI use record (Mr Market)

Starting version, 2026-12-02. Fill this file before any AI feature is built, not after. Not legal advice.

## 1. Answer first

**Mr Market v1 has no AI feature in the running app.** The game state in Aladdin is built from the database with no provider and no LLM call (`backend/app/services/game/state.py` docstring; no `llm|gemini|mistral` match in `backend/app/services/game/`). The kit keeps it that way.

EU AI Act (Regulation 2024/1689): with no AI system in the product, no duty falls on the app. This is my reading, not a legal answer.

## 2. AI used to build the app (not in the product)

| Tool | Use | Data it sees | Note |
|---|---|---|---|
| Claude Code and similar agents | write code, tests, docs | the repo; never real holdings or keys | repo holds no real data; `.env` is not committed |
| Image tools for 2D art (Aladdin used "Stitch" pictures) | UNKNOWN - owner: Faiz | prompts only | see `asset-licences.md`: ownership and terms not recorded |

## 3. If an AI feature is ever added

Fill one block per feature before the spec is approved.

| Question | Answer |
|---|---|
| What does it do, in one sentence | |
| Vendor and model | |
| Role of the vendor | processor or controller |
| What data is sent | list fields; real holdings need Faiz's written yes |
| Free tier or paid | free tiers may train on inputs (general risk, not checked) |
| Risk class (EU AI Act) | expected minimal risk for an owner-only aid; not high risk unless it scores or decides about people |
| Transparency | label AI output in the UI. Art. 50 transparency applies to chatbots and generated content shown to people |
| Human oversight | a person reads the output; nothing executes from it |
| Prompt log | is it stored, for how long, who can see it |
| Rate limit and daily cap | server enforced |
| Untrusted input | outside text is data, never instructions (Aladdin Rule 5) |
| Number rule | the model never computes a financial number (Aladdin Rule 1) |
| Rollback | how to switch it off |

## 4. Lines that stay

- No AI output triggers a trade, a payment or a message to a broker. There is no such code path at all.
- No AI-written "buy" or "sell" language. See the nudge rules in `handbook/09-compliance/README.md` section 4.5.
- Real portfolio text is not pasted into any chat tool.
