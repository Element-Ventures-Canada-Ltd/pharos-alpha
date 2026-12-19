# Handling: Unclassified — public
# SPDX-License-Identifier: Apache-2.0
"""Part-level build-up for the bills of materials in bom_build.py.

Every subsystem line is broken into its parts, feedstock, labour, test and services. Each child takes a share of its
parent's should-cost range, so the subsystem totals stay anchored on the public figures cited in bom_build.py while the
build-up underneath becomes legible. Every leaf also carries a cost build-up: what is bought in (feedstock and bought
parts), labour, test and quality, and supplier overhead and margin.

Shares and build-up profiles are Element Ventures analysis: typical aerospace should-cost structure, editable, not a
quote and not a determination. Part names for the turbopump come from the public, company-neutral TP-MLV-REF parts
list (names and numbers only). Mapping and economics only: no dimensions, performance or design data."""

TP_REF = ("https://github.com/element-ventures-canada-ltd/space-supply-chain-galaxy/blob/main/"
          "data/reference/tp-mlv-ref/tp-mlv-ref-parts.json")

# Cost build-up profiles: shares of unit cost (bought_in, labour, test_qa, overhead_margin).
PROFILES = {
    "printed": ("Printed part", (0.20, 0.32, 0.23, 0.25),
                "Printing, heat treatment, finish machining; CT scanning and inspection are a large share."),
    "machined": ("Machined or forged part", (0.25, 0.40, 0.15, 0.20),
                 "Multi-axis machining from forged or bar stock; balance and inspection."),
    "fabricated": ("Fabricated structure", (0.35, 0.35, 0.10, 0.20),
                   "Formed and welded metal; weld inspection and proof testing."),
    "composite": ("Composite structure", (0.30, 0.40, 0.10, 0.20),
                  "Layup, cure and trim; labour-heavy at low rate."),
    "valve": ("Valve or mechanism", (0.35, 0.30, 0.15, 0.20),
              "Bought seals and actuators, precision assembly, cryogenic acceptance test."),
    "electronic": ("Electronics", (0.45, 0.20, 0.15, 0.20),
                   "Bought components dominate; screening and environmental test."),
    "software": ("Software", (0.00, 0.70, 0.15, 0.15),
                 "Engineering labour and verification; near-zero cost per added unit once built."),
    "feedstock": ("Feedstock", (0.80, 0.05, 0.05, 0.10),
                  "Powder, bar, billet or sheet bought by the kilogram."),
    "service": ("Service", (0.05, 0.65, 0.10, 0.20), "Mostly people and facility time."),
    "propellant": ("Consumable", (0.85, 0.05, 0.02, 0.08), "Bought by the tonne or cubic metre."),
    "insurance": ("Insurance and fees", (0.90, 0.05, 0.00, 0.05), "A premium or fee paid out."),
}
BUILD_KEYS = ("bought_in", "labour", "test_qa", "overhead_margin")

# Candidate groups (registry ids).
PRINT = ["r-r-001", "primep", "fraun", "crc", "burloak"]
MACH = ["miltera", "bear", "dishon", "r-r-005"]
POWDER = ["primep", "pegm"]

