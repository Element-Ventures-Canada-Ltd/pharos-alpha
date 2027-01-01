# Handling: Unclassified — public
# SPDX-License-Identifier: Apache-2.0
"""Fold a dated public-tier Backbone export into public-beta/reg.js.

  python3 tools/refresh_beta_registry.py --export backbone_public_entities_20261223.json [--check]

What it does, and only this:
  * a record already in reg.js (same normalised name) gets the export's as-at date if newer, and the export's
    public source added to its source list if missing;
  * a record not in reg.js is appended at the END of the object list, so every existing link index stays valid;
  * records from the Singapore ACRA register are skipped: sg.js already carries them;
  * reg.js "as_of" moves to the export date.
No links, scores or ratings are written. Appended records say only what the export says: a name, a public source
and a date. Presence says nothing about any supply relationship, ownership or control.
"""
import argparse
import json
import re
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
REG = ROOT / "public-beta" / "reg.js"
HEAD = "/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */\nwindow.REG="

# source host -> (country, control class used by the page: ca, al, us, un), reading only the registry's own country
HOST = {
    "open.canada.ca": ("CA", "ca", "Government of Canada proactive disclosure of contracts"),
    "search.open.canada.ca": ("CA", "ca", "Government of Canada open data"),
    "www.usaspending.gov": ("US", "us", "US federal contracting records (USAspending)"),
    "www.sec.gov": ("US", "us", "US Securities and Exchange Commission filings"),
    "annuaire-entreprises.data.gouv.fr": ("FR", "al", "French company register (Annuaire des entreprises)"),
    "tietopalvelu.ytj.fi": ("FI", "al", "Finnish business information system (YTJ)"),
    "virksomhet.brreg.no": ("NO", "al", "Norwegian Business Register (Brønnøysund)"),
    "find-and-update.company-information.service.gov.uk": ("GB", "al", "UK Companies House"),
}
SKIP_HOSTS = {"www.acra.gov.sg"}  # carried by sg.js
SUFFIX = re.compile(r"\b(incorporated|inc|ltd|limited|llc|l l c|corp|corporation|co|company|plc|sa|sas|as|oy|gmbh|ulc|lp|llp)\b")


def norm(n: str) -> str:
    n = re.sub(r"\(.*?\)", " ", n.lower())
    n = re.sub(r"[^a-z0-9 ]+", " ", n)
    n = SUFFIX.sub(" ", n)
    return re.sub(r"\s+", " ", n).strip()


def load():
    s = REG.read_text(encoding="utf-8")
    return json.loads(s[s.index("{"):s.rindex("}") + 1])


def merge(reg, exp):
    ch = exp["meta"]["backbone_change"]
    by = {}
    for i, o in enumerate(reg["o"]):
        if o.get("t") == "company":
            by.setdefault(norm(o["n"]), i)
    nid = max(int(m.group(1)) for o in reg["o"] for m in [re.fullmatch(r"e:(\d+)", o["id"])] if m) + 1
    upd = add = skip = 0
    for e in exp["entities"]:
        host = urlparse(e["source"]).netloc
        if host in SKIP_HOSTS:
            skip += 1
            continue
        key = norm(e["name"])
        if len(key) <= 2:  # a one or two letter name is a truncated record, not a company
            skip += 1
            continue
        i = by.get(key)
        if i is not None:
            o = reg["o"][i]
            if e["as_of"] > o.get("a", ""):
                o["a"] = e["as_of"]
            if e["source"] not in o.get("s", []):
                o.setdefault("s", []).append(e["source"])
                o["ns"] = len(o["s"])
            upd += 1
            continue
        c, k, what = HOST.get(host, (e.get("jurisdiction"), "un", "public record"))
        c = e.get("jurisdiction") or c
        o = {"id": f"e:{nid:04d}", "t": "company", "n": e["name"], "k": k,
             "d": f"Public-record entry in the Element Ventures (Canada) Ltd. registry. Source type: {what}. It says nothing about any supply relationship, ownership or control.",
             "cb": f"Recorded in the Element Ventures (Canada) Ltd. registry, change {ch}", "a": e["as_of"], "s": [e["source"]], "ns": 1}
        if c:
            o["c"] = c
        if e.get("grade") == "confirmed":
            o["g"] = "C"
        reg["o"].append(o)
        by[key] = len(reg["o"]) - 1
        nid += 1
        add += 1
    reg["as_of"] = exp["meta"]["exported"]
    return upd, add, skip


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--export", required=True, type=Path)
    ap.add_argument("--check", action="store_true", help="report only; write nothing")
    a = ap.parse_args()
    exp = json.loads(a.export.read_text(encoding="utf-8"))
    reg = load()
    n0 = len(reg["o"])
    upd, add, skip = merge(reg, exp)
    print(f"objects {n0} -> {len(reg['o'])}; updated {upd}, added {add}, skipped (ACRA, in sg.js, or name too short) {skip}; as_of {reg['as_of']}")
    if not a.check:
        REG.write_text(HEAD + json.dumps(reg, ensure_ascii=False, separators=(",", ":")) + ";", encoding="utf-8")


if __name__ == "__main__":
    main()
