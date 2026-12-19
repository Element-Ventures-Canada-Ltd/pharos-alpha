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
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from bom_parts import PROFILES, BUILD_KEYS, expand  # noqa: E402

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
      evidence="speculative", qty=None, note=None, spread=False):
    d = {"id": i, "parent": parent, "name": name, "kind": kind, "cost": [lo, hi], "source_today": src,
         "candidates": list(cands), "levers": levers if levers is not None else (HW if kind == "good" else SVC),
         "basis": basis, "sources": list(sources), "layer": layer, "evidence": evidence, "as_of": AS_OF}
    if qty:
        d["qty"] = qty
    if note:
        d["note"] = note
    if spread:
        d["spread"] = True   # a fixed cost spread over flights: falls in proportion to rate
    return d


ALLOC = "EV allocation of the stage anchor by typical share of stage cost; a planning range, not a quote."
ENG = "EV allocation of the per-engine range by typical share of engine cost."

MLV = {
    "id": "mlv", "name": "MLV", "unit": "C$ millions per flight, expendable at 4 flights a year",
    "description": ("A reference two-stage kerosene and liquid-oxygen medium-lift vehicle: nine engines on the first "
                    "stage and one on the second, Merlin class, Falcon 9 size. The vehicle that can carry ESCP-P's medium "
                    "Earth orbit satellites, 2033 to 2036. A planning reference for cost-down, not a design."),
    "default_target": 65, "default_rate": 4, "payload_kg": 22800, "target_label": "C$M per flight",
    "rate_label": "Flights a year",
    "payload_basis": "Falcon 9 class, low Earth orbit (EV vehicle reference table)",
    "benchmarks": [
        {"name": "Falcon 9 list price", "value": 88, "basis": "US$62M list price (AIAA vehicle guide, 2021) at C$1.4213",
         "sources": [F9PRICE]},
        {"name": "NASA estimate, one flight unit, commercial approach", "value": 204,
         "basis": "US$99M in FY2010 dollars (stage one US$87M, stage two US$12M), at 1.45 inflation and C$1.4213",
         "sources": [NAFCOM]},
    ],
    "lines": [
        L("mlv", None, "MLV, one flight", "good", 0, 0, "gap", levers=[]),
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
          basis="EV planning range; spread over flights.", spread=True),
        L("mlv-4.4", "mlv-4", "Facilities and tooling, per flight", "service", 3.0, 10.0, "canada", [],
          levers=["relax", "second"], basis="EV planning range; fixed cost spread over flights, falls with rate.", spread=True),
        L("mlv-4.5", "mlv-4", "Development cost recovery, per flight", "service", 5.0, 20.0, "canada",
          ["bn-capital-to-first-launch"], levers=["relax"],
          basis="EV planning range; NASA put Falcon 9 development at US$443M fixed-price to US$1.4B cost-plus "
                "(FY2010), recovered over flights.", sources=[NAFCOM], evidence="reported", spread=True),
        L("mlv-4.6", "mlv-4", "Workforce training and simulation", "service", 0.5, 2.0, "canada",
          ["bn-skilled-workforce", "fac-tr"], basis="EV planning range."),
    ],
}

ESCPP = {
    "id": "escpp", "name": "ESCP-P", "unit": "C$ millions, whole programme",
    "description": ("Enhanced Satellite Communications Project – Polar: military satellite communications from 65 to "
                    "90 degrees north. A low Earth orbit segment on Telesat Lightspeed, contracted August 2026, and a "
                    "medium Earth orbit segment still to be procured."),
    "default_target": 5000, "default_rate": 0, "target_label": "C$M programme",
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
          note="Opens the MLV system: this is where the two missions meet. PHAROS centres ESCP-P on this launch."),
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

# ---------- NordSpace: a named Canadian company, built line by line from its public record ----------
NS_WIKI = "https://en.wikipedia.org/wiki/NordSpace"
NS_SITE = "https://www.nordspace.com/"
NS_TUNDRA = "https://en.wikipedia.org/wiki/Tundra_(rocket)"
TUN = "EV allocation of a light-launcher planning range by typical share of vehicle cost; a planning range, not a quote."

