# Handling: Unclassified — public
# SPDX-License-Identifier: Apache-2.0
"""Every Index entry must open its screen: the list sits outside the screen's click handler."""
import pathlib
import unittest

UI = pathlib.Path(__file__).resolve().parents[1] / "public-beta"


class IndexLinks(unittest.TestCase):
    def test_index_list_has_its_own_listener(self):
        src = (UI / "index2.js").read_text(encoding="utf-8")
        self.assertIn("getElementById('nav-l').addEventListener('click'", src)


if __name__ == "__main__":
    unittest.main()
