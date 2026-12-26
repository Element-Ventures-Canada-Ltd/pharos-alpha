Handling: Unclassified — working

# TP-MLV-REF: reference turbopump for a medium-lift vehicle (design reference)

A company-neutral, notional parts list of a gas-generator turbopump at medium-lift scale, the sister of SAT-LEO-REF. It makes the turbopump supply chain legible part by part for the PHAROS Alpha workspace. It is not platform code and not a design.

Status: parts list **Built** (v0.2.2: v0.2.1 numbering of record plus TP-770 to TP-790). Drawing set rev C **Built** (public draft, 11 November 2026, self-contained). Not reviewed (open item OI-01); not released.

**Basis:** architecture after NASA SP-8107, *Turbopump Systems for Liquid Rocket Engines* (1974); NASA TM-1998-207922 and AIAA 2000-3898 (Fastrac / MC-1); and a public launch-vehicle payload user's guide (cited by name on the drawing). All public; no design data taken from them.

## What is here

| File | What it is |
|---|---|
| `tp-mlv-ref-drawing-set.html` | Rev C, self-contained page (fonts embedded, no outside calls). Sheet 1 general arrangement, sheet 2 functional block schematic with the turbopump boundary; engine-supplied items (gas-generator valves, injector, chamber, igniter, start system) shown outside it for context |
| `tp-mlv-ref-viewer.html` | Animated 3D exploded view (take apart, play, cut-away, zoom, rotate, critical parts named). Self-contained: three.js r128 and OrbitControls are inlined (MIT, `LICENSE-three.txt`); no outside calls. Public critical marks only, no supply status |
| `tp-mlv-ref-parts.json` | 53 lines: number, name, family, kind, change against the 5 kN heritage list, plain-language function, material class |
| `CLASH-CHECK.md` | Part-number clash check against the master list, 10 Nov 2026, and how each clash was resolved |
| `check_parts.py` | Repeats the clash check and confirms no off-GitHub field is present. Run: `python3 docs/design/reference-models/tp-mlv-ref/check_parts.py` |

## What is deliberately left out

- **Supply status, its basis, critical marks and their reasons.** A client copy exists; it stays outside this repository (decision record 0007; owner ruling of 8 November 2026). This folder is a pointer only; the custodian is the repository owner.
- **Manufacturing routes, dimensions, performance figures and test data.** None are carried.
- **The exploded-view viewer, client copies and launch films.** Held outside this repository; client copies only for the Canadian-controlled host (ledger O17).

## How the workspace should use it

As for SAT-LEO-REF: a "Reference drawing" link in the object inspector, keyed on the TP number. The design chat edits the workspace page; the build chat runs the bridge-contract tests before it merges.

## Before any release outside Element Ventures

Counsel's view on export-control entries for rocket propulsion components, the public-release scrub, and review by a qualified turbomachinery engineer.

---
© 2026 Element Ventures (Canada) Ltd. All rights reserved. Internal working document; illustrative reference from public sources; not engineering data, and not legal, procurement or investment advice.