TUNDRA = {
    "id": "tundra", "name": "NordSpace Tundra", "unit": "C$ millions per flight, at 3 flights a year",
    "description": ("NordSpace's light orbital launcher (Markham, Ontario): about 1,100 kg to low Earth orbit, a first stage "
                    "recovered by parachute and water landing, 3D-printed Hadfield engines and a Garneau upper-stage engine, "
                    "flying from NordSpace's Atlantic Spaceport Complex at St. Lawrence, Newfoundland and Labrador. First "
                    "flight no earlier than 2028. The Canadian vehicle that can fly by 2030."),
    "default_target": 9, "default_rate": 3, "payload_kg": 1100, "target_label": "C$M per flight",
    "rate_label": "Flights a year", "payload_basis": "About 1,100 kg to low Earth orbit (public record)",
    "benchmarks": [
        {"name": "NordSpace price claim", "value": 11,
         "basis": "About $10,000 per kg at about 1,100 kg (public record)", "sources": [NS_TUNDRA]},
        {"name": "EV launch-company model, mid price", "value": 13,
         "basis": "Tundra price C$9M low, C$13M mid, C$17M high (EV Canada launch model v0.4, December 2026)", "sources": []},
    ],
    "lines": [
        L("tundra", None, "Tundra, one flight", "good", 0, 0, "gap", levers=[]),
        L("nt-1", "tundra", "Launch vehicle hardware", "good", 0, 0, "gap", levers=[]),
        L("nt-1.1", "nt-1", "First stage (recoverable)", "good", 0, 0, "canada", levers=["reuse"],
          basis="Recovered by parachute and water landing (public record); Reuse spreads it over flights.", sources=[NS_TUNDRA]),
        L("nt-1.1.1", "nt-1.1", "Hadfield engines, 3D-printed chambers", "good", 2.0, 4.0, "canada",
          ["r-r-001", "primep", "fraun", "swms"], basis=TUN,
          note="Printed in-house; NRC IRAP-backed work with Fraunhofer ILT and SWMS on printing.", sources=[NS_WIKI]),
        L("nt-1.1.2", "nt-1.1", "Hadfield turbopump parts", "good", 0.8, 1.8, "canada",
          ["r-r-001", "miltera", "primep", "pegm", "bear", "dishon", "ngen"], basis=TUN,
          note="NGen-funded turbopump consortium (Miltera, Prime Powders, Pegmatis, Bear Paw). Dishon is a second machining source."),
        L("nt-1.1.3", "nt-1.1", "Valves, igniters and actuators", "good", 0.6, 1.4, "us", ["heroux"], basis=TUN,
          note="Cryogenic valves are mostly US-sourced today."),
        L("nt-1.1.4", "nt-1.1", "Tanks and structures", "good", 1.0, 2.2, "canada", ["r-r-001", "r-r-005"], basis=TUN),
        L("nt-1.1.5", "nt-1.1", "Recovery system (parachutes, flotation)", "good", 0.5, 1.2, "gap", [],
          levers=["redesign", "make_ca", "second"], basis=TUN, note="No Canadian supplier on record for orbital-class recovery parachutes."),
        L("nt-1.1.6", "nt-1.1", "Avionics and flight termination", "good", 0.8, 1.8, "us", ["r-r-016", "r-r-011"], basis=TUN),
        L("nt-1.2", "nt-1", "Second stage", "good", 0, 0, "canada", levers=[]),
        L("nt-1.2.1", "nt-1.2", "Garneau upper-stage engine", "good", 0.6, 1.4, "canada", ["r-r-001", "primep"], basis=TUN,
          sources=[NS_WIKI]),
        L("nt-1.2.2", "nt-1.2", "Tanks, structure and pressurisation", "good", 0.4, 1.0, "canada", ["r-r-001", "r-r-005"],
          basis=TUN),
        L("nt-1.2.3", "nt-1.2", "Avionics and attitude control", "good", 0.4, 1.0, "us", ["r-r-014", "r-r-016"], basis=TUN),
        L("nt-1.3", "nt-1", "Fairing and payload adapter", "good", 0.5, 1.2, "middle_power", ["r-r-005"],
          levers=["reuse", "redesign", "make_ca", "second"], basis=TUN),
        L("nt-2", "tundra", "Integration and test", "service", 0, 0, "canada", levers=[]),
        L("nt-2.1", "nt-2", "Engine and stage acceptance firing", "service", 0.4, 1.0, "canada", ["r-r-001"], basis=TUN),
        L("nt-2.2", "nt-2", "Vehicle integration labour", "service", 0.6, 1.4, "canada", ["r-r-001"], basis=TUN),
        L("nt-3", "tundra", "Launch operations (Atlantic Spaceport Complex)", "service", 0, 0, "canada", levers=[]),
        L("nt-3.1", "nt-3", "Propellants and gases", "good", 0.1, 0.3, "middle_power", ["airliq", "linde"],
          levers=["second", "make_ca"], basis=TUN),
        L("nt-3.2", "nt-3", "Range, tracking and pad operations", "service", 0.4, 1.2, "canada", ["r-r-001"], basis=TUN,
          note="DND committed C$20M over ten years to the launch pad (public record).", sources=[NS_WIKI]),
        L("nt-3.3", "nt-3", "Stage recovery at sea", "service", 0.2, 0.6, "canada", [], basis=TUN),
        L("nt-4", "tundra", "Programme and enterprise", "service", 0, 0, "canada", levers=[]),
        L("nt-4.1", "nt-4", "Third-party liability insurance", "service", 0.2, 0.6, "other", [], levers=["relax", "second"],
          basis=TUN),
        L("nt-4.2", "nt-4", "Licensing and export permits", "service", 0.1, 0.3, "canada", [], levers=["relax", "automate"],
          basis=TUN),
        L("nt-4.3", "nt-4", "Programme management and engineering", "service", 0.8, 2.0, "canada", ["r-r-001"],
          basis=TUN + " Fixed cost spread over flights.", spread=True),
        L("nt-4.4", "nt-4", "Facilities and tooling, per flight", "service", 0.6, 1.6, "canada", ["r-r-001"],
          levers=["relax", "second"], basis=TUN + " Fixed cost spread over flights.", spread=True),
        L("nt-4.5", "nt-4", "Development cost recovery, per flight", "service", 1.0, 3.0, "canada",
          ["lc", "ngen"], levers=["relax"], basis=("Founder capital of about C$5M plus public awards (Launch the North "
          "C$8.3M, NGen, CSA, IDEaS, NRC IRAP) on the public record; EV range for recovery over flights."),
          sources=[NS_WIKI], spread=True),
        L("nt-4.6", "nt-4", "Workforce training and simulation", "service", 0.1, 0.4, "canada",
          ["bn-skilled-workforce", "fac-tr", "lc"], basis=TUN),
    ],
}

