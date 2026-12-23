# Handling: Unclassified — public
"""The public beta's registry: links point at records by position, so removing a record must renumber them."""
import json
import re
import unittest
from pathlib import Path

BETA = Path(__file__).resolve().parent.parent / "public-beta"


class BetaRegistry(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        text = (BETA / "reg.js").read_text(encoding="utf-8")
        cls.reg, _ = json.JSONDecoder().raw_decode(text, text.index("window.REG=") + len("window.REG="))

    def test_every_link_points_at_a_record(self):
        n = len(self.reg["o"])
        self.assertTrue(all(0 <= a < n and 0 <= b < n for a, b, *_ in self.reg["l"]))

    def test_ids_are_unique(self):
        ids = [o["id"] for o in self.reg["o"]]
        self.assertEqual(len(ids), len(set(ids)))

    def test_shown_counts_match(self):
        n, uncited = len(self.reg["o"]), sum(not o.get("s") for o in self.reg["o"])
        watch = (BETA / "watch.js").read_text(encoding="utf-8")
        self.assertIn(f"{uncited} of {n:,} records cite no source", watch)
        self.assertIn(f"{n:,} registry objects", watch)
        self.assertEqual(int(re.search(r'"objects":(\d+)', (BETA / "data.js").read_text(encoding="utf-8")).group(1)), n)


if __name__ == "__main__":
    unittest.main()
