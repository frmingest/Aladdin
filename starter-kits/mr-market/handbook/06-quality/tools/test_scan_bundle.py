"""Tests for scan_bundle.py (plain unittest). Secret-shaped strings are built in pieces so gitleaks stays quiet."""

import sys
import unittest
from pathlib import Path

sys.path[:0] = [str(Path(__file__).resolve().parent), str(Path(__file__).resolve().parent.parent)]  # kit: tools/; repo: scripts/tests -> scripts
from scan_bundle import BUILT_IN_HOSTS, load_hosts, scan_text  # noqa: E402

A = set(BUILT_IN_HOSTS)


class Bundle(unittest.TestCase):
    def test_clean(self):
        self.assertEqual(scan_text('x="http://www.w3.org/2000/svg";fetch("/api/health")', A, []), [])

    def test_api_key(self):
        key = "AI" + "za" + "a" * 35
        self.assertEqual(scan_text(f'k="{key}"', A, []), ["secret-shaped string: Google API key"])

    def test_database_url(self):
        url = "postgres" + "://user:pw@db.internal/x"
        self.assertIn("secret-shaped string: database URL with password", scan_text(url, A, []))

    def test_forbidden_name(self):
        self.assertEqual(scan_text("process.env.SESSION_SECRET", A, ["SESSION_SECRET"]), ["forbidden name: SESSION_SECRET"])

    def test_third_party_host(self):
        self.assertEqual(scan_text('src="https://fonts.googleapis.com/css"', A, []), ["third-party host: fonts.googleapis.com"])

    def test_allowed_host_and_subdomain(self):
        self.assertEqual(scan_text("https://cdn.example.org/a", {"example.org"}, []), [])

    def test_allow_file_needs_a_reason(self):
        hosts, missing = load_hosts("a.example  # docs link\nb.example\n# note\n")
        self.assertEqual(hosts, {"a.example", "b.example"})
        self.assertEqual(missing, ["b.example"])


if __name__ == "__main__":
    unittest.main()