SAT = "EV allocation of a small-satellite planning range by typical share of mission cost; a planning range, not a quote."
WAYFINDER = {
    "id": "wayfinder", "name": "NordSpace Wayfinder", "unit": "C$ millions per satellite, at 1 a year",
    "description": ("NordSpace's own satellite line: Wayfinder, four satellites over three years on its Athena-16 bus, "
                    "with imagers, deployable reflector antennas, software-defined radios, onboard AI, Zephyr electric and "
                    "chemical thrusters, hosted payloads and Sentinel operations software. Terra Nova flew on a rideshare "
                    "in October 2026. Alouette ground stations planned for 2027; Kestrel is the constellation concept."),
    "default_target": 3, "default_rate": 1, "target_label": "C$M per satellite", "rate_label": "Satellites a year",
    "benchmarks": [],
    "lines": [
        L("wayfinder", None, "Wayfinder, one satellite", "good", 0, 0, "gap", levers=[]),
        L("nw-1", "wayfinder", "Athena-16 bus", "good", 0, 0, "canada", ["r-r-001"], levers=[], sources=[NS_SITE]),
        L("nw-1.1", "nw-1", "Structure and mechanisms", "good", 0.15, 0.35, "canada", ["r-r-001", "r-r-005"], basis=SAT),
        L("nw-1.2", "nw-1", "Solar arrays and batteries", "good", 0.2, 0.5, "other", [], basis=SAT),
        L("nw-1.3", "nw-1", "Attitude determination and control", "good", 0.25, 0.6, "us", ["r-r-014"], basis=SAT,
          note="Sinclair Interplanetary is in Canada but owned by Rocket Lab (US)."),
        L("nw-1.4", "nw-1", "Onboard computer and AI processor", "good", 0.15, 0.4, "us", ["r-r-016"], basis=SAT,
          note="Terra Nova flew an Nvidia processor (public record)."),
        L("nw-1.5", "nw-1", "Zephyr electric and chemical thrusters", "good", 0.2, 0.5, "canada", ["r-r-001", "csa"],
          basis=SAT, note="CSA awarded about C$1M for Zephyr-200 (public record).", sources=[NS_WIKI]),
        L("nw-1.6", "nw-1", "Harness and thermal control", "good", 0.05, 0.15, "canada", ["r-r-001"], basis=SAT),
        L("nw-2", "wayfinder", "Payload", "good", 0, 0, "gap", levers=[]),
        L("nw-2.1", "nw-2", "Earth-observation imager", "good", 0.4, 1.2, "gap", [], basis=SAT,
          note="Imager source not public: a Canadian content opening."),
        L("nw-2.2", "nw-2", "Deployable reflector antenna", "good", 0.3, 0.9, "gap", ["r-r-007"], basis=SAT),
        L("nw-2.3", "nw-2", "Software-defined radios", "good", 0.15, 0.4, "us", ["r-r-016", "r-r-010"], basis=SAT),
        L("nw-3", "wayfinder", "Assembly, integration and test", "service", 0.3, 0.8, "canada", ["r-r-001"], basis=SAT),
        L("nw-4", "wayfinder", "Launch (rideshare)", "service", 0.25, 0.6, "us", ["l-spacex", "tundra"],
          levers=["make_ca", "second"],
          basis="SpaceX rideshare runs about US$7,000 per kg; a Tundra flight could carry two dozen or more of these.",
          sources=["https://www.spacex.com/rideshare/"], evidence="reported",
          note="Make in Canada here means flying on Tundra: the two NordSpace systems meet on this line."),
        L("nw-5", "wayfinder", "Ground segment and operations", "service", 0, 0, "canada", levers=[]),
        L("nw-5.1", "nw-5", "Alouette ground stations, share per satellite", "good", 0.1, 0.3, "canada", ["r-r-001"],
          basis=SAT + " Fixed cost spread over satellites.", spread=True),
        L("nw-5.2", "nw-5", "Mission operations with Sentinel software", "service", 0.15, 0.4, "canada", ["r-r-001"],
          basis=SAT),
        L("nw-5.3", "nw-5", "Spectrum and remote-sensing licences", "service", 0.03, 0.1, "canada", [],
          levers=["relax", "automate"], basis=SAT),
        L("nw-6", "wayfinder", "Programme management, per satellite", "service", 0.2, 0.6, "canada", ["r-r-001"],
          basis=SAT + " Fixed cost spread over satellites.", spread=True),
    ],
}

