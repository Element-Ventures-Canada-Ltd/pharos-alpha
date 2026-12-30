"""Handling: Unclassified — public. The launch cost ranges: figures on screen come from the data file, and the parts still make the whole."""
import json
import pathlib
import re
import unittest

BETA = pathlib.Path(__file__).resolve().parents[1] / "public-beta"


class LaunchRanges(unittest.TestCase):
    def setUp(self):
        text = (BETA / "ltn_data.js").read_text(encoding="utf-8")
        self.d = json.loads(re.search(r"window\.LTN = (\{.*\});", text).group(1))
        self.js = (BETA / "ltn.js").read_text(encoding="utf-8")

    def test_ground_works_are_counted_once(self):
        self.assertEqual(self.d["baseline"], 6690)
        for col in ("noai", "ai"):
            self.assertLess(self.d["rows"]["cap"][col][2], self.d["baseline"])

    def test_parts_make_the_whole(self):
        # Medians do not add exactly; a second count of the ground works would miss by far more than 5%.
        for col in ("noai", "ai"):
            parts = sum(self.d["rows"][k][col][2] for k in ("medium", "light", "ground", "medfail", "lightfail", "train"))
            self.assertLess(abs(parts / self.d["rows"]["cap"][col][2] - 1), 0.05)

    def test_every_row_rises(self):
        for name, row in self.d["rows"].items():
            for col in row.values():
                self.assertEqual(col, sorted(col), name)

    def test_old_figure_appears_only_as_the_correction(self):
        self.assertEqual(re.findall(r"7\.4\s?(?:billion|B)", self.js), ["7.4 billion"])
        self.assertIn("earlier versions said C$7.4 billion because some ground works were counted twice", self.js)


if __name__ == "__main__":
    unittest.main()