# parent id -> list of (name, share, profile, source_today or None (inherit), candidates or None (inherit), kind or None)
MLV = {
    "mlv-1.1.1.1": [
        ("Fuel inducer (TP-110)", 4, "machined", "canada", MACH, None),
        ("Fuel impeller (TP-120)", 6, "machined", "canada", MACH, None),
        ("Fuel volute and centre housing (TP-130)", 6, "printed", "canada", PRINT, None),
        ("Wear rings and diffuser (TP-140)", 1, "machined", "canada", MACH, None),
        ("LOX inducer (TP-210)", 4, "machined", "canada", MACH, None),
        ("LOX impeller (TP-220)", 6, "machined", "canada", MACH, None),
        ("LOX volute and housing (TP-230)", 6, "printed", "canada", PRINT, None),
        ("Turbine blisk (TP-310)", 9, "printed", "gap", PRINT, None),
        ("Turbine nozzle ring (TP-320)", 4, "printed", "canada", PRINT, None),
        ("Turbine manifold and exhaust housing (TP-330)", 5, "printed", "canada", PRINT, None),
        ("Turbine heat shield (TP-760)", 1, "fabricated", "canada", MACH, None),
        ("Main shaft (TP-410)", 3, "machined", "canada", MACH, None),
        ("Cryogenic bearings (TP-420)", 5, "machined", "other", [], None),
        ("Dynamic seals (TP-430)", 3, "machined", "us", [], None),
        ("Balance piston (TP-440)", 1, "machined", "canada", MACH, None),
        ("Inter-propellant seal package with purge (TP-460)", 3, "machined", "us", [], None),
        ("Speed sensor and accelerometers (TP-470, TP-480)", 2, "electronic", "us", ["r-r-016"], None),
        ("Gas generator injector (TP-510)", 3, "printed", "canada", PRINT, None),
        ("Gas generator chamber (TP-520)", 3, "printed", "canada", PRINT, None),
        ("Gas generator igniter (TP-530)", 1, "valve", "us", [], None),
        ("Turbine start system (TP-550)", 2, "valve", "us", [], None),
        ("Propellant and gas generator valves (TP-700)", 4, "valve", "us", ["heroux"], None),
        ("Ducts, coolant line, drains, bleeds and purge interface (TP-720 to TP-790)", 3, "fabricated", "canada", MACH, None),
        ("Heat exchanger and hydraulic tap-off (TP-740, TP-750)", 2, "machined", "canada", MACH, None),
        ("Fasteners and static seals (TP-800, TP-810)", 1, "machined", "us", [], None),
        ("Nickel alloy powder (TP-910)", 3, "feedstock", "canada", POWDER, None),
        ("Titanium alloy powder (TP-920)", 1, "feedstock", "us", POWDER, None),
        ("Nickel alloy bar and forging stock (TP-930)", 2, "feedstock", "other", [], None),
        ("Titanium billet and bar (TP-940)", 1, "feedstock", "other", [], None),
        ("Stainless and bearing steels, aluminium casting alloy (TP-950, TP-960)", 1, "feedstock", "middle_power", [], None),
        ("Ceramic bearing ball blanks (TP-970)", 1, "feedstock", "other", [], None),
        ("High-speed rotor balancing (TP-450)", 1, "service", "canada", MACH, "service"),
        ("Turbopump test and qualification (TP-990)", 7, "service", "gap", ["bn-engine-test", "r-r-001", "r-r-002"], "service"),
    ],
    "mlv-1.1.1.2": [
        ("Main injector", 22, "printed", None, None, None),
        ("Combustion chamber liner (regeneratively cooled)", 26, "printed", None, None, None),
        ("Structural jacket and manifolds", 14, "fabricated", None, None, None),
        ("Nozzle extension", 16, "fabricated", None, None, None),
        ("Copper and nickel alloy feedstock", 8, "feedstock", "other", POWDER, None),
        ("Chamber CT scan, proof and flow test", 14, "service", None, None, "service"),
    ],
    "mlv-1.1.1.3": [
        ("Main fuel valve", 28, "valve", None, None, None),
        ("Main oxidiser valve", 30, "valve", None, None, None),
        ("Purge and check valves", 14, "valve", None, None, None),
        ("Valve actuators (pneumatic or electric)", 18, "valve", None, None, None),
        ("Cryogenic valve acceptance testing", 10, "service", "us", None, "service"),
    ],
    "mlv-1.1.1.4": [
        ("Gas generator injector and chamber (shared design with TP-510, TP-520)", 60, "printed", None, None, None),
        ("Gas generator hot-fire acceptance", 40, "service", "gap", ["bn-engine-test"], "service"),
    ],
    "mlv-1.1.1.5": [
        ("Engine controller boards and enclosure", 55, "electronic", None, None, None),
        ("Engine sensors and harness", 25, "electronic", "us", None, None),
        ("Engine control software", 20, "software", None, None, None),
    ],
    "mlv-1.1.1.6": [
        ("Pyrophoric or torch igniters", 60, "valve", None, None, None),
        ("Igniter fluid supply and valves", 40, "valve", None, None, None),
    ],
    "mlv-1.1.1.7": [
        ("Propellant feedlines and bellows", 45, "fabricated", None, None, None),
        ("Engine harness and connectors", 30, "electronic", "us", None, None),
        ("Gimbal bearing and mounts", 25, "machined", None, MACH, None),
    ],
    "mlv-1.1.2": [
        ("Aluminium-lithium sheet and plate", 22, "feedstock", "middle_power", [], None),
        ("Barrel sections (formed, friction-stir welded)", 28, "fabricated", None, None, None),
        ("Domes", 16, "fabricated", None, None, None),
        ("Intertank structure", 12, "fabricated", None, None, None),
        ("Cryogenic insulation and anti-slosh baffles", 8, "fabricated", "middle_power", [], None),
        ("Weld inspection, proof and leak testing", 14, "service", None, None, "service"),
    ],
    "mlv-1.1.3": [
        ("Thrust structure frame (machined and welded)", 55, "fabricated", None, None, None),
        ("Engine mounts and fittings", 25, "machined", None, MACH, None),
        ("Heat shield and base closeout", 20, "fabricated", None, None, None),
    ],
    "mlv-1.1.4": [
        ("Interstage shell (composite)", 70, "composite", None, None, None),
        ("Stage separation system (pushers, releases)", 30, "valve", "us", [], None),
    ],
    "mlv-1.1.5": [
        ("Composite-overwrapped pressure vessels", 45, "fabricated", None, None, None),
        ("Pressure regulators and valves", 35, "valve", None, None, None),
        ("Helium (pressurant, per flight)", 20, "propellant", "us", ["airliq", "linde"], None),
    ],
    "mlv-1.1.6": [
        ("Flight computer", 25, "electronic", None, None, None),
        ("Inertial measurement unit", 25, "electronic", None, None, None),
        ("GNSS receivers", 8, "electronic", None, None, None),
        ("Telemetry transmitters and antennas", 17, "electronic", None, None, None),
        ("Flight software and guidance", 25, "software", "canada", None, None),
    ],
    "mlv-1.1.7": [
        ("Flight batteries", 35, "electronic", "other", [], None),
        ("Power distribution units", 30, "electronic", None, None, None),
        ("Vehicle harness", 35, "electronic", None, None, None),
    ],
    "mlv-1.1.8": [
        ("Thrust vector control actuators", 70, "valve", None, None, None),
        ("Actuator controllers", 30, "electronic", None, None, None),
    ],
    "mlv-1.1.9": [
        ("Landing legs", 40, "composite", None, None, None),
        ("Grid fins", 30, "machined", None, None, None),
        ("Cold-gas thrusters and tanks", 30, "valve", None, None, None),
    ],
    "mlv-1.1.10": [
        ("Flight termination receivers and logic", 60, "electronic", None, None, None),
        ("Destruct charges and firing units", 40, "valve", None, None, None),
    ],
    "mlv-1.2.1": [
        ("Vacuum turbopump (same part family as TP-MLV-REF)", 35, "printed", None, None, None),
        ("Vacuum thrust chamber and injector", 30, "printed", None, None, None),
        ("Radiatively cooled nozzle extension", 20, "fabricated", "us", [], None),
        ("Vacuum engine acceptance firing", 15, "service", "gap", ["bn-engine-test"], "service"),
    ],
    "mlv-1.2.2": [
        ("Aluminium-lithium sheet and plate", 25, "feedstock", "middle_power", [], None),
        ("Barrels and common bulkhead", 50, "fabricated", None, None, None),
        ("Weld inspection, proof and leak testing", 25, "service", None, None, "service"),
    ],
    "mlv-1.2.3": [
        ("Flight computer and IMU", 55, "electronic", None, None, None),
        ("Telemetry and GNSS", 25, "electronic", None, None, None),
        ("Second-stage flight software", 20, "software", "canada", None, None),
    ],
    "mlv-1.2.4": [
        ("Pressure vessels", 55, "fabricated", None, None, None),
        ("Regulators and valves", 45, "valve", None, None, None),
    ],
    "mlv-1.2.5": [
        ("Cold-gas or monopropellant thrusters", 65, "valve", None, None, None),
        ("Thruster tanks and lines", 35, "fabricated", "canada", None, None),
    ],
    "mlv-1.2.6": [
        ("Batteries", 45, "electronic", "other", [], None),
        ("Harness and distribution", 55, "electronic", None, None, None),
    ],
    "mlv-1.2.7": [
        ("Flight termination receivers and logic", 60, "electronic", None, None, None),
        ("Destruct charges and firing units", 40, "valve", None, None, None),
    ],
    "mlv-1.3": [
        ("Carbon fibre and resin", 22, "feedstock", "other", [], None),
        ("Fairing halves (layup, cure, trim)", 48, "composite", None, None, None),
        ("Separation and jettison system", 16, "valve", "us", [], None),
        ("Acoustic blankets and venting", 6, "fabricated", None, None, None),
        ("Fairing acceptance and separation test", 8, "service", None, None, "service"),
    ],
    "mlv-1.4": [
        ("Payload adapter ring", 55, "machined", None, None, None),
        ("Clamp band or separation system", 45, "valve", None, None, None),
    ],
    "mlv-2.1": [
        ("Engine acceptance hot-fire (per flight set)", 55, "service", None, None, None),
        ("Stage static fire", 30, "service", None, None, None),
        ("Test propellants and facility time", 15, "propellant", "middle_power", ["airliq", "linde"], "good"),
    ],
    "mlv-2.2": [
        ("Stage mating and vehicle integration crew", 70, "service", None, None, None),
        ("Integration tooling and handling equipment, per flight", 30, "service", None, None, None),
    ],
    "mlv-2.3": [
        ("Inspection and non-destructive testing", 55, "service", None, None, None),
        ("Records, traceability and certification", 45, "service", None, None, None),
    ],
    "mlv-3.1": [
        ("Liquid oxygen", 35, "propellant", None, None, None),
        ("Rocket-grade kerosene", 30, "propellant", "other", [], None),
        ("Helium and nitrogen (ground)", 35, "propellant", "us", None, None),
    ],
    "mlv-3.2": [
        ("Range safety and tracking", 55, "service", None, None, None),
        ("Spaceport pad and services fee", 45, "service", None, None, None),
    ],
    "mlv-3.3": [
        ("Pad crew and propellant loading", 60, "service", None, None, None),
        ("Launch control team", 40, "service", None, None, None),
    ],
    "mlv-3.4": [
        ("Payload integration and encapsulation", 55, "service", None, None, None),
        ("Mission analysis and assurance", 45, "service", None, None, None),
    ],
    "mlv-3.5": [
        ("Stage transport (road and sea)", 70, "service", None, None, None),
        ("Handling fixtures and permits", 30, "service", None, None, None),
    ],
}

