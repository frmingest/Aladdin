# Words in Mr Market: one catalogue per place, not a file per version

Owner: Player Experience Lead. Answers question 3 of the brief: challenge Rule 3 for UI copy. Evidence is in `README.md`
section 2 ("Words"); every count there came from `frontend/src/game3d/` at `aecf98a`.

## Answer first

- Keep Rule 3 where a version must be reproducible: LLM prompts, output schemas, rules whose output is stored as a real result, and any string saved inside a record.
- Drop it for UI copy. Labels, plates, dialogue, HUD and practice-yard words are edited in place.
- Git history plus a plain-text snapshot of every string replaces the version files. Every wording change is then one readable diff in the PR.
- This reverses part of Faiz's 2026-11-17 decision (#378, `docs/ops/rule-contradictions-decided-2026-11-17.md` row 5). It is his call (decision 1 in `README.md`).

## Why Rule 3 was extended to words, and what it costs

The reason was sound: never silently change wording Faiz had approved. A new file made the change visible.

What it costs today:

| Cost | Evidence |
|---|---|
| 73 word files in 48 families, 3,511 lines | `ls frontend/src/game3d` |
| To read one advisor line, open up to 7 files | `dialogueV8.ts` imports V7 and V6, down to V1 |
| Dead versions nobody can see | 6 files with no importer outside tests |
| Two live versions of one family at once | `starterWordsV4` and V5; `guideWordsV2` and V3 |
| One panel reads 9 versioned files | `QuestLog.tsx` imports |
| Tests about the files, not the player | 12 test files assert "V(N-1) left as it was" |
| A one-line copy fix means a new file | #440 offered a new `weatherTowerWordsV3.ts` to shorten one clipped banner; the fix wrapped it in drawing code instead (PR #454) |
| Nothing depends on the version number | every `*_VERSION` constant is read only by its own file and tests |
| Enforced by review only | the hook guards `backend/prompts/` alone (`.claude/hooks/block_used_prompt_edit.py`) |

## The catalogue

The folders follow the layout in `handbook/03-3d-tech/README.md` (`places/<place>/` and `data/`).

```
places/<place>/words.ts   one file per place: every string that place shows
data/words/
  advisors.ts             the Oracle, the Partner, the counter: one block per speaker (role names, ruling R14)
  hud.ts                  chips, Back, Plain view, Skip, prompt verbs
  shared.ts               one phrase per idea: unknown, stale, save failed, loading
  glossary.ts             world nouns and their plain meaning
  format.ts               numbers as people say them ("about 17%", "3.39 bn")
  screens.ts              the strings on each screen, per state (for the word caps)
  words.test.ts           the voice rules over all of it
  words.snapshot.txt      every key and string, one per line, sorted
```

The constitution draft already says this: "Player-facing words are not frozen: one words file per place, and git history
is their version" (`template/specs/constitution.md`, rule 3). Two other kit drafts still version words; see `README.md`
section 9.

- **Entries carry their touch form.** `{ desk: "Got it (E)", touch: "Got it" }` only where the two differ. No map keyed by desktop text.
- **Prompts are data.** `{ verb: "Talk", object: "the Oracle" }`. The HUD renders "[E] Talk to the Oracle" on a desktop and "Talk" on the seal. No parsing of "Press E to".
- **The snapshot is plain text.** A test writes `key = "string"` lines and compares them with `toMatchFileSnapshot` (Vitest 2.1.9 is installed and has it). A PR that changes words shows exactly those lines, before and after.
- **Seed from Aladdin.** Copy the newest version of each family as the first catalogue, then edit. Do not rewrite from memory.

## The voice test (one file, runs on every string)

1. No sentence over 12 words on a card face, plate or label. Rules foldouts may be longer.
2. At most 35 words on any one screen, per `screens.ts` (the yard's cap today, `starterWordsV4.test.ts:40`).
3. Banned everywhere: buy, sell, points, streak, reward, XP, congrats (merged from the 19 regexes; `dialogueV7.test.ts:22`).
4. Grown-up words banned in the yard (net debt, EBITDA, valuation, P/E, thesis...). "Mr Market" is not on this list: it is the app's name and a character (ruling R13; `banned-words.txt` allows it).
5. No number with 3 or more decimals; numbers come from `format.ts`.
6. No key letters in a touch string.
7. Every capitalised world noun is in `glossary.ts`.

## The honest trade-off

| We lose | How much it matters | Mitigation |
|---|---|---|
| Running old and new copy side by side | Rare; never done in Aladdin as far as I found | A flag in the catalogue for a deliberate A/B |
| The friction that made people stop and think | Real | Voice test, the snapshot diff, a reviewer who quotes each changed line |
| Snapshots updated without reading (`-u`) | Real | The diff is plain text in the PR; the PR template asks "Words changed: N lines" |
| A string that later becomes part of a saved record | Would break history | Such a string gets a stable id and is append-only (standard rule 18) |

What we gain: about 12 files instead of 73. One place to read what a character says. No dead or doubled versions. Fixes go where they belong. Tests check what the player sees, not which file was left alone.
