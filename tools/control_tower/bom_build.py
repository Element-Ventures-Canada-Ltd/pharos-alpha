# Handling: Unclassified — public
# SPDX-License-Identifier: Apache-2.0
"""Write data/control-tower/bom_systems.yaml: the costed bills of materials that PHAROS Open is built on.

  python3 tools/control_tower/bom_build.py          # write
  python3 tools/control_tower/bom_build.py --check  # exit 1 if the file is out of date (CI)

Each line is a good or a service, with a parent, a should-cost range (low and high, C$ millions, 2026 dollars),
where it can be sourced today (canada / middle_power / us / other / gap), public-capability candidates from the
registry, the cost-down levers that apply, and its basis and sources. Ranges anchored on a public figure are
layer public-record or ev-analysis with that figure cited; allocations below an anchor are ev-analysis.
Mapping and economics only: no dimensions, performance, test data or design detail (EXPORT-CONTROL.md)."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
OUT = ROOT / "data" / "control-tower" / "bom_systems.yaml"
AS_OF = "2026-12-19"

# Public anchors (sources cited on the lines that use them).
NAFCOM = "https://www.nasa.gov/wp-content/uploads/2015/01/586023main_8-3-11_NAFCOM.pdf"
FAIRING = "https://fortune.com/2017/04/01/spacex-nose-cone-falcon9/"
F9PRICE = "https://aiaa.org/vehicle-guide/vehicles/falcon/nomenclature-cost-availability"
USERS_GUIDE = "https://www.spacex.com/media/falcon-users-guide-2025-05-09.pdf"
DIA_ESCPP = ("https://www.canada.ca/en/defence-investment-agency/news/2026/08/the-government-of-canada-awards-a-military-"
             "communications-contract-to-support-arctic-sovereignty-and-national-security.html")
BLUEPRINT = "https://apps.forces.gc.ca/en/defence-capabilities-blueprint/project-details.asp?id=2501"
MDA474 = "https://mda.space/article/mda-space-awarded-474-million-to-expand-the-telesat-lightspeed-leo-constellation"
SPX14 = "https://www.space.com/spacex-telesat-lightspeed-constellation-launch-deal"
BD = "https://breakingdefense.com/2026/08/telesat-wins-1-6b-for-canadian-arctic-milsatcom"
PSPC_2025 = ("https://www.canada.ca/en/public-services-procurement/news/2025/12/government-of-canada-announces-strategic-"
             "partnership-to-strengthen-military-communications-in-the-arctic.html")

# Cost-down levers. Effect = fraction of the line's cost removed, as a range; the workspace uses the midpoint and
# shows the range. These are EV analysis rules of thumb, editable in the workspace, not determinations.
LEVERS = [
    {"id": "eliminate", "name": "Remove the line", "effect": [1.0, 1.0],
     "basis": "Question the requirement: if the line is not needed for the mission, its cost goes to zero."},
    {"id": "relax", "name": "Relax the requirement", "effect": [0.05, 0.25],
     "basis": "Challenge inherited specifications line by line (margin stacks, documentation, certification class)."},
    {"id": "redesign", "name": "Design for cost", "effect": [0.15, 0.40],
     "basis": "Fewer parts, common parts across stages, commercial-grade where the mission allows."},
    {"id": "make_ca", "name": "Make in Canada", "effect": [0.0, 0.40],
     "basis": "Vertical integration removes supplier margin and import cost; moves the line to Canadian control."},
    {"id": "second", "name": "Add a second source", "effect": [0.03, 0.15],
     "basis": "Competition on price and lead time; lowers single-source risk."},
    {"id": "reuse", "name": "Reuse", "effect": [0.40, 0.80],
     "basis": "Recover and refly; cost spread over flights less refurbishment (the Falcon 9 and Starlink lesson)."},
    {"id": "automate", "name": "Automate the service", "effect": [0.20, 0.50],
     "basis": "Software and autonomy in place of labour-heavy steps (autonomous flight safety, automated checkout)."},
]
HW = ["relax", "redesign", "make_ca", "second"]
SVC = ["relax", "automate", "make_ca", "second"]


def L(i, parent, name, kind, lo, hi, src, cands=(), levers=None, basis="", sources=(), layer="ev-analysis",
      evidence="speculative", qty=None, note=None):
    d = {"id": i, "parent": parent, "name": name, "kind": kind, "cost": [lo, hi], "source_today": src,
         "candidates": list(cands), "levers": levers if levers is not None else (HW if kind == "good" else SVC),
         "basis": basis, "sources": list(sources), "layer": layer, "evidence": evidence, "as_of": AS_OF}
    if qty:
        d["qty"] = qty
    if note:
        d["note"] = note
    return d


ALLOC = "EV allocation of the stage anchor by typical share of stage cost; a planning range, not a quote."
ENG = "EV allocation of the per-engine range by typical share of engine cost."

MLV = {
    "id": "mlv", "name": "MLV 2030", "unit": "C$ millions per flight, expendable, about 4 flights a year",
    "description": ("A reference two-stage kerosene and liquid-oxygen medium-lift vehicle: nine engines on the first "
                    "stage and one on the second, Merlin class. A planning reference for cost-down, not a design."),
    "default_target": 60, "default_rate": 4,
    "benchmarks": [
        {"name": "Falcon 9 standard price", "value": 85, "basis": "US$62M list price (AIAA vehicle guide, 2021) at C$1.37",
         "sources": [F9PRICE]},
        {"name": "NASA estimate, one flight unit, commercial approach", "value": 196,
         "basis": "US$99M in FY2010 dollars (stage one US$87M, stage two US$12M), at 1.45 inflation and C$1.37",
         "sources": [NAFCOM]},
    ],
    "lines": [
        L("mlv", None, "MLV 2030, one flight", "good", 0, 0, "gap", levers=[]),
        L("mlv-1", "mlv", "Launch vehicle hardware", "good", 0, 0, "gap", levers=[]),
        L("mlv-1.1", "mlv-1", "First stage", "good", 0, 0, "gap", levers=["reuse"],
          basis="NASA's commercial-approach flight unit for stage one was US$87M (FY2010); the lines below are the "
                "EV planning range for a new entrant at four flights a year.", sources=[NAFCOM], evidence="reported"),
        L("mlv-1.1.1", "mlv-1.1", "Main engines (nine)", "good", 0, 0, "gap", levers=["reuse", "make_ca"], qty=9,
          basis="Nine engines at C$1.5M to C$3.5M each, EV planning range."),
        L("mlv-1.1.1.1", "mlv-1.1.1", "Turbopump assemblies", "good", 4.0, 9.5, "gap",
          ["burloak", "r-r-001", "r-r-002", "crc"], basis=ENG,
          note="Canadian candidates are developing; Burloak is US-controlled. Reference views: TP-MLV-REF."),
        L("mlv-1.1.1.2", "mlv-1.1.1", "Thrust chambers and injectors", "good", 4.0, 9.5, "canada",
          ["r-r-001", "r-r-002", "crc", "r-r-005"], basis=ENG),
        L("mlv-1.1.1.3", "mlv-1.1.1", "Engine valves and actuators", "good", 2.0, 4.7, "us", ["heroux", "b-sa-0292"],
          basis=ENG, note="Héroux-Devtek is US-controlled since February 2025."),
        L("mlv-1.1.1.4", "mlv-1.1.1", "Gas generators", "good", 0.7, 1.6, "canada", ["r-r-001", "r-r-002"], basis=ENG),
        L("mlv-1.1.1.5", "mlv-1.1.1", "Engine controllers", "good", 1.1, 2.5, "canada", ["r-r-016", "r-r-007"],
          basis=ENG),
        L("mlv-1.1.1.6", "mlv-1.1.1", "Ignition systems", "good", 0.3, 0.6, "us", [], basis=ENG),
        L("mlv-1.1.1.7", "mlv-1.1.1", "Feedlines, ducts and harness", "good", 1.4, 3.1, "canada", ["r-r-005"],
          basis=ENG),
        L("mlv-1.1.2", "mlv-1.1", "Propellant tanks and intertank", "good", 6.0, 14.0, "canada",
          ["r-r-005", "r-r-006"], basis=ALLOC),
        L("mlv-1.1.3", "mlv-1.1", "Thrust structure", "good", 2.0, 5.0, "canada", ["r-r-005", "r-r-006"], basis=ALLOC),
        L("mlv-1.1.4", "mlv-1.1", "Interstage", "good", 1.0, 2.5, "canada", ["r-r-005"], basis=ALLOC),
        L("mlv-1.1.5", "mlv-1.1", "Pressurisation (tanks, regulators)", "good", 1.5, 4.0, "us", [], basis=ALLOC),
        L("mlv-1.1.6", "mlv-1.1", "Avionics, guidance and telemetry", "good", 2.0, 6.0, "us",
          ["r-r-016", "r-r-011", "r-r-007"], basis=ALLOC,
          note="Radiation-tolerant parts are mostly US-sourced and export-controlled."),
        L("mlv-1.1.7", "mlv-1.1", "Electrical power and harness", "good", 1.0, 2.5, "canada", ["r-r-016"], basis=ALLOC),
        L("mlv-1.1.8", "mlv-1.1", "Thrust vector control actuators", "good", 1.0, 3.0, "us", ["heroux"], basis=ALLOC),
        L("mlv-1.1.9", "mlv-1.1", "Recovery hardware (legs, fins, cold-gas thrusters)", "good", 2.0, 5.0, "gap",
          [], levers=["eliminate", "redesign", "make_ca"], basis=ALLOC,
          note="Only needed if the first stage is reused: remove it for an expendable first vehicle, or keep it and use Reuse."),
        L("mlv-1.1.10", "mlv-1.1", "Flight termination system", "good", 0.5, 1.5, "us", [],
          levers=["automate", "make_ca", "second"], basis=ALLOC),
        L("mlv-1.2", "mlv-1", "Second stage", "good", 0, 0, "gap", levers=[],
          basis="NASA's commercial-approach flight unit for stage two was US$12M (FY2010).", sources=[NAFCOM],
          evidence="reported"),
        L("mlv-1.2.1", "mlv-1.2", "Vacuum engine", "good", 3.0, 7.0, "gap", ["r-r-001", "r-r-002", "crc"], basis=ALLOC),
        L("mlv-1.2.2", "mlv-1.2", "Propellant tanks", "good", 2.0, 5.0, "canada", ["r-r-005", "r-r-006"], basis=ALLOC),
        L("mlv-1.2.3", "mlv-1.2", "Avionics and guidance", "good", 1.5, 4.0, "us", ["r-r-016", "r-r-011"], basis=ALLOC),
        L("mlv-1.2.4", "mlv-1.2", "Pressurisation", "good", 0.8, 2.0, "us", [], basis=ALLOC),
        L("mlv-1.2.5", "mlv-1.2", "Attitude control thrusters", "good", 0.5, 1.5, "us", ["r-r-014"], basis=ALLOC),
        L("mlv-1.2.6", "mlv-1.2", "Power and harness", "good", 0.5, 1.5, "canada", ["r-r-016"], basis=ALLOC),
        L("mlv-1.2.7", "mlv-1.2", "Flight termination system", "good", 0.3, 1.0, "us", [],
          levers=["automate", "make_ca", "second"], basis=ALLOC),
        L("mlv-1.3", "mlv-1", "Payload fairing", "good", 6.0, 11.0, "canada", ["r-r-005"],
          levers=["reuse", "redesign", "make_ca", "second"],
          basis="Falcon 9's fairing was reported at about US$6M (Fortune, 2017); range for a new entrant.",
          sources=[FAIRING], evidence="reported"),
        L("mlv-1.4", "mlv-1", "Payload adapter and separation system", "good", 0.5, 1.5, "middle_power", [],
          basis=ALLOC),
        L("mlv-2", "mlv", "Integration and test", "service", 0, 0, "gap", levers=[]),
        L("mlv-2.1", "mlv-2", "Engine and stage acceptance testing", "service", 3.0, 8.0, "gap",
          ["bn-engine-test", "r-r-001", "r-r-002"], basis="EV planning range.",
          note="No Canadian engine test stand at this class on record: see the Engine test bottleneck."),
        L("mlv-2.2", "mlv-2", "Vehicle integration labour", "service", 3.0, 7.0, "canada", ["mls", "crc"],
          basis="EV planning range."),
        L("mlv-2.3", "mlv-2", "Quality assurance and inspection", "service", 1.0, 3.0, "canada", [],
          basis="EV planning range."),
        L("mlv-3", "mlv", "Launch operations", "service", 0, 0, "gap", levers=[]),
        L("mlv-3.1", "mlv-3", "Propellants and gases", "good", 0.5, 1.5, "middle_power", ["airliq", "linde"],
          levers=["second", "make_ca"], basis="EV planning range.",
          note="Helium is the US-dependent input; Air Liquide is French-controlled."),
        L("mlv-3.2", "mlv-3", "Range, tracking and spaceport services", "service", 1.0, 4.0, "canada", ["mls"],
          basis="EV planning range."),
        L("mlv-3.3", "mlv-3", "Launch site operations labour", "service", 2.0, 5.0, "canada", ["mls"],
          basis="EV planning range."),
        L("mlv-3.4", "mlv-3", "Mission integration and assurance", "service", 1.0, 3.0, "canada", [],
          basis="EV planning range."),
        L("mlv-3.5", "mlv-3", "Transport and logistics to the launch site", "service", 0.5, 2.0, "canada", [],
          basis="EV planning range."),
        L("mlv-4", "mlv", "Programme and enterprise", "service", 0, 0, "gap", levers=[]),
        L("mlv-4.1", "mlv-4", "Third-party liability insurance", "service", 0.5, 2.0, "other", [],
          levers=["relax", "second"], basis="EV planning range; the standard Falcon 9 price includes it.",
          sources=[F9PRICE]),
        L("mlv-4.2", "mlv-4", "Licensing and export permits", "service", 0.3, 1.0, "canada", [],
          levers=["relax", "automate"], basis="EV planning range."),
        L("mlv-4.3", "mlv-4", "Programme management and sustaining engineering", "service", 3.0, 8.0, "canada", [],
          basis="EV planning range; spread over flights."),
        L("mlv-4.4", "mlv-4", "Facilities and tooling, per flight", "service", 3.0, 10.0, "canada", [],
          levers=["relax", "second"], basis="EV planning range; fixed cost spread over flights, falls with rate."),
        L("mlv-4.5", "mlv-4", "Development cost recovery, per flight", "service", 5.0, 20.0, "canada",
          ["bn-capital-to-first-launch"], levers=["relax"],
          basis="EV planning range; NASA put Falcon 9 development at US$443M fixed-price to US$1.4B cost-plus "
                "(FY2010), recovered over flights.", sources=[NAFCOM], evidence="reported"),
        L("mlv-4.6", "mlv-4", "Workforce training and simulation", "service", 0.5, 2.0, "canada",
          ["bn-skilled-workforce", "fac-tr"], basis="EV planning range."),
    ],
}

ESCPP = {
    "id": "escpp", "name": "ESCP-P", "unit": "C$ millions, whole programme",
    "description": ("Enhanced Satellite Communications Project – Polar: military satellite communications from 65 to "
                    "90 degrees north. A low Earth orbit segment on Telesat Lightspeed, contracted August 2026, and a "
                    "medium Earth orbit segment still to be procured."),
    "default_target": 4500, "default_rate": 0,
    "benchmarks": [
        {"name": "Defence Capabilities Blueprint funding range", "value": 5000, "basis": "Listed as greater than $5 billion",
         "sources": [BLUEPRINT]},
        {"name": "Telesat contract, initial term", "value": 2300, "basis": "About $2.3 billion before tax, August 2026",
         "sources": [DIA_ESCPP]},
    ],
    "lines": [
        L("escpp", None, "ESCP-P, whole programme", "good", 0, 0, "gap", levers=[]),
        L("escpp-1", "escpp", "Low Earth orbit segment (Telesat Lightspeed)", "service", 0, 0, "canada", ["r-r-008"],
          levers=[], basis="About C$2.3B before tax for the initial term, plus two options; allocation below is EV analysis.",
          sources=[DIA_ESCPP, BD], layer="public-record", evidence="confirmed"),
        L("escpp-1.1", "escpp-1", "69 added Lightspeed satellites", "good", 830, 1100, "canada", ["r-r-007", "r-r-008"],
          basis="MDA's follow-on for 27 satellites added C$474M (with spectrum and long-lead items); 69 at C$12M to C$18M.",
          sources=[MDA474, BD], evidence="reported"),
        L("escpp-1.2", "escpp-1", "Launch of the added satellites", "service", 340, 500, "us", ["l-spacex"],
          levers=["make_ca", "second"],
          basis="Lightspeed is contracted on Falcon 9 (14 launches, up to 18 satellites each); about four to five "
                "launches for 69 satellites at C$85M to C$110M.", sources=[SPX14, F9PRICE], evidence="reported",
          note="The US dependency inside ESCP-P. A Canadian launcher could only take this line in a later replenishment."),
        L("escpp-1.3", "escpp-1", "Ground and control infrastructure", "good", 150, 250, "canada", ["r-r-008", "r-r-016"],
          basis="Inside the Telesat contract; EV allocation.", sources=[DIA_ESCPP]),
        L("escpp-1.4", "escpp-1", "Military Ka-band spectrum and network integration", "service", 100, 180, "canada",
          ["r-r-008"], basis="500 MHz military Ka-band named in MDA's follow-on; EV allocation.", sources=[MDA474]),
        L("escpp-1.5", "escpp-1", "User terminals, training and support", "good", 200, 400, "gap",
          ["r2r-c-com", "r-r-010"], basis="A separate DIA–Telesat agreement; value not public; EV range.", sources=[BD],
          note="Terminal supply is open: a Canadian content opportunity."),
        L("escpp-1.6", "escpp-1", "Service operations, five-year base term", "service", 300, 500, "canada", ["r-r-008"],
          basis="Remainder of the initial term; EV allocation.", sources=[DIA_ESCPP]),
        L("escpp-1.7", "escpp-1", "Option periods (two, five years each)", "service", 432, 432, "canada", ["r-r-008"],
          levers=["relax"], basis="About C$214M and C$218M before tax.", sources=[DIA_ESCPP], layer="public-record",
          evidence="confirmed"),
        L("escpp-2", "escpp", "Medium Earth orbit segment (to be procured)", "good", 0, 0, "canada", ["r-r-007", "r-r-008"],
          levers=[], basis="UHF and X-band constellation; MDA Space prime, Telesat subcontractor, in negotiation. "
                           "Value not public: EV range to the Blueprint's over-$5B envelope.", sources=[DIA_ESCPP, BD]),
        L("escpp-2.1", "escpp-2", "MEO satellites (UHF and X-band)", "good", 900, 1800, "canada", ["r-r-007"],
          basis="EV range."),
        L("escpp-2.2", "escpp-2", "MEO launch services", "service", 250, 600, "gap", ["mlv", "l-spacex"],
          levers=["make_ca", "second"],
          basis="EV range: two to five medium-lift launches. The line a Canadian MLV could carry.",
          note="Opens the MLV 2030 system: this is where the two missions meet."),
        L("escpp-2.3", "escpp-2", "MEO ground segment and gateways", "good", 150, 400, "canada", ["r-r-007", "r-r-016"],
          basis="EV range."),
        L("escpp-2.4", "escpp-2", "UHF and X-band user terminals", "good", 200, 500, "gap", ["r2r-c-com", "r-r-016"],
          basis="EV range."),
        L("escpp-3", "escpp", "Crown programme and industrial benefits", "service", 0, 0, "canada", [], levers=[]),
        L("escpp-3.1", "escpp-3", "Project management office and engineering support", "service", 80, 200, "canada", [],
          basis="EV range.", sources=[PSPC_2025]),
        L("escpp-3.2", "escpp-3", "Options analysis and definition", "service", 3, 3, "canada", ["r-r-008", "r-r-007"],
          levers=[], basis="C$2.92M engineering and options analysis contract, December 2025.", sources=[PSPC_2025],
          layer="public-record", evidence="confirmed"),
        L("escpp-3.3", "escpp-3", "Workforce training and simulation", "service", 20, 60, "canada",
          ["bn-skilled-workforce", "fac-tr"], basis="EV range."),
    ],
}


def rollup(sys_):
    lines = sys_["lines"]
    kids = {}
    for ln in lines:
        kids.setdefault(ln["parent"], []).append(ln)

    def walk(ln):
        ch = kids.get(ln["id"], [])
        if ch:
            s = [walk(c) for c in ch]
            ln["cost"] = [round(sum(a for a, _ in s), 1), round(sum(b for _, b in s), 1)]
        return ln["cost"]
    walk(lines[0])


def build() -> str:
    for s in (MLV, ESCPP):
        rollup(s)
    payload = {"synthetic": False, "as_of": AS_OF, "currency": "CAD", "levers": LEVERS, "systems": [MLV, ESCPP],
               "limit": ("Should-cost ranges are Element Ventures analysis anchored on the public figures cited per line. "
                         "Not a quote, not a determination. Right of correction: open an issue.")}
    head = ("# Handling: Unclassified — public\n# SPDX-License-Identifier: Apache-2.0\n"
            "# Generated by tools/control_tower/bom_build.py. Do not edit by hand. JSON is valid YAML.\n")
    return head + json.dumps(payload, ensure_ascii=False, indent=1) + "\n"


if __name__ == "__main__":
    text = build()
    if "--check" in sys.argv:
        ok = OUT.exists() and OUT.read_text(encoding="utf-8") == text
        print("OK" if ok else "bom_systems.yaml is out of date: run tools/control_tower/bom_build.py")
        sys.exit(0 if ok else 1)
    OUT.write_text(text, encoding="utf-8")
    print(f"wrote {OUT.relative_to(ROOT)}")
