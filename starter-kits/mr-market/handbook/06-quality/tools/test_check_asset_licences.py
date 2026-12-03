"""Tests for check_asset_licences.py (plain unittest)."""

import sys
import unittest
from pathlib import Path

sys.path[:0] = [str(Path(__file__).resolve().parent), str(Path(__file__).resolve().parent.parent)]  # kit: tools/; repo: scripts/tests -> scripts
from check_asset_licences import covered_patterns, uncovered  # noqa: E402

MD = """# Asset licences
## 1. Recorded
| Asset | Path |
|---|---|
| Lemon pack | `public/models/lemon/` |
| Logo | `src/assets/logo.svg` |
| Sounds | `public/audio/*.ogg` |
## 2. Not recorded: the gaps
| Art | `src/assets/art/` |
"""


class AssetGate(unittest.TestCase):
    def setUp(self):
        self.p = covered_patterns(MD)

    def test_folder_covers_children(self):
        self.assertEqual(uncovered(["frontend/public/models/lemon/a.glb"], self.p), [])

    def test_exact_and_glob(self):
        self.assertEqual(uncovered(["frontend/src/assets/logo.svg", "frontend/public/audio/pop.ogg"], self.p), [])

    def test_unlisted_file_fails(self):
        self.assertEqual(uncovered(["frontend/public/x.png"], self.p), ["frontend/public/x.png"])

    def test_gap_section_does_not_count(self):
        self.assertEqual(uncovered(["frontend/src/assets/art/a.webp"], self.p), ["frontend/src/assets/art/a.webp"])

    def test_licence_texts_are_exempt(self):
        self.assertEqual(uncovered(["frontend/public/models/LICENSE-Kenney.txt", "frontend/public/CREDITS.md"], self.p), [])


if __name__ == "__main__":
    unittest.main()
