# First session: paste this into Claude Code in the new Mr Market repo

**Before you paste:** run `bootstrap.sh` (kit README, step 2). Create the private GitHub repo yourself and add it as `origin`. The top 8 decisions are already answered and logged in `specs/decisions.md`. For the rest, fill in the line below, or leave it as "recommended".

Copy everything inside the box.

````text
You are starting Mr Market, a new repo made from the Mr Market starter kit. It is a 3D game that shows my real
portfolio as a world, built on a Buffett/Munger owner's mind. It never buys, sells or moves money.

Read these first, in order: CLAUDE.md, specs/constitution.md, docs/handbook/STARTER-KIT.md,
docs/handbook/DECISIONS-FOR-FAIZ.md, docs/handbook/07-process/workflow.md, docs/handbook/07-process/roadmap.md.
Follow CLAUDE.md and the constitution for everything below. If anything here conflicts with them, stop and tell me.

The top 8 decisions are answered and logged in specs/decisions.md (D-001 to D-008). My answers to the other
decisions in DECISIONS-FOR-FAIZ.md: <<"all recommended", or list e.g. "D-T5 two themes; D-C4 another source">>

## Step 1: preflight (no code, no commits)
1. Run the session start routine from CLAUDE.md. Report git status, the remote and the branch.
2. Run the hook tests: python3 -m unittest discover -s .claude/hooks -p "test_*.py". Then run the tool tests that
   came with the kit (the test_*.py files the copy list placed). Report pass or fail with the output.
3. Run the AC coverage check over specs/. It should read the seed specs and find 0 tests: that is expected.
4. List every FILL marker in .github/workflows/ci.yml and .pre-commit-config.yaml, every env var the architecture
   needs (names only, never values), and any decision I have not answered. Ask me all of it in ONE numbered list.
5. The bootstrap printed files that name real exchange tickers. Replace those names with made-up ones (decision
   D-T8) in a "chore" change, and list each file you changed.

## Step 2: Sprint 0, the method's first real run
1. Append my other decision answers to specs/decisions.md as new rows (D-009 and up). If any differs from the
   default, change the kit files that assumed it. DECISIONS-FOR-FAIZ.md names them. D-008 means the name check
   is still to do: open an owner:faiz issue for it.
2. Run /clarify on specs/001-bootstrap/specification.md. Ask me its open questions with your recommended answers.
3. Then run /plan and /tasks. Open ONE spec PR holding specification, plan and tasks, using /ship-pr. My merge is
   the approval. Write no code before that merge.
4. After I merge: open one Task issue per line of tasks.md, then work them one PR at a time with /implement,
   /review and /ship-pr. Never merge, never push to main, never claim more than the status words allow.

## How I want you to work
- Plain words: answer first, short sentences. End each session with about 100 words: what changed, what I must do.
- Board first: no branch, commit or PR without an issue.
- Mr Market never calls Aladdin at run time. A file reused from Aladdin keeps a first-line provenance comment naming
  its source path.
- If a check cannot run here, say which one, and open the PR as a draft.
````
