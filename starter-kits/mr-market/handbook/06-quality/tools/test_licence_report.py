"""Tests for licence_report.py (plain unittest)."""

import sys
import unittest
from pathlib import Path

sys.path[:0] = [str(Path(__file__).resolve().parent), str(Path(__file__).resolve().parent.parent)]  # kit: tools/; repo: scripts/tests -> scripts
from licence_report import licence_ok, npm_rows, pip_rows, report  # noqa: E402


class Licences(unittest.TestCase):
    def test_common_permissive(self):
        for s in ["MIT", "MIT License", "Apache-2.0", "BSD License", "ISC", "(MIT OR Apache-2.0)"]:
            self.assertTrue(licence_ok(s), s)

    def test_copyleft_and_unknown_fail(self):
        for s in ["GPL-3.0", "AGPL-3.0-only", "LGPL-2.1", "UNKNOWN", "", "SSPL-1.0"]:
            self.assertFalse(licence_ok(s), s)

    def test_or_needs_one_and_needs_all(self):
        self.assertTrue(licence_ok("GPL-3.0 OR MIT"))
        self.assertFalse(licence_ok("MIT AND GPL-3.0"))

    def test_npm_list_and_scoped_name(self):
        rows = npm_rows({"@scope/pkg@1.2.3": {"licenses": ["MIT", "Apache-2.0"]}})
        self.assertEqual(rows[0][1:3], ("@scope/pkg", "1.2.3"))
        self.assertTrue(licence_ok(rows[0][3]))

    def test_report_flags_and_exception_clears(self):
        rows = pip_rows([{"Name": "psycopg", "Version": "3", "License": "GNU Lesser General Public License v3"}])
        _, bad = report(rows, set())
        self.assertEqual(len(bad), 1)
        _, bad = report(rows, {"psycopg"})
        self.assertEqual(bad, [])


if __name__ == "__main__":
    unittest.main()
