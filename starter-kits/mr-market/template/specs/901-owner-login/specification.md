# S901: Owner login, closed by default

Status: Draft

| | |
|---|---|
| Spec issue | #N (opened by the main session after this spec merges) |
| Area | compliance |
| Roadmap sprint | Sprint 0 or 1 (with the walking skeleton, S400) |
| Written by | Compliance and Security Officer agent (seed spec, R3b) |

## In plain words

Only Faiz can open Mr Market. He signs in once with a passphrase and stays signed in on that browser for a while. A visitor with no sign-in sees nothing about his holdings. If login is not set up, the app will not start. No secret ever sits in the code the browser downloads.

## User stories

- **S901-US1.** As the owner, I want to sign in with a passphrase, so that nobody else can see my holdings.
- **S901-US2.** As the owner, I want the app to refuse to run unprotected, so that a forgotten setting never exposes my data.
- **S901-US3.** As the owner, I want repeated wrong guesses to be slowed down, so that nobody can guess my passphrase.
- **S901-US4.** As the owner, I want to sign out and have that end the session everywhere, so that a lost laptop is not a leak.
- **S901-US5.** As a reviewer, I want proof that no secret is in the browser bundle, so that the old "key in the bundle" mistake cannot return.

## Acceptance criteria

### S901-AC1 (US1): sign in

- **Given** a configured owner passphrase and no session
- **When** the owner submits the right passphrase on the login screen
- **Then** the browser receives a session cookie that is HttpOnly, Secure and SameSite=Strict, and the world opens
- Checked by: backend test on the cookie flags; browser test that the world opens after login.

### S901-AC2 (US1): wrong passphrase

- **Given** no session
- **When** a wrong passphrase is submitted
- **Then** the answer is a plain "That did not work" with no hint whether the passphrase or anything else was wrong, and no cookie is set
- Checked by: backend test.

### S901-AC3 (US1): closed by default

- **Given** a request with no session cookie, to any route except the health check and the login route
- **When** it arrives
- **Then** the answer is 401 and the body holds no holding, price or account data
- Checked by: backend test that walks every registered route and fails on a route that is open and not on the allow-list. A new route is closed unless someone adds it to the allow-list with a reason.

### S901-AC4 (US2): refuse to start unprotected

- **Given** the setting for production mode is on and the owner passphrase hash or the session secret is missing or empty
- **When** the api starts
- **Then** it exits with a clear message naming the missing setting (by name only, never a value)
- Checked by: backend test of the startup check.

### S901-AC5 (US2): no weak values in production

- **Given** production mode
- **When** the session secret is shorter than 32 random bytes, or equals a placeholder from `.env.example`
- **Then** the api refuses to start
- Checked by: backend test.

### S901-AC6 (US3): rate limit on login

- **Given** a caller who failed login several times in a short window
- **When** the caller tries again
- **Then** the answer is 429 with a retry time, and a right passphrase is also refused until the window passes
- Checked by: backend test. The limits (attempts, window) are set in the plan and written as settings, not code constants.

### S901-AC7 (US3): the limit is per caller and also global

- **Given** one caller spreading attempts over many addresses is possible
- **When** the global failure count passes a higher limit
- **Then** login slows for everyone and the owner still has a way in through the host console (documented in the plan)
- Checked by: backend test of the global counter.

### S901-AC8 (US4): sign out

- **Given** a signed-in owner
- **When** they sign out
- **Then** the session is deleted on the server (not only the cookie in the browser), and the old cookie is refused after that
- Checked by: backend test that reuses the old cookie.

### S901-AC9 (US4): session ends

- **Given** a session older than its maximum age, or idle longer than its idle limit
- **When** a request arrives with its cookie
- **Then** the answer is 401 and the login screen shows
- Checked by: backend test with a fake clock. The ages are settings.

### S901-AC10 (US5): no secret in the bundle

