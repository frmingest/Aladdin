"""Tests for check_words.py (plain unittest)."""

import sys
import unittest
from pathlib import Path

sys.path[:0] = [str(Path(__file__).resolve().parent), str(Path(__file__).resolve().parent.parent)]  # kit: tools/; repo: scripts/tests -> scripts
from check_words import load_rules, lint_source  # noqa: E402

LIST = """# comment
allow: Mr Market
buy
sell
re:\\bbuy[- ]?(zone|now)\\b
act now
"""


class WordsLint(unittest.TestCase):
    def setUp(self):
        self.allow, self.banned = load_rules(LIST)

    def hits(self, src):
        return [t for _, t, _ in lint_source(src, self.allow, self.banned)]

    def test_clean_string_passes(self):
        self.assertEqual(self.hits('export const a = "Hold and watch the lemonade stand";'), [])

    def test_banned_word_is_found_case_insensitively(self):
        self.assertEqual(self.hits("const a = 'Time to BUY';"), ["buy"])

    def test_whole_word_only(self):
        self.assertEqual(self.hits('const a = "buyer beware, and sellers too";'), [])

    def test_app_name_is_allowed(self):
        self.assertEqual(self.hits('const a = "Mr Market is at the gate";'), [])

    def test_allow_does_not_hide_a_real_hit_in_the_same_string(self):
        self.assertEqual(self.hits('const a = "Mr Market says act now";'), ["act now"])

    def test_regex_rule(self):
        self.assertIn("re:\\bbuy[- ]?(zone|now)\\b", self.hits('const a = "the buy-zone";'))

    def test_comments_and_identifiers_are_not_linted(self):
        self.assertEqual(self.hits("// sell it all\nconst sellPrice = 3;"), [])

    def test_line_number(self):
        hits = lint_source('const a = 1;\nconst b = "sell";', self.allow, self.banned)
        self.assertEqual(hits[0][0], 2)

    def test_template_literal_without_expression(self):
        self.assertEqual(self.hits("const a = `we sell lemons`;"), ["sell"])


if __name__ == "__main__":
    unittest.main()
