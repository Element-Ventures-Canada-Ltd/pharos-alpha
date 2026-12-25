# Handling: Unclassified — public
# SPDX-License-Identifier: Apache-2.0
import re
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent.parent / "public-beta"
SRC = (UI / "site.js").read_text(encoding="utf-8")


class LaunchSite(unittest.TestCase):
    def test_every_source_is_https_and_dated(self):
        block = SRC[SRC.index("const SRC = {"):SRC.index("const ST = ")]
        rows = re.findall(r"(\w+): \['([^']+)', '([^']+)', '([^']+)'\]", block)
        self.assertEqual(len(rows), 13)
        for _, name, url, date in rows:
            self.assertTrue(url.startswith("https://"), name)
            self.assertRegex(date, r"20\d\d", name)
        self.keys = {r[0] for r in rows}

    def test_every_piece_has_a_known_state_and_source(self):
        self.test_every_source_is_https_and_dated()
        block = SRC[SRC.index("const G = ["):SRC.index("const P = ")]
        pieces = re.findall(r"^\s+(?:\['[^']+', \[\n)?\s*\['(\w+)', '[^']+', '(built|now|plan|none)',.*?\[(\[.*\])\], '", block, re.M)
        self.assertEqual(len(pieces), 25)
        for pid, _, has in pieces:
            cited = re.findall(r"', '(\w+)'\]", has)
            self.assertTrue(cited, pid)
            self.assertLessEqual(set(cited), self.keys, pid)

    def test_costs_start_blank_and_stay_in_the_browser(self):
        self.assertIn("v: {}, bad: {}", SRC)
        for call in ("fetch(", "XMLHttpRequest", "sendBeacon", "WebSocket", "DUM"):
            self.assertNotIn(call, SRC)

    def test_newfoundland_site_is_linked_to_its_owner(self):
        reg = (UI / "sites_reg.js").read_text(encoding="utf-8")
        self.assertIn("at('site:005'), co = at('e:0098')", reg)
        self.assertIn("RELN.add([co, site, 'owns', 'R', 'owns and operates'])", reg)
        self.assertIn('src="sites_reg.js"', (UI / "index.html").read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