- **Given** a production build of the frontend
- **When** CI searches the built files
- **Then** no environment variable name that holds a credential, no session secret and no passphrase appear, and no `VITE_` variable holds a credential
- Checked by: a CI step on the built output. It also fails on any request to another origin at page load (no third-party font or script).

### S901-AC11 (US5): the origin and headers

- **Given** the deployed stack
- **When** a browser opens the app
- **Then** the world and the api share one origin, no cross-origin permission is granted, and the response carries a content security policy, `X-Content-Type-Options: nosniff` and `Referrer-Policy: no-referrer`
- Checked by: backend or proxy test on headers; a browser test that a cross-origin call from another page is refused.

### S901-AC12 (US1): login screen is the only open page

- **Given** a visitor with no session who opens any address of the app
- **When** the page loads
- **Then** the login screen shows, with no world, no holding name and no price in the page or in the responses behind it
- Checked by: browser test on the demo stack with the session removed.

### S901-AC13 [manual] (US1): the owner can get back in

- **Given** the owner has forgotten the passphrase
- **When** they follow the recovery steps in the plan (reset the stored hash from the host console)
- **Then** they sign in with a new passphrase, and old sessions are gone
- Checked by: the owner, once, on a test deployment. Result goes in `evidence.md`.

### S901-AC14 (US1): the passphrase is never stored or logged in clear

- **Given** the database, the logs and the error pages
- **When** a login succeeds or fails
- **Then** only a slow salted hash of the passphrase exists, and no log line holds the passphrase, the cookie value or the session secret
- Checked by: backend test that captures logs during a login.

## States that are easy to forget

| State | What the owner sees |
|---|---|
| Empty (nothing to show yet) | Not applicable: login shows before any data |
| Unknown data (shows as fog, never a made-up number) | Not applicable |
| Error or offline | "Can't reach the world right now", no technical detail |
| First visit and return visit | First: login. Return within the session age: straight to the world |
| Phone, portrait | The login field and button fit at 390 px width, the passphrase field allows a password manager |
| Reduced motion | No motion on the login screen |
| Screen reader | The field has a label and the error is announced |
| Demo stack | Login is bypassed only when the app runs with made-up data and demo mode on; never in production |

## Constraints

- Constitution rule 9 (secrets and real data stay out) and section 5 (security baseline).
- No third-party login service in v1: it would be a new vendor (rule 7) that sees when the owner opens the app.
- No library or algorithm names here; the plan chooses them and names their licences.
- Words on the login screen pass the words lint (`docs/compliance/banned-words.txt`).

## Checks every spec answers

| Check | Answer |
|---|---|
| **Nudge check.** Does this make the owner more likely to trade, check more often, or act on a price move? Yes or unknown blocks the spec | No. Login adds no reward, count or reminder. No "welcome back" message with a count of days |
| **Data check.** What real data does it show, store or send? Any new field, vendor or library? | Stores one passphrase hash and server-side sessions. Sends nothing out. No vendor. The plan lists any library with its licence |
| **Truth check.** Does every number shown come from tested code, never from an LLM? Does unknown stay unknown? | No numbers shown |
| **Name check.** Any new name, brand-like word or art? Checked against real brands before art is made | None |

## Out of scope

- More than one user, roles, sharing, password reset by email (needs a mail vendor), social login.
- Two-factor sign-in and passkeys: a later spec once the single-owner version works. Passkeys are the likely next step. Not decided here.
- Per-route rate limits other than login (export and delete come with S905).
- Encryption of the database at rest (host feature; recorded in `third-party-register.md`).

## Clarifications log

| # | Date | Question | Answer | Answered by | Changed |
|---|---|---|---|---|---|
| 1 | | Passphrase or passkey first? Draft assumes passphrase | | | |
| 2 | | Session age and idle limit: how long may a phone stay signed in? | | | |
| 3 | | Does the demo stack skip login, or use a known demo passphrase? | | | |

## Revisions

| Rev | Date | What changed | ACs retired / added | PR |
|---|---|---|---|---|
| 1 | 2026-12-03 | First version | AC1 to AC14 | #N |