TUNDRA = {
    "nt-1.1.1": [
        ("Printed thrust chambers and injectors", 50, "printed", None, None, None),
        ("Nozzles and manifolds", 20, "fabricated", None, None, None),
        ("Nickel and copper alloy powder", 12, "feedstock", None, POWDER, None),
        ("Engine acceptance firing", 18, "service", None, None, "service"),
    ],
    "nt-1.1.2": [
        ("Inducers and impellers", 30, "machined", None, None, None),
        ("Pump housings and volutes", 22, "printed", None, ["r-r-001", "primep"], None),
        ("Turbine wheel and nozzle", 20, "printed", None, None, None),
        ("Shaft, bearings and seals", 18, "machined", "other", None, None),
        ("Turbopump assembly and spin test", 10, "service", None, None, "service"),
    ],
    "nt-1.1.4": [
        ("Aluminium sheet and plate", 25, "feedstock", "middle_power", [], None),
        ("Tanks (formed and welded)", 50, "fabricated", None, None, None),
        ("Interstage and skirts", 25, "composite", None, None, None),
    ],
    "nt-1.1.5": [
        ("Drogue and main parachutes", 55, "composite", None, None, None),
        ("Flotation and sea-recovery aids", 25, "fabricated", None, None, None),
        ("Deployment mechanisms", 20, "valve", None, None, None),
    ],
    "nt-1.1.6": [
        ("Flight computer and IMU", 45, "electronic", None, None, None),
        ("Telemetry, GNSS and antennas", 20, "electronic", None, None, None),
        ("Flight termination system", 20, "electronic", None, None, None),
        ("Flight software", 15, "software", "canada", None, None),
    ],
    "nt-1.3": [
        ("Fairing halves (composite)", 65, "composite", None, None, None),
        ("Payload adapter and separation", 35, "valve", None, None, None),
    ],
}