# ---------- what each launcher charges, in one unit (C$ per kg to low Earth orbit) ----------
EUR, JPY, USD = 1.62, 0.0093, 1.4213   # C$ per unit; USD is the project standard (Bank of Canada, 4 Dec 2026); EUR, JPY EV assumptions
BENCH_GLOBAL = [
    {"name": "Falcon 9", "country": "United States", "bloc": "us", "price": round(62 * USD, 1), "payload_kg": 22800,
     "basis": "US$62M list price; expendable payload to low Earth orbit", "sources": [F9PRICE]},
    {"name": "Falcon 9 rideshare", "country": "United States", "bloc": "us", "per_kg": round(7000 * USD), "payload_kg": None,
     "basis": "About US$7,000 per kg on Transporter missions", "sources": ["https://www.spacex.com/rideshare/"]},
    {"name": "Electron", "country": "United States / New Zealand", "bloc": "us", "price": round(8.5 * USD, 1), "payload_kg": 300,
     "basis": "About US$8.5M average launch revenue", "sources": ["https://en.wikipedia.org/wiki/Rocket_Lab_Electron"]},
    {"name": "Firefly Alpha", "country": "United States", "bloc": "us", "price": round(19 * USD, 1), "payload_kg": 1030,
     "basis": "About US$19M per launch", "sources": ["https://en.wikipedia.org/wiki/Firefly_Alpha"]},
    {"name": "Ariane 62", "country": "Europe (France, Germany)", "bloc": "middle_power", "price": round(100 * EUR, 1),
     "payload_kg": 10350, "basis": "About EUR100M per launch (2024 estimate)", "sources": ["https://en.wikipedia.org/wiki/Ariane_6"]},
    {"name": "Vega C", "country": "Europe (Italy)", "bloc": "middle_power", "price": round(51.65 * EUR, 1), "payload_kg": 2300,
     "basis": "ESA paid EUR51.65M for one launch (Sentinel-1C); payload to sun-synchronous orbit",
     "sources": ["https://en.wikipedia.org/wiki/Vega_C"]},
    {"name": "H3", "country": "Japan", "bloc": "middle_power", "price": round(5000 * JPY, 1), "payload_kg": 4000,
     "basis": "Target of about JPY5B per launch; payload to sun-synchronous orbit", "sources": ["https://en.wikipedia.org/wiki/H3_(rocket)"]},
    {"name": "Tundra (claim)", "country": "Canada", "bloc": "canada", "price": 11.0, "payload_kg": 1100,
     "basis": "NordSpace claim of about $10,000 per kg", "sources": [NS_TUNDRA]},
]

