# Handling: Unclassified — public
"""The share register: every row and every note carries a dated https source, and shares add up."""
import json
import pathlib
import subprocess
import unittest

BETA = pathlib.Path(__file__).resolve().parent.parent / "public-beta"
RUN = """
global.window = global; global.esc = s => String(s); global.OWN = { of: () => null };
require('vm').runInThisContext(require('fs').readFileSync(process.argv[1], 'utf8'));
const html = {}; Object.keys(OWN.L).forEach(k => { const h = OWN.of(k); html[k] = h.body() + h.side(); });
console.log(JSON.stringify({ L: OWN.L, S: OWN.SRC, html }));
"""


class Holders(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        out = subprocess.run(["node", "-e", RUN, str(BETA / "holders.js")], capture_output=True, text=True, check=True)
        cls.d = json.loads(out.stdout)

    def test_every_source_is_https_and_dated(self):
        for name, url, date in self.d["S"].values():
            self.assertTrue(name and url.startswith("https://"), url)
            self.assertRegex(date, r"20\d\d$")

    def test_every_row_and_note_names_a_source(self):
        for k, x in self.d["L"].items():
            for r in x["rows"]:
                self.assertTrue(r[5] in self.d["S"] or r[0].startswith("Everyone else"), (k, r[0]))
            for note in x.get("side", []):
                self.assertIn(note[1], self.d["S"], k)

    def test_shares_add_up_to_the_whole(self):
        for k, x in self.d["L"].items():
            p = [r[2] for r in x["rows"] if r[2] is not None]
            if p:
                self.assertAlmostEqual(sum(p), 100, delta=0.2, msg=k)

    def test_gaps_are_left_out_not_announced(self):
        for k, h in self.d["html"].items():
            self.assertNotRegex(h, r"[Nn]o public source|undefined|NaN", k)

    def test_page_loads_the_register_after_the_owner_page(self):
        page = (BETA / "index.html").read_text(encoding="utf-8")
        self.assertLess(page.index('src="own.js"'), page.index('src="holders.js"'))


if __name__ == "__main__":
    unittest.main()