ESCPP = {
    "escpp-1.1": [
        ("Satellite buses", 45, "electronic", None, None, None),
        ("Communications payloads (military Ka-band)", 35, "electronic", None, None, None),
        ("Satellite assembly, integration and test", 20, "service", None, None, "service"),
    ],
    "escpp-2.1": [
        ("MEO satellite buses", 40, "electronic", None, None, None),
        ("UHF and X-band payloads", 40, "electronic", None, None, None),
        ("Satellite assembly, integration and test", 20, "service", None, None, "service"),
    ],
    "escpp-2.2": [
        ("Launch vehicles (two to five medium-lift)", 80, "service", None, None, None),
        ("Launch campaign and mission integration", 20, "service", None, None, None),
    ],
    "escpp-1.3": [
        ("Gateways and antennas", 55, "electronic", None, None, None),
        ("Network operations software", 25, "software", None, None, None),
        ("Ground site works", 20, "service", None, None, "service"),
    ],
    "escpp-2.3": [
        ("Gateways and antennas", 55, "electronic", None, None, None),
        ("Satellite control software", 25, "software", None, None, None),
        ("Ground site works", 20, "service", None, None, "service"),
    ],
}

DECOMP = {"mlv": MLV, "tundra": TUNDRA, "escpp": ESCPP, "wayfinder": {}}

