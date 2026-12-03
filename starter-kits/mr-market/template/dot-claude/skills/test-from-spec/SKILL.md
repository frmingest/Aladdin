---
name: test-from-spec
description: Turn acceptance criteria into tests that fail first and carry the criterion ID, at the right layer (pytest, Vitest, Playwright demo stack, headless 3D). Use when building a task, and when checking that a criterion is really tested.
---
# Tests from the spec

Replaces the generic `qa-testlead` persona. Kept from its Aladdin section (`.claude/skills/qa-testlead/SKILL.md`):
the four layers, unknown stays unknown, the read-only smoke rule, and "headless only". The strategy and CI jobs
are the QA and Test Lead's (`docs/test-strategy.md`).

## The steps
1. For each criterion your task covers, read its Given / When / Then and its "Checked by".
2. Pick the layer: pure logic -> unit (pytest or Vitest); an endpoint -> API test; a flow through the world ->
   e2e on the demo stack; a place that loads and responds -> headless 3D; "look" -> no test, it goes on the
   look-and-judge list.
3. Name the test with the ID first: `it("S101-AC2: unknown value draws fog", ...)`,
   `def test_s101_ac2_unknown_value_is_fog():`. `scripts/check_ac_coverage.py` reads these names.
4. Write it first and run it: it must fail, for the reason the criterion states. A test that passes before the
   code exists tests nothing.
5. Assert the Then exactly: the value, the word, the shape, the stored row. Not "is truthy".
6. Build until it passes. Then run the whole suite of that layer.

## Rules that shape every test
- Numbers: exact expected values, including zero, negative, missing and unknown. Unknown stays unknown (`None`,
  fog), never 0.
- Mapping first: test the pure `*Logic.ts` or Python rule, including the unknown and stale input; never test a
  drawing by snapshot alone.
- Words files: the banned-word test and the screen word budgets stay green.
- No real data: fixtures use Pip's Lemonade and made-up coins. No test touches production or spends LLM quota.
- The smoke test is read-only: GET only.
- Headless software WebGL proves a place loads, counts draws and handles clicks. It does not prove the look or
  the frame rate: say "headless only".

## Output
Tests added, each with its criterion ID and layer, the exact command to run them, the result, and what the
tests cannot show.
