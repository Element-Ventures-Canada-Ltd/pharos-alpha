# Handling: Unclassified — public
# SPDX-License-Identifier: Apache-2.0
import re
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent.parent / "public-beta"
SRC = (UI / "phone.js").read_text(encoding="utf-8")


class PhoneLayout(unittest.TestCase):
    def test_page_loads_it_after_the_shared_library(self):
        page = (UI / "index.html").read_text(encoding="utf-8")
        self.assertLess(page.index('src="lib.js"'), page.index('src="phone.js"'))
        self.assertIn('name="viewport"', page)

    def test_it_makes_no_network_calls_and_stores_nothing(self):
        for call in ("fetch(", "XMLHttpRequest", "sendBeacon", "WebSocket", "localStorage", "eval("):
            self.assertNotIn(call, SRC)

    def test_no_picture_loses_its_words_on_a_phone(self):
        self.assertNotRegex(SRC, r"querySelectorAll\('text'\)\.forEach\(t => \{ t\.style\.display = 'none'")

    def test_there_is_no_dots_view(self):
        page = (UI / "index.html").read_text(encoding="utf-8")
        self.assertIn('src="bars.js"', page)
        self.assertNotIn("world.js", page)
        self.assertFalse((UI / "world.js").exists())
        for f in ("gx.js", "regv.js", "const.js", "tier.js"):
            self.assertIn("BAR.", (UI / f).read_text(encoding="utf-8"), f)
        for f in ("gx.js", "regv.js", "const.js", "tier.js", "powers.js", "land.js"):
            self.assertNotIn("data-mp-map", (UI / f).read_text(encoding="utf-8"), f)

    def test_shortened_names_can_be_read_in_full(self):
        cut = re.compile(r"\.slice\(0, n - 1\)\.trim\(\) \+ '…'")
        for f in UI.glob("*.js"):
            if f.name != "lib.js":
                self.assertIsNone(cut.search(f.read_text(encoding="utf-8")), f.name)


if __name__ == "__main__":
    unittest.main()