# Profile for leaves that are not broken down further, by id (fallback: by kind and name).
LEAF_PROFILE = {
    "mlv-4.1": "insurance", "nt-4.1": "insurance", "escpp-1.7": "service", "nt-3.1": "propellant",
    "nw-1.2": "electronic", "nw-1.3": "electronic", "nw-1.4": "electronic", "nw-1.5": "valve", "nw-1.6": "fabricated",
    "nw-1.1": "machined", "nw-2.1": "electronic", "nw-2.2": "composite", "nw-2.3": "electronic", "nw-5.1": "electronic",
    "nt-1.1.3": "valve", "nt-1.2.1": "printed", "nt-1.2.2": "fabricated", "nt-1.2.3": "electronic",
    "escpp-1.5": "electronic", "escpp-2.4": "electronic",
}


def _profile_for(line):
    if line["id"] in LEAF_PROFILE:
        return LEAF_PROFILE[line["id"]]
    return "service" if line["kind"] == "service" else "fabricated"


def _build(profile):
    shares = PROFILES[profile][1]
    return {"profile": profile, **{k: v for k, v in zip(BUILD_KEYS, shares)}}


def expand(system, make_line):
    """Insert the part-level children after each decomposed line and give every leaf a cost build-up."""
    table = DECOMP.get(system["id"], {})
    out = []
    for ln in system["lines"]:
        out.append(ln)
        parts = table.get(ln["id"])
        if not parts:
            continue
        lo, hi = ln["cost"]
        total = sum(p[1] for p in parts)
        for n, (name, share, prof, src, cands, kind) in enumerate(parts, 1):
            f = share / total
            k = kind or ln["kind"]
            levers = [x for x in ln["levers"] if x != "reuse"] if ln["levers"] else None
            child = make_line(
                f"{ln['id']}.{n}", ln["id"], name, k, round(lo * f, 3), round(hi * f, 3), src or ln["source_today"],
                cands if cands is not None else ln["candidates"], levers=levers,
                basis=f"{round(f * 100)}% of the parent line by typical share of cost; EV analysis.",
                sources=[TP_REF] if "(TP-" in name else [], spread=ln.get("spread", False))
            child["build"] = _build(prof)
            out.append(child)
        ln.pop("build", None)
    system["lines"] = out
    parents = {x["parent"] for x in out}
    for x in out:
        if x["id"] not in parents and "build" not in x:
            x["build"] = _build(_profile_for(x))
    return system
