# Handling: Unclassified — public
"""The public beta's registry: links point at records by position, so removing a record must renumber them."""
import hashlib
import json
import re
import unittest
from pathlib import Path

BETA = Path(__file__).resolve().parent.parent / "public-beta"

REPO = BETA.parent
# internal codes that must never appear, held as hashes so this file does not print them
HELD = {"1290a827f49b6c4e", "12d7154ee8d1cdb1", "20119430a80925ff", "b26804e07a71b4e6", "d2bd8efa50524b7e"}
# a source label names a public source or says "Element Ventures model"; it never names an internal file or folder
INTERNAL_FILE = re.compile(r"^claude/|[A-Z]{3,}_[A-Z]{3,}|\bworkbook\b.*\bsheet\b|\barchive\b")


def held_codes(text):
    return {t for t in set(re.findall(r"\b[A-Z]{2}\d\b", text)) if hashlib.sha256(t.encode()).hexdigest()[:16] in HELD}


class BetaRegistry(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        text = (BETA / "reg.js").read_text(encoding="utf-8")
        cls.reg, _ = json.JSONDecoder().raw_decode(text, text.index("window.REG=") + len("window.REG="))

    def test_every_link_points_at_a_record(self):
        n = len(self.reg["o"])
        self.assertTrue(all(0 <= a < n and 0 <= b < n for a, b, *_ in self.reg["l"]))

    def test_no_made_up_data(self):
        """Actual data only. Estimates and forecasts may stay, shown as modelled; nothing invented may stand in for data."""
        made_up = re.compile(r"made.up|fictional|example (holding|trading|services)|synthetic (dataset|tier|assumption|model|work)|competency model", re.I)
        self.assertEqual([o["id"] for o in self.reg["o"] if made_up.search(json.dumps(o, ensure_ascii=False))], [])
        for f in BETA.glob("*.js"):
            if f.name != "trade_data.js":  # trade data names real goods, such as "Made-up textile articles"
                self.assertNotRegex(f.read_text(encoding="utf-8"), made_up, f.name)
        reg = (REPO / "data" / "control-tower" / "registry.yaml").read_text(encoding="utf-8")
        ids = {o["id"] for o in json.loads(reg[reg.index("\n{") + 1:])["objects"]}
        self.assertEqual([i for i in ids if re.match(r"rp-[abc]$|wf-(lc|na)\d\d$", i)], [])

    def test_turbopump_view_stays(self):
        """The full 3D turbopump, its flows in and out and the Merlin comparison are on the site, and three screens lead to it."""
        read = lambda f: (BETA / f).read_text(encoding="utf-8")
        self.assertIn('src="pump.js', read("index.html"))
        pump = read("pump.js")
        for need in ("data-tp-big", "flows in", "flows out", "How it compares with Merlin"):
            self.assertIn(need, pump)
        self.assertIn("'pump'", read("index2.js"))
        for f in ("prodpath.js", "ops.js"):
            self.assertRegex(read(f), r'data-go=\\?"pump')

    def test_ids_are_unique(self):
        ids = [o["id"] for o in self.reg["o"]]
        self.assertEqual(len(ids), len(set(ids)))

    def test_shown_counts_match(self):
        n, uncited = len(self.reg["o"]), sum(not o.get("s") for o in self.reg["o"])
        watch = (BETA / "watch.js").read_text(encoding="utf-8")
        self.assertIn(f"{uncited} of {n:,} records cite no source", watch)
        self.assertIn(f"{n:,} entities", watch)
        self.assertEqual(int(re.search(r'"objects":(\d+)', (BETA / "data.js").read_text(encoding="utf-8")).group(1)), n)

    def test_no_internal_codes_in_registry_files(self):
        for path in (BETA / "reg.js", BETA / "r2r.js", REPO / "data/control-tower/registry.yaml", REPO / "ui/control-tower/data.js"):
            self.assertEqual(len(held_codes(path.read_text(encoding="utf-8"))), 0, f"{path.name} carries an internal code")

    def test_source_labels_name_no_internal_file(self):
        labels = [s for o in self.reg["o"] for s in o.get("s") or [] if not s.startswith("http")]
        self.assertEqual([s for s in labels if INTERNAL_FILE.search(s)], [])


if __name__ == "__main__":
    unittest.main()