# ---------- PHAROS's calls: the answer each system already holds ----------
REC = {
    "mlv": {
        "title": "Target C$65M a flight, reached at 8 flights a year",
        "target": 65, "rate": 8,
        "levers": {
            "mlv-1.1": ["reuse"], "mlv-1.3": ["reuse"],
            "mlv-1.1.1.1": ["make_ca", "redesign"], "mlv-1.2.1": ["make_ca", "redesign"],
            "mlv-1.1.1.3": ["make_ca"], "mlv-1.1.1.6": ["make_ca"], "mlv-1.1.5": ["make_ca"], "mlv-1.2.4": ["make_ca"],
            "mlv-1.1.8": ["make_ca"], "mlv-1.2.5": ["make_ca"], "mlv-1.1.9": ["make_ca"],
            "mlv-1.1.6": ["redesign", "make_ca"], "mlv-1.2.3": ["redesign", "make_ca"],
            "mlv-1.1.10": ["automate", "make_ca"], "mlv-1.2.7": ["automate", "make_ca"],
            "mlv-2.1": ["make_ca", "automate"], "mlv-2.2": ["automate"], "mlv-3.3": ["automate"], "mlv-1.1.2": ["redesign"],
            "mlv-1.1.1.5.2": ["make_ca"], "mlv-1.1.1.7.2": ["make_ca"], "mlv-1.1.4.2": ["make_ca"], "mlv-1.3.3": ["make_ca"],
            "mlv-3.1.3": ["make_ca"],
        },
        "why": [
            "Price it at the Falcon 9 list price (about C$88M) with a 25% margin: cost C$65M a flight. That undercuts "
            "Ariane 62 (about C$162M) and matches SpaceX on a per-launch basis, the only price a sovereign customer can defend.",
            "Reuse of the first stage and fairing does most of the work; making the US-sourced valves, avionics, "
            "pressurisation, flight termination, harnesses, separation systems and helium in Canada does the rest. At part level that leaves no US lines; aluminium-lithium plate and carbon fibre still come from middle-power and global suppliers.",
            "Rate decides it. The same levers stop at about C$78M at 4 flights a year and reach about C$54M at 12. "
            "Canadian demand alone is under 10 a year, so the vehicle needs allied and commercial flights to hold the target.",
            "When: this is a Falcon 9-size vehicle for 2033 to 2036. No Canadian engine of this class has fired with its "
            "turbopump, development runs C$1.6B to C$2.2B, and Falcon 9 flew eight years after SpaceX was founded. "
            "What flies by 2030 is a light launcher: see NordSpace Tundra.",
        ],
    },
    "bs": None,  # filled in from the MLV call below
    "escpp": {
        "title": "Centre on the medium Earth orbit launch, 2033 to 2036",
        "target": 5000, "rate": 0,
        "levers": {"escpp-2.2": ["make_ca"], "escpp-2.4": ["make_ca", "second"], "escpp-1.5": ["make_ca", "second"],
                   "escpp-2.1": ["second"], "escpp-2.3": ["second"], "escpp-3.1": ["relax"], "escpp-1.6": ["automate"]},
        "why": [
            "The low Earth orbit segment is contracted to Telesat Lightspeed and launches on Falcon 9 from 2026: that "
            "launch is taken.",
            "The medium Earth orbit segment (MDA Space prime) is still to be procured and needs two to five medium-lift "
            "launches. It is the one ESCP-P launch a Canadian MLV can win, and it lines up with the MLV's 2033 to 2036 window.",
            "Terminals are the other open line: both segments' user terminals are unawarded and can be made in Canada.",
            "With a second bidder on the MEO satellites and ground segment, the programme lands inside the Blueprint's "
            "C$5B envelope. The one US line left is the Lightspeed launch on Falcon 9, which only a later replenishment can move.",
        ],
    },
    "tundra": {
        "title": "Target C$9M a flight at 8 flights a year",
        "target": 9, "rate": 8,
        "levers": {"nt-1.1": ["reuse"], "nt-1.1.1": ["redesign"], "nt-1.1.4": ["redesign"], "nt-2.1": ["automate"],
                   "nt-1.1.3": ["make_ca"], "nt-1.1.6": ["make_ca", "redesign"],
                   "nt-1.2.3": ["make_ca"], "nt-1.1.5": ["make_ca"], "nt-1.3": ["make_ca", "reuse"], "nt-4.3": ["relax"], "nt-2.2": ["automate"],
                   "nt-3.2": ["automate"]},
        "why": [
            "Price C$12M to C$13M a flight, near NordSpace's own claim of about $10,000 per kg: cheaper per kg than "
            "Electron (about C$40,000) and Firefly Alpha (about C$26,000), and competitive with rideshare for a dedicated orbit.",
            "At a 30% margin that means a cost of C$9M a flight, reached by reusing the first stage, making the US "
            "valves and avionics in Canada and automating integration and pad work, at 8 flights a year. At 6 a year it "
            "stops near C$9.7M, so Tundra needs allied and commercial customers beyond Canada's own smallsats.",
            "This is the Canadian vehicle that can fly by 2030, carrying Canadian ISR smallsats such as Wayfinder.",
        ],
    },
    "wayfinder": {
        "title": "Target C$3M a satellite at 4 a year, flown on Tundra",
        "target": 3, "rate": 4,
        "levers": {"nw-1.3": ["make_ca"], "nw-1.4": ["make_ca"], "nw-2.3": ["make_ca"], "nw-2.1": ["make_ca", "redesign"],
                   "nw-2.2": ["make_ca", "redesign"], "nw-1.2": ["make_ca", "second"],
                   "nw-4": ["make_ca"], "nw-5.2": ["automate"], "nw-3": ["automate"]},
        "why": [
            "Moving from four satellites in three years to a Kestrel constellation at four a year spreads ground stations "
            "and programme cost and brings the learning curve into play.",
            "Flying on Tundra instead of a US rideshare and making the attitude control, computer, radios and imager in "
            "Canada takes the satellite to full Canadian content.",
        ],
    },
}

