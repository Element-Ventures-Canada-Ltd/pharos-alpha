# Handling: Unclassified — public
# SPDX-License-Identifier: Apache-2.0
import re
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent.parent / "public-beta"
SRC = (UI / "own.js").read_text(encoding="utf-8")
REG = (UI / "own_reg.js").read_text(encoding="utf-8")


class Owners(unittest.TestCase):
    def test_every_source_is_https_and_dated_and_every_fact_cites_one(self):
        block = SRC[SRC.index("const SRC = {"):SRC.index("const H = [")]
        rows = re.findall(r"(\w+): \['([^']+)', '([^']+)', '([^']+)'\]", block)
        self.assertEqual(len(rows), 17)
        for _, name, url, date in rows:
            self.assertTrue(url.startswith("https://"), name)
            self.assertRegex(date, r"20\d\d", name)
        facts = SRC[SRC.index("const H = ["):SRC.index("const by = ")]
        cited = set(re.findall(r"', '(\w+)'\]", facts))
        self.assertTrue(cited)
        self.assertLessEqual(cited - {"ca"}, {r[0] for r in rows})

    def test_shares_add_up(self):
        block = SRC[SRC.index("const H = ["):SRC.index("const PAY = ")]
        shares = [float(x) for x in re.findall(r"^    \['\w+', '[^']+', '[^']+', ([\d.]+),", block, re.M)]
        self.assertEqual(len(shares), 6)
        self.assertAlmostEqual(sum(shares), 100, places=6)

    def test_our_own_figures_are_marked(self):
        self.assertIn("worked out by us", SRC)
        for i in ("'e:0024', 'I'", "'e:0001', 'I'"):
            self.assertIn(i, REG)

    def test_an_address_is_not_an_owner(self):
        for i in ("own:jcm", "own:mm", "own:silver"):
            self.assertRegex(REG, r"add\('" + i + r"', '[^']+', undefined,")


if __name__ == "__main__":
    unittest.main()
