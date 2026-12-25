# Handling: Unclassified — public
# SPDX-License-Identifier: Apache-2.0
import re
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent.parent / "public-beta"
SRC = (UI / "market.js").read_text(encoding="utf-8")


class MarketView(unittest.TestCase):
    def test_build_costs_start_blank(self):
        self.assertIn("sel: null, b: {}, bad: {}", SRC)
        parts = re.search(r"const PART = (\[\[.*?\]\]), MAXB", SRC).group(1)
        self.assertEqual(parts.count("['"), 5)
        self.assertNotRegex(parts, r"\d", "a build part must not carry a cost")

    def test_every_source_is_https_and_dated(self):
        block = SRC[SRC.index("const SRC = {"):SRC.index("const PART = ")]
        rows = re.findall(r"\['([^']+)', '([^']+)', '([^']+)'\]", block)
        self.assertEqual(len(rows), 6)
        for name, url, date in rows:
            self.assertTrue(url.startswith("https://"), name)
            self.assertRegex(date, r"20\d\d", name)

    def test_typed_costs_never_leave_the_browser(self):
        for call in ("fetch(", "XMLHttpRequest", "sendBeacon", "WebSocket"):
            self.assertNotIn(call, SRC)

    def test_page_loads_it_after_finance(self):
        page = (UI / "index.html").read_text(encoding="utf-8")
        self.assertLess(page.index('src="finance.js"'), page.index('src="market.js"'))


if __name__ == "__main__":
    unittest.main()
