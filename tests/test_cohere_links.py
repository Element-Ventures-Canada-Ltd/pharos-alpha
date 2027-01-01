# Handling: Unclassified — public
# SPDX-License-Identifier: Apache-2.0
"""Links without a source stay labelled and out of the record."""
import re
import unittest
from pathlib import Path

BETA = Path(__file__).resolve().parent.parent / "public-beta"
SRC = (BETA / "cohere.js").read_text(encoding="utf-8")


class CohereLinks(unittest.TestCase):
    def test_every_hypothesis_says_it_has_no_source(self):
        block = SRC[SRC.index("const H = ["):SRC.index("const F = {")]
        rows = re.findall(r"^\s+\[[A-Z], [A-Z], ", block, re.M)
        self.assertEqual(len(rows), 2)
        self.assertEqual(block.count("NO + "), len(rows))
        self.assertIn("No source links these, and neither party has stated it.", SRC)

    def test_hypotheses_are_not_recorded_as_links(self):
        recorded = re.findall(r"\[([A-Z]), C, '(?:leads|merged)", SRC)
        self.assertEqual(recorded, ["S", "L"])
        self.assertEqual(SRC.count("RELN.add("), 1)

    def test_no_control_label(self):
        self.assertIn("cb: 'Not traced yet'", SRC)
        self.assertNotRegex(SRC, r"k: '(?:ca|al|us|of)'")

    def test_page_loads_it(self):
        self.assertIn('src="cohere.js"', (BETA / "index.html").read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
