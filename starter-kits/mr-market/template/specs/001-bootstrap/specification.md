# S001: From the kit to a live "hello" page

Status: Draft

| | |
|---|---|
| Spec issue | #N (opened by the main session after this spec merges) |
| Area | process (bootstrap, S0xx range) |
| Roadmap sprint | Sprint 0 |
| Written by | Scrum Master / Product Owner agent (seed spec, R3b) |

## In plain words

Faiz runs one script and gets a new repo. A page that says "hello" then goes live through the full gate: a task, a PR,
green checks, his merge, a deploy, and a read-only test on the live address. After this, every later feature uses the
same road, and the road is known to work.

## User stories

- **S001-US1.** As the owner, I want one command to make a clean repo from the kit, so that I never copy files by hand.
- **S001-US2.** As the owner, I want nothing to reach `main` without my merge and a green "CI passed", so that I stay in control.
- **S001-US3.** As the owner, I want to see a page live at the real address, so that I know deploys work before real features depend on them.
- **S001-US4.** As the owner, I want the live check to say which commit is running, so that "deployed" is proven, not assumed.

## Acceptance criteria

### S001-AC1 (US1): clean repo from the kit

- **Given** an empty folder and the kit
- **When** the owner runs `bootstrap.sh` on that folder
- **Then** it holds the rule file, the specs folder with the seed specs, the board forms, the PR template, the hooks and the CI workflow, and it is a git repo on `main` with no remote and no commit
- Test level: unit (shell test over a temp folder)

### S001-AC2 (US1): refuses a used folder

- **Given** a folder that already has files in it
- **When** the owner runs `bootstrap.sh` on it
- **Then** it stops with a plain message and changes nothing
- Test level: unit

### S001-AC3 (US1): missing reuse source is listed

- **Given** `--reuse` and a source path in the copy list that does not exist
- **When** the script runs
- **Then** the missing path is listed by name, nothing is invented in its place, and the other rows are still copied
- Test level: unit

### S001-AC4 [manual] (US2): `main` is protected

- **Given** the repo on GitHub
- **When** anyone, including the owner, pushes straight to `main`
- **Then** GitHub refuses it
- Who looks: Faiz, in the repo settings (he turns protection on; no agent can)

### S001-AC5 [manual] (US2): "CI passed" is required

- **Given** a PR whose CI is red or still running
- **When** the owner looks at the merge button
- **Then** it cannot be pressed until the one required check "CI passed" is green (R8, D-Q1)
- Who looks: Faiz at look-and-judge, on the hello PR

### S001-AC6 (US2): the PR template is enforced

- **Given** a PR body that is not the filled-in template, or that lacks `Spec:` and `Task:` lines
- **When** the PR is opened or edited
- **Then** the PR check fails and names the missing part
- Test level: unit (checker script) and CI

### S001-AC7 (US3): the hello page, behind the gate

- **Given** a Task issue for the hello page, opened by the main session after the spec merged
- **When** one task PR carries the page, its test and the ticked task box
- **Then** the PR names `Spec: S001, rev 1` and `Task: S001-T1`, "CI passed" is green, and Faiz's merge puts it on `main`
- Test level: CI

### S001-AC8 (US3): the page is live

- **Given** the merge to `main`
- **When** the deploy finishes
- **Then** the live address shows the word "hello" in the first screen, over HTTPS, with no login prompt for this one page and no real data on it
- Test level: e2e smoke, read-only

### S001-AC9 (US4): the live app names its commit

- **Given** the live address
- **When** the smoke test asks what is running
- **Then** the answer holds the short commit id, and it equals the merge commit on `main`
- Test level: e2e smoke

### S001-AC10 (US3): the smoke test cannot write

- **Given** the smoke test project
- **When** it runs against the live address
- **Then** it sends no request other than GET, and a contract test fails if that changes
- Test level: unit (contract test over the smoke files)

### S001-AC11 [manual] (US3): Faiz sees it

- **Given** the verified live page
- **When** Faiz opens the address on his phone
- **Then** he sees "hello" and the page loads in a few seconds
- Who looks: Faiz at look-and-judge

### S001-AC12 (US4): status words follow checks

- **Given** the hello task has been merged
- **When** the main session writes status on the Spec issue
- **Then** it says "merged" until AC8 and AC9 pass, then "deployed", then "verified live" only when every AC here is tested or has an evidence line
- Who looks: `truth-checker` in `/verify` (see workflow.md, status words)

## States that are easy to forget

| State | Covered by |
|---|---|
| Empty (nothing to show yet) | not applicable: the page is one word |
| Unknown data (shows as fog) | not applicable: no data |
| Error or offline | S001-AC8 fails the smoke test when the address does not answer; a failed deploy keeps the old page |
| First visit and return visit | not applicable: no state |
| Phone, portrait | S001-AC11 |
| Reduced motion | not applicable: no motion |
| Screen reader | not applicable here; S201 owns Plain view and screen-reader lines |

## Constraints

- Constitution rules on status honesty, one PR per task and the ticked box in the same PR.
- No secret in the repo. The deploy token and any key live in the host's settings only (S901 owns login).
- The hello page is the only page. It is removed or replaced when S301 and S401 land.

## Checks every spec answers

| Check | Answer |
|---|---|
| **Nudge check** | No. A static word moves nobody to trade or return |
| **Data check** | Shows and stores nothing. The commit id is not personal data. No new vendor beyond the repo host and the deploy host, which the Compliance Officer's vendor list must already name |
| **Truth check** | No numbers shown. The commit id comes from the build, not from a person or an LLM |
| **Name check** | No new name or art |

## Out of scope

- Login (S901), the API and database (S401), the 3D scene (S301), the full test harness (S601).
- Creating the GitHub repo and the Project board: Faiz does this once; S002 lists the steps.
- Any real holding, price or LLM call.

## Clarifications log

| # | Date | Question | Answer | Answered by | Changed |
|---|---|---|---|---|---|
| 1 | | Which host serves the hello page: the Railway service from the start, or a static page first? Recommended: the Railway service, so the road is the real one | | Faiz | none |
| 2 | | Is the commit id shown in the page footer or only at a read-only address? Recommended: a read-only address, so the page stays one word | | Faiz | AC9 |

## Revisions

| Rev | Date | What changed | ACs retired / added | PR |
|---|---|---|---|---|
| 1 | | First version | | #N |
