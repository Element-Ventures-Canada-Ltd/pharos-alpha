# Handling: Unclassified — public
"""The look of the public build: one typeface for labels and figures, one palette, straight links."""
import pathlib
import re
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1] / "public-beta"
FILES = [p for p in sorted(ROOT.glob("*.js")) if p.name != "tp_model.js"] + [ROOT / "index.html"]
OFF_PALETTE = ("00A9F4", "17604A", "7A5516", "222222", "5B646A", "B3B3B3", "CFCABD", "C4BFB2", "C9C4B7", "D39AA0", "D9B8BD")


class VisualStandard(unittest.TestCase):
    def test_one_typeface_for_labels_and_figures(self):
        for path in FILES:
            text = path.read_text(encoding="utf-8")
            self.assertNotIn("IBM Plex Mono", text, path.name)
            self.assertNotIn("Sofia Sans", text, path.name)
            self.assertNotIn("text-transform:uppercase", text, path.name)

    def test_colours_stay_on_the_palette(self):
        for path in FILES:
            text = path.read_text(encoding="utf-8").upper()
            for colour in OFF_PALETTE:
                self.assertNotIn("#" + colour, text, f"{path.name}: #{colour}")

    def test_links_are_straight(self):
        # a link between two boxes turns at right angles or runs straight; it never bends
        for name in ("chains.js", "casedash.js", "craft3d.js", "dep.js", "entity.js", "influence2.js", "bring.js", "score.js"):
            text = (ROOT / name).read_text(encoding="utf-8")
            self.assertIsNone(re.search(r'd="M\$\{[^"]*?\}[CQS]\$\{', text), name)


if __name__ == "__main__":
    unittest.main()
