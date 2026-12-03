"""Tests for check_ac_coverage.py. Copy next to it (`scripts/tests/`) in the new repo.

Plain unittest so it runs with `python3 -m unittest` before any dependency is installed; pytest collects it too.
Keep this file OUTSIDE the roots the checker scans (backend/tests, frontend/src, frontend/e2e): its made-up AC IDs
would otherwise be reported as tests for criteria no spec defines.
"""

from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

sys.path[:0] = [str(Path(__file__).resolve().parent), str(Path(__file__).resolve().parent.parent)]  # kit: tools/; repo: scripts/tests -> scripts
from check_ac_coverage import check  # noqa: E402

SPEC = """# Spec 003: Storms in the practice yard
Status: {status}

## Acceptance criteria
### S003-AC1: The storm card opens at the storm beat
- Given a newcomer at the storm beat
- When the beat starts
- Then the storm card is on screen with 0 taps

### S003-AC2: Storm beat in two taps
### S003-AC3 [manual]: The rain reads as rain on a real phone

## Clarifications
A miss at S003-AC2 keeps the page locked (this mention is not a definition).
"""


class AcCoverage(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        (self.root / "specs" / "_templates").mkdir(parents=True)
        self.spec = self.root / "specs" / "003-storms"
        self.spec.mkdir()
        (self.root / "tests").mkdir()

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def write(self, rel: str, text: str) -> None:
        path = self.root / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")

    def run_check(self):
        return check(self.root / "specs", [self.root / "tests"])

    def test_done_spec_with_every_ac_covered_passes(self) -> None:
        self.write("specs/003-storms/spec.md", SPEC.format(status="Done"))
        self.write("specs/003-storms/evidence.md", "- S003-AC3 2027-01-10 Faiz, Pixel 7: rain reads as rain\n")
        self.write("tests/storm.spec.ts", 'test("S003-AC1 card opens", () => {});\ntest("S003-AC2 two taps", () => {});\n')
        errors, warnings, _ = self.run_check()
        self.assertEqual(errors, [])
        self.assertEqual(warnings, [])

    def test_pytest_names_with_underscores_count(self) -> None:
        self.write("specs/003-storms/spec.md", SPEC.format(status="Done"))
        self.write("specs/003-storms/evidence.md", "S003-AC3 2027-01-10 Faiz\n")
        self.write("tests/test_storm.py", "def test_s003_ac1_card():\n    pass\n\ndef test_s003_ac2_taps():\n    pass\n")
        errors, _, _ = self.run_check()
        self.assertEqual(errors, [])

    def test_done_spec_missing_a_test_fails(self) -> None:
        self.write("specs/003-storms/spec.md", SPEC.format(status="Done"))
        self.write("specs/003-storms/evidence.md", "S003-AC3 2027-01-10 Faiz\n")
        self.write("tests/storm.spec.ts", 'test("S003-AC1 card opens", () => {});\n')
        errors, _, _ = self.run_check()
        self.assertTrue(any("S003-AC2" in e and "Done" in e for e in errors), errors)

    def test_manual_ac_needs_evidence_not_a_test(self) -> None:
        self.write("specs/003-storms/spec.md", SPEC.format(status="Done"))
        self.write("tests/storm.spec.ts", 'test("S003-AC1", () => {});\ntest("S003-AC2", () => {});\n')
        errors, _, _ = self.run_check()
        self.assertTrue(any("S003-AC3" in e for e in errors), errors)

    def test_a_comment_does_not_count_as_a_test(self) -> None:
        self.write("specs/003-storms/spec.md", SPEC.format(status="Done"))
        self.write("specs/003-storms/evidence.md", "S003-AC3 2027-01-10 Faiz\n")
        self.write("tests/storm.spec.ts", 'test("S003-AC1", () => {});\n// S003-AC2 to do\n')
        errors, _, _ = self.run_check()
        self.assertTrue(any("S003-AC2" in e for e in errors), errors)

    def test_implementing_spec_only_warns(self) -> None:
        self.write("specs/003-storms/spec.md", SPEC.format(status="Implementing"))
        errors, warnings, _ = self.run_check()
        self.assertEqual(errors, [])
        self.assertTrue(any("S003-AC1" in w for w in warnings), warnings)

    def test_ticked_task_without_its_test_fails_even_while_implementing(self) -> None:
        self.write("specs/003-storms/spec.md", SPEC.format(status="Implementing"))
        self.write("specs/003-storms/tasks.md", "- [x] T1 Storm card (S003-AC1)\n- [ ] T2 Two taps (S003-AC2)\n")
        errors, _, _ = self.run_check()
        self.assertEqual(len(errors), 1, errors)
        self.assertIn("S003-AC1", errors[0])

    def test_unknown_ac_in_a_test_fails(self) -> None:
        self.write("specs/003-storms/spec.md", SPEC.format(status="Draft"))
        self.write("tests/storm.test.ts", 'it("S003-AC9 a criterion nobody wrote", () => {});\n')
        errors, _, _ = self.run_check()
        self.assertTrue(any("S003-AC9" in e and "no spec defines it" in e for e in errors), errors)

    def test_duplicate_and_misnumbered_ids_fail(self) -> None:
        self.write("specs/003-storms/spec.md", "Status: Draft\n### S003-AC1: one\n### S003-AC1: again\n### S004-AC1: wrong folder\n")
        errors, _, _ = self.run_check()
        self.assertTrue(any("defined twice" in e for e in errors), errors)
        self.assertTrue(any("must match the folder" in e for e in errors), errors)

    def test_prose_mention_is_not_a_definition(self) -> None:
        self.write("specs/003-storms/spec.md", SPEC.format(status="Draft"))
        errors, _, rows = self.run_check()
        self.assertEqual(errors, [])
        self.assertIn("0 of 2", rows[-1])  # AC1 and AC2 automated, AC3 manual; the Clarifications line adds nothing


if __name__ == "__main__":
    unittest.main()
