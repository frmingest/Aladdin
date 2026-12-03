"""Tests for check_register.py (plain unittest)."""

import json
import sys
import unittest
from pathlib import Path

sys.path[:0] = [str(Path(__file__).resolve().parent), str(Path(__file__).resolve().parent.parent)]  # kit: tools/; repo: scripts/tests -> scripts
from check_register import REGISTER, added, verdict  # noqa: E402


class Register(unittest.TestCase):
    def test_requirements_added_name(self):
        self.assertEqual(added("backend/requirements.txt", "fastapi==1\nrequests>=2\n", "fastapi==1\nrequests>=2\nHTTPX_extra==3 # x\n"), {"httpx-extra"})

    def test_version_bump_is_not_an_addition(self):
        self.assertEqual(added("backend/requirements.txt", "fastapi==1\n", "fastapi==2\n"), set())

    def test_package_json(self):
        old = json.dumps({"dependencies": {"react": "1"}})
        new = json.dumps({"dependencies": {"react": "1", "three": "2"}, "devDependencies": {"vitest": "3"}})
        self.assertEqual(added("frontend/package.json", old, new), {"three", "vitest"})

    def test_pass_without_new_packages(self):
        self.assertEqual(verdict(["backend/requirements.txt"], {"backend/requirements.txt": set()}, ""), [])

    def test_fail_without_register(self):
        self.assertEqual(len(verdict(["frontend/package.json"], {"frontend/package.json": {"three"}}, "")), 1)

    def test_pass_with_register_change(self):
        self.assertEqual(verdict([REGISTER, "frontend/package.json"], {"frontend/package.json": {"three"}}, ""), [])

    def test_pass_with_written_reason(self):
        body = "x\nThird-party register: no change, a pure maths library\n"
        self.assertEqual(verdict(["frontend/package.json"], {"frontend/package.json": {"three"}}, body), [])

    def test_reason_too_short(self):
        self.assertEqual(len(verdict(["frontend/package.json"], {"frontend/package.json": {"x"}}, "Third-party register: no change, ok")), 1)


if __name__ == "__main__":
    unittest.main()
