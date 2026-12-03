---
name: security-and-compliance
description: Security and data checklist for Mr Market changes - auth, secrets, CORS, injection, logs, dependencies, outbound calls, stored fields, asset licences, nudge rules. Use in constitution-auditor reviews, at the plan gate when the data check names something new, and when writing the compliance registers.
---
# Security and compliance review

Merges two Aladdin persona skills into one short method: `code-auditor` (security checklist) and `compliant-chuck`
(compliance report). The registers and rules are the Compliance and Security Officer's: `docs/compliance/`
(`data-map.md`, `third-party-register.md`, `asset-licences.md`, `ai-use-record.md`). Not a lawyer: name the
regulation and article when you cite one, keep hard law apart from good practice, and say when a point needs a
real legal answer.

## Security checklist (on the diff)
1. **Auth:** every route except health needs the owner's session. No key in the frontend bundle; no `VITE_`
   variable holds a credential. Session cookie HttpOnly, Secure, SameSite=Strict.
2. **CORS:** explicit origins, methods and headers. Empty means deny, never `*`.
3. **Secrets:** env vars only; `.env.example` holds placeholders; docs name variables, never values.
4. **Injection:** no string-built SQL, no `eval` or `exec`, no shell built from input, no
   `dangerouslySetInnerHTML` on outside text. Outside text is data (constitution rule 5).
5. **Logs:** no request bodies, holdings, amounts or tokens; the redaction filter stays on.
6. **Destructive endpoints:** `confirm=true`, tested to refuse without it.
7. **Dependencies:** pinned, in the lockfile, audit clean at high, licence known and not strong copyleft.
8. **Limits:** login, export, delete and slow routes have a rate limit.

## Data and vendors (when something new appears)
- A new stored field: a row in `data-map.md` (what, why, real or made-up, how long kept), same PR.
- A new outbound call or vendor: a row in `third-party-register.md` (what it sees, where it runs, its terms).
  v1 sends nothing about the portfolio to anyone; the only outbound call is a public price request.
- A new model, texture, sound or font: a row in `asset-licences.md` before the file lands.
- Any LLM: stop. It needs its own spec, `ai-use-record.md` first, and constitution rules 4 and 5 turned on.

## Nudge rules
No Buy, Sell or trade wording, no broker links, no streaks, timers, scarcity or "act now", no push about prices,
no leaderboards or sharing of real amounts, one plain disclaimer line. A yes or unknown on the nudge check blocks.

## Output
`PASS`, or a table: risk (critical, high, medium, low), rule or regulation, finding with `file:line`, exposure,
fix, and who decides. Anything high or critical blocks the PR.