REC["bs"] = {
    "title": "Red team: lights-out only pays above about 8 flights a year; the market, not the factory, decides the case",
    "target": 50, "rate": 12,
    "levers": {("bs" + k[3:]): v for k, v in REC["mlv"]["levers"].items()},
    "why": [
        "Automating printing, machining, welding and part of test removes about a fifth of the vehicle's labour-driven cost; "
        "the plant's depreciation, software and a small crew are added back as their own lines.",
        "Against the conventional MLV on the same levers: at 4 flights a year lights-out costs more (about C$84M against C$77M), "
        "it breaks even near 8, saves about C$4M at 12 (C$50M against C$54M) and about C$6M at 24 (C$40M against C$46M).",
        "12 or more flights a year is more than Canada will buy (under 10 launches a year of every size). The rate has to come "
        "from allied and middle-power customers under contract, so the investment case turns on demand, not on the factory.",
        "Robots and machine tools come mostly from middle-power suppliers, so Canadian content falls to about 79%; still no US lines.",
    ],
}


# ---------- Black Sheep: the same MLV built in a lights-out factory (a scenario, not a named venture) ----------
AUTOMATION = {"printed": 0.85, "machined": 0.85, "fabricated": 0.70, "composite": 0.60, "valve": 0.50, "electronic": 0.60,
              "software": 0.30, "feedstock": 0.0, "service": 0.40, "propellant": 0.0, "insurance": 0.0}
HADRIAN = "https://www.hadrian.co/"


