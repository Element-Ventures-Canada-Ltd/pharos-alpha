# Handling: Unclassified — public
# SPDX-License-Identifier: Apache-2.0
import re
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent.parent / "public-beta"


class FirstDraw(unittest.TestCase):
    def test_the_page_is_drawn_once_after_every_file_has_loaded(self):
        page = (UI / "index.html").read_text(encoding="utf-8")
        files = re.findall(r'<script src="([^"]+)"', page)
        self.assertEqual(files[-1], "post.js")
        draws = [f for f in files for line in (UI / f).read_text(encoding="utf-8").splitlines()
                 if re.search(r"^(fit\(\); )?render\(\);", line)]
        self.assertEqual(draws, ["post.js"])


if __name__ == "__main__":
    unittest.main()
