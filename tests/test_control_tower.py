# Handling: Unclassified — public
# SPDX-License-Identifier: Apache-2.0
"""Checks on the PHAROS Open control tower data and bundle (data/control-tower, ui/control-tower)."""
import re
import subprocess
import sys
import unittest
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "control-tower"
APP = (ROOT / "ui" / "control-tower" / "app.js").read_text(encoding="utf-8")
REG = yaml.safe_load((DATA / "registry.yaml").read_text(encoding="utf-8"))
IDS = {o["id"] for o in REG["objects"]}
# Field names that carry design, process or performance data; never allowed in this release (EXPORT-CONTROL.md).
TECHNICAL_KEYS = {"material", "process", "lead_time_weeks", "lt_basis", "own_weeks", "qualification", "automation",
                  "trl", "dimensions", "tolerance", "thrust", "rpm", "pressure", "isp", "performance"}


def keys(node):
    if isinstance(node, dict):
        for k, v in node.items():
            yield k
            yield from keys(v)
    elif isinstance(node, list):
        for v in node:
            yield from keys(v)


class Bundle(unittest.TestCase):
    def test_bundle_is_up_to_date(self):
        r = subprocess.run([sys.executable, str(ROOT / "tools/control_tower/build_bundle.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_every_data_file_is_marked_public(self):
        for f in DATA.glob("*.yaml"):
            self.assertIn("Handling: Unclassified — public", f.read_text(encoding="utf-8").splitlines()[0], f.name)


class Registry(unittest.TestCase):
    def test_records_carry_layer_evidence_and_date(self):
        layers = set(REG["layers"])
        for o in REG["objects"]:
            self.assertIn(o["layer"], layers, o["id"])
            self.assertTrue(o.get("evidence"), o["id"])
            self.assertIn("as_of", o, o["id"])

    def test_ids_are_unique_and_links_resolve(self):
        self.assertEqual(len(IDS), len(REG["objects"]))
        for l in REG["links"]:
            self.assertIn(l["from"], IDS)
            self.assertIn(l["to"], IDS)

    def test_every_source_link_is_https(self):
        for o in REG["objects"]:
            for s in o.get("sources", []):
                self.assertTrue(s["url"].startswith("https://"), (o["id"], s["url"]))

    def test_no_technical_data_fields(self):
        for f in DATA.glob("*.yaml"):
            found = TECHNICAL_KEYS & set(keys(yaml.safe_load(f.read_text(encoding="utf-8"))))
            self.assertFalse(found, (f.name, found))

    def test_no_held_material_or_contact_details(self):
        text = "\n".join(f.read_text(encoding="utf-8") for f in DATA.glob("*.yaml"))
        self.assertIsNone(re.search(r"\bRAID\b|claim chart|counsel question", text))
        self.assertIsNone(re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", text))
        self.assertNotIn("linkedin.com/in/", text)

    def test_named_stakeholders_are_present(self):
        names = " | ".join(o["name"] for o in REG["objects"])
        for n in ["Canadian Armed Forces", "3 Canadian Space Division", "Defence Research and Development Canada",
                  "Innovation, Science and Economic Development", "Defence Investment Agency", "Singapore", "ESCP-P"]:
            self.assertIn(n, names)
        self.assertEqual(sum("R2R50" in o.get("tags", []) for o in REG["objects"]), 50)


class Playbooks(unittest.TestCase):
    VIEWS = set(re.findall(r"\['([a-z]+)', '[^']+'\]", APP.split("const VIEWS = ")[1].split(";")[0]))

    def test_every_question_opens_a_real_view(self):
        pb = yaml.safe_load((DATA / "playbooks.yaml").read_text(encoding="utf-8"))["playbooks"]
        self.assertGreaterEqual(len(pb), 4)
        for p in pb:
            for q in p["questions"]:
                self.assertIn(q["view"], self.VIEWS, (p["id"], q["q"]))

    def test_modules_point_at_real_views(self):
        for m in yaml.safe_load((DATA / "modules.yaml").read_text(encoding="utf-8"))["modules"]:
            for v in m["views"]:
                self.assertIn(v, self.VIEWS, m["id"])


class StressTest(unittest.TestCase):
    def test_shares_add_to_100_and_refs_resolve(self):
        st = yaml.safe_load((DATA / "stress_mlv2030.yaml").read_text(encoding="utf-8"))
        self.assertEqual(sum(s["value_share_pct"] for s in st["steps"]), 100)
        for s in st["steps"]:
            self.assertIn(s["default"], {"canada", "middle_power", "us", "gap"})
            for r in s["refs"]:
                self.assertIn(r, IDS, s["id"])
        self.assertIn("Not a determination", st["limit"])


class AppSafety(unittest.TestCase):
    def test_no_html_injection_sinks(self):
        self.assertNotIn("innerHTML", APP)
        self.assertNotIn("insertAdjacentHTML", APP)
        self.assertNotIn("eval(", APP)

    def test_links_and_csv_are_guarded(self):
        self.assertIn("/^https:\\/\\/[^\\s<>\"]+$/", APP)
        self.assertIn("/^[=+\\-@\\t\\r]/", APP)

    def test_page_makes_no_network_calls(self):
        html = (ROOT / "ui" / "control-tower" / "index.html").read_text(encoding="utf-8")
        self.assertIn("connect-src 'none'", html)
        self.assertNotRegex(APP, r"fetch\(|XMLHttpRequest|WebSocket")


class BillOfMaterials(unittest.TestCase):
    BOM = json_bom = None

    @classmethod
    def setUpClass(cls):
        cls.BOM = yaml.safe_load((DATA / "bom_systems.yaml").read_text(encoding="utf-8"))

    def test_generated_file_is_up_to_date(self):
        r = subprocess.run([sys.executable, str(ROOT / "tools" / "control_tower" / "bom_build.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout)

    def test_every_system_holds_a_recommendation_that_applies(self):
        levers = {lv["id"] for lv in self.BOM["levers"]}
        for s in self.BOM["systems"]:
            r = s.get("recommendation")
            self.assertTrue(r and r["title"] and r["why"], s["id"])
            ids = {ln["id"] for ln in s["lines"]}
            for lid, ks in r["levers"].items():
                self.assertIn(lid, ids, (s["id"], lid))
                self.assertTrue(set(ks) <= levers, (s["id"], lid, ks))
        for b in self.BOM["benchmarks_global"]:
            self.assertTrue(b["per_kg"] > 0 and b["sources"] and all(u.startswith("https://") for u in b["sources"]), b["name"])

    def test_tree_ranges_sources_and_candidates(self):
        levers = {lv["id"] for lv in self.BOM["levers"]}
        for s in self.BOM["systems"]:
            ids = {ln["id"] for ln in s["lines"]}
            self.assertIsNone(s["lines"][0]["parent"])
            parents = {ln["parent"] for ln in s["lines"]}
            for ln in s["lines"]:
                self.assertTrue(ln["parent"] is None or ln["parent"] in ids, ln["id"])
                lo, hi = ln["cost"]
                self.assertLessEqual(lo, hi, ln["id"])
                if ln["id"] not in parents:
                    self.assertGreater(hi, 0, ln["id"])
                self.assertIn(ln["kind"], {"good", "service"})
                self.assertIn(ln["source_today"], {"canada", "middle_power", "us", "other", "gap"})
                self.assertIn(ln["layer"], {"public-record", "ev-analysis", "modelled"})
                self.assertTrue(set(ln["levers"]) <= levers, ln["id"])
                for u in ln["sources"]:
                    self.assertTrue(u.startswith("https://"), ln["id"])
                for c in ln["candidates"]:
                    self.assertTrue(c in IDS or c in {x["id"] for x in self.BOM["systems"]}, (ln["id"], c))
            for b in s["benchmarks"]:
                self.assertTrue(all(u.startswith("https://") for u in b["sources"]))

    def test_no_technical_data_fields(self):
        self.assertFalse(set(keys(self.BOM)) & TECHNICAL_KEYS)
        self.assertIn("not a determination", self.BOM["limit"])

    def test_every_lens_has_a_renderer(self):
        bom = (ROOT / "ui" / "control-tower" / "bom.js").read_text(encoding="utf-8")
        lenses = re.findall(r"\['([a-z]+)', '[^']+'\]", APP.split("const LENSES = ")[1].split("};")[0])
        for k in lenses:
            self.assertTrue(f"RENDER.{k} =" in APP or f"RENDER.{k} =" in bom, k)
        self.assertNotIn("innerHTML", bom)
        self.assertNotRegex(bom, r"fetch\(|XMLHttpRequest|WebSocket")


class RfiCoverage(unittest.TestCase):
    def test_items_have_status_basis_and_gap(self):
        rfi = yaml.safe_load((DATA / "rfi_coverage.yaml").read_text(encoding="utf-8"))
        self.assertEqual(rfi["rfi"], "W6381-26-0024")
        for it in rfi["items"]:
            self.assertIn(it["status"], rfi["status_words"], it["key"])
            self.assertTrue(it["basis"], it["key"])
            if it["status"] != "Built" and it["key"].startswith("RFI-QA"):
                self.assertTrue(it.get("gap"), it["key"])


if __name__ == "__main__":
    unittest.main()