def lights_out(mlv):
    import copy
    lines = []
    for ln in copy.deepcopy(mlv["lines"]):
        ln["id"] = "bs" + ln["id"][3:]
        if ln["parent"]:
            ln["parent"] = "bs" + ln["parent"][3:]
        ln["candidates"] = [c for c in ln["candidates"]]
        b = ln.get("build")
        if b:
            # restate the MLV range (set at 4 flights a year) at Black Sheep's 12, the way the workspace engine does
            r = (4 / 12) if ln.get("spread") else ((12 / 4) ** math.log2(0.85) if ln["kind"] == "good" else 1)
            a = AUTOMATION[b["profile"]]
            f = (1 - b["labour"] * a) * r
            ln["cost"] = [round(ln["cost"][0] * f, 3), round(ln["cost"][1] * f, 3)]
            nb = {"bought_in": b["bought_in"], "labour": b["labour"] * (1 - a), "test_qa": b["test_qa"], "overhead_margin": b["overhead_margin"]}
            tot = sum(nb.values())
            ln["build"] = {"profile": b["profile"], **{k: round(v / tot, 4) for k, v in nb.items()}}
            if a:
                ln["basis"] = (ln.get("basis", "") + f" Lights-out: {round(a * 100)}% of this line's labour automated "
                               f"(EV assumption for {b['profile']} work), cutting its cost {round(b['labour'] * a * 100)}% before the rate effect.").strip()
        lines.append(ln)
    lines[0]["name"] = "Black Sheep MLV, one flight"
    lines += [
        L("bs-5", "bs", "Lights-out factory", "service", 0, 0, "canada", levers=[]),
        L("bs-5.1", "bs-5", "Robotic cells, printers and machine tools, per flight", "good", 4.0, 7.0, "middle_power", ["r-r-001", "fraun", "swms"],
          levers=["second", "make_ca"], basis=("A C$500M to C$800M lights-out plant depreciated over ten years, at 12 flights a year. "
          "EV range; Hadrian's automated Factory 3 (Mesa, Arizona) was reported at about US$200M for machining alone."),
          sources=[HADRIAN], spread=True),
        L("bs-5.2", "bs-5", "Automation software, sensors and cell maintenance, per flight", "service", 1.2, 2.2, "canada", [],
          levers=["relax", "second"], basis="C$15M to C$25M a year at 12 flights a year; EV range.", spread=True),
        L("bs-5.3", "bs-5", "Factory technicians and process engineers (small crew), per flight", "service", 0.6, 1.2, "canada",
          ["bn-skilled-workforce", "fac-tr"], basis="A crew of about 40 to 70 at C$190k loaded, at 12 flights a year; lights-out still needs people for setup, inspection and repair. EV range.",
          spread=True),
    ]
    lines[-3]["build"] = {"profile": "machined", "bought_in": 0.9, "labour": 0.0, "test_qa": 0.0, "overhead_margin": 0.1}
    lines[-2]["build"] = {"profile": "software", "bought_in": 0.2, "labour": 0.6, "test_qa": 0.1, "overhead_margin": 0.1}
    lines[-1]["build"] = {"profile": "service", "bought_in": 0.0, "labour": 0.9, "test_qa": 0.0, "overhead_margin": 0.1}
    return {
        "id": "bs", "name": "Black Sheep (lights-out MLV)", "unit": "C$ millions per flight, at 12 flights a year",
        "description": ("A scenario: the same Falcon 9-size MLV built in a lights-out factory, where printing, machining, "
                        "welding and much of test run with few people. Labour falls by profile; the plant's depreciation, "
                        "software and a small crew are added back as their own lines. A planning scenario for the red team, "
                        "not a named venture or a design."),
        "default_target": 50, "default_rate": 12, "payload_kg": 22800, "target_label": "C$M per flight", "rate_label": "Flights a year",
        "payload_basis": mlv["payload_basis"], "benchmarks": mlv["benchmarks"], "lines": lines,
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
    systems = [MLV, ESCPP, TUNDRA, WAYFINDER]
    for s in systems:
        expand(s, L)
    systems.insert(1, lights_out(MLV))
    for s in systems:
        rollup(s)
        s["recommendation"] = REC[s["id"]]
    for b in BENCH_GLOBAL:
        if b.get("price") and b.get("payload_kg"):
            b["per_kg"] = round(b["price"] * 1e6 / b["payload_kg"])
    payload = {"synthetic": False, "as_of": AS_OF, "currency": "CAD", "levers": LEVERS, "systems": systems,
               "benchmarks_global": BENCH_GLOBAL,
               "build_profiles": {k: {"name": v[0], "shares": dict(zip(BUILD_KEYS, v[1])), "basis": v[2]}
                                  for k, v in PROFILES.items()},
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
