# Handling: Unclassified — public
"""The host sends style-src 'unsafe-inline' and img-src data: only, so public-beta must hold its styles and images itself."""
import re
import unittest
from pathlib import Path

BETA = Path(__file__).resolve().parent.parent / "public-beta"
BLOCKED = {
    "stylesheet file": re.compile(r"<link[^>]+rel=[\"']?stylesheet", re.I),
    "image file": re.compile(r"<(?:img|image)\b[^>]*\b(?:src|href)=[\"'](?!data:|\$\{|' \+)[^\"']", re.I),
    "inline script": re.compile(r"<script(?![^>]*\bsrc=)[^>]*>", re.I),
    "inline handler": re.compile(r"<[a-z][^<>]*\son(?:click|input|change|load|error|keydown)=", re.I),
}


class HostPageRules(unittest.TestCase):
    def test_nothing_the_host_would_block(self):
        for f in [BETA / "index.html", *sorted(BETA.glob("*.js"))]:
            text = f.read_text(encoding="utf-8")
            for name, pat in BLOCKED.items():
                with self.subTest(file=f.name, rule=name):
                    self.assertIsNone(pat.search(text))

    def test_the_public_name_carries_no_internal_build_number(self):
        for f in [BETA / "index.html", *sorted(BETA.glob("*.js"))]:
            with self.subTest(file=f.name):
                self.assertIsNone(re.search(r"alpha\.\d", f.read_text(encoding="utf-8")))

    def test_patterns_catch_the_old_page(self):
        self.assertTrue(BLOCKED["stylesheet file"].search('<link rel="stylesheet" href="mock.css">'))
        self.assertTrue(BLOCKED["image file"].search('<img src="ev-mark.svg">'))
        self.assertTrue(BLOCKED["inline script"].search("<script>go()</script>"))
        self.assertTrue(BLOCKED["inline handler"].search('<b onclick="go()">'))


if __name__ == "__main__":
    unittest.main()
