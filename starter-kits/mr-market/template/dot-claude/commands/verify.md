---
description: Phase 6. After a deploy, confirm the live app runs the merge, run the read-only smoke, and list the look-and-judge items
argument-hint: <spec ID, e.g. S101>
---
Verify spec $ARGUMENTS on the live app.

**Input:** merged task PRs of the spec, and Faiz's word that he redeployed (or a live check). **Output:**
a short report on the Spec issue: which criteria are verified live, the look-and-judge list for Faiz, and
any Bug issue or spec revision needed. **Gate:** every criterion verified live (tests and smoke for test
criteria, Faiz's look for "look" criteria); only then the Spec issue closes. **Agents:** `truth-checker`
(live commit and smoke), `player-checker` (headless look at the live pages, read-only).

1. `truth-checker`: does the live app report the merge commit? Run the read-only smoke test. Until both
   pass, the status word is "merged", not "deployed".
2. List each criterion of the spec: verified by CI, by smoke, or waiting for look-and-judge.
3. `player-checker` takes read-only screenshots of the touched places (no non-GET calls, no LLM quota) and
   names what only a real GPU or phone can judge.
4. Write the look-and-judge items for Faiz: one checkbox each, what to open, one question each.
5. A failure becomes a Bug issue naming the criterion, or a spec revision if the spec was wrong.

Never call the spec "verified live" until Faiz has done the look items.
