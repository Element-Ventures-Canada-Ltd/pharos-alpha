Handling: Unclassified — public

# PHAROS Open: system architecture

| | |
|---|---|
| Version | 2.0, 18 December 2026 (replaces 1.0 of the same day) |
| Owner | Element Ventures (Canada) Ltd. |
| Contract | `pharos-open/1.0` (registry data contract) |
| Status words | **Built** (in this repository and tested), **In build** (partly here), **Planned** (designed, not built). Each is as at the date above. |
| Use | Living source for the architecture chapter of the Canada Space Supply Chain Assessment. The report quotes this file and keeps no copy of its own. |

## 1. What the system is for

PHAROS is decision infrastructure for the dual-use defence industrial base. It holds one ontology of the organisations, programmes, parts, people in office, capital and policies that a capability depends on, and it lets a person ask a question of that ontology and see the evidence behind every answer. Space is the first instance: the Canada Space Supply Chain Control Tower.

The design goal is better human judgment, not automated decisions. Five principles follow from it, and each one is enforced in code or in CI:

1. **One ontology, many questions.** Missions, playbooks and stress tests sit on top of the registry and never fork it. A new question never needs a new data model.
2. **Legible evidence.** Every record and every reading carries its layer, evidence grade, as-at date and sources. A reader can measure it, challenge it and learn from it. The as-at date names the moment a judgment describes; it is not an age stamp.
3. **Deterministic reasoning.** Every derived reading (Build/Partner/Buy, Annex B tags, tier flags, stress results) is a pure function of the registry and the user's stated choices. The same inputs always give the same answer, and each answer states its rule.
4. **People accept records; machines propose them.** Feeds, scans and outside agents write proposals. Nothing enters the registry without a person accepting it.
5. **Sovereign by construction.** There is no runtime dependency, no network call and no third-party service in the open tier. It runs from a folder, from any static host, or inside a Canadian-controlled enclave.

## 2. System context

```mermaid
flowchart LR
  subgraph Users
    U1[Defence buyer<br/>3 CSD, DND, DIA]
    U2[Science and technology<br/>DRDC]
    U3[Industry<br/>launch companies, primes,<br/>Rocks to Rockets 50]
    U4[Analysts<br/>EV and partners]
  end
  subgraph Sources
    S1[Public registers and filings<br/>GLEIF, corporate registers]
    S2[Government releases<br/>DND, DIA, CSA, ISED, Budget]
    S3[Trade data<br/>Atlas CC0, CEPII BACI]
    S4[EV analysis<br/>readings, risk cards, models]
  end
  P[(PHAROS Open<br/>registry + workspace)]
  H[Private seats<br/>on a Canadian-controlled host]
  S1 & S2 & S3 & S4 -->|proposals, person accepts| P
  P --> U1 & U2 & U3 & U4
  P -->|same contract, read-only| H
```

## 3. Containers

```mermaid
flowchart TB
  subgraph Ingest["Ingest (In build)"]
    I1[import_sources.py<br/>maps each source to the contract]
    I2[Ratchet feeds<br/>scheduled register sweeps: Planned]
    I3[Agent-to-agent proposals: Planned]
  end
  subgraph Store["Registry (Built)"]
    R[(data/control-tower/*.yaml<br/>objects, links, layers, evidence, sources)]
    G[Guards<br/>check_public_data.py, tests]
  end
  subgraph Compile["Compile (Built)"]
    B[build_bundle.py<br/>deterministic, sorted, escaped]
  end
  subgraph Client["Workspace (Built)"]
    W1[app.js<br/>state, views, reasoning rules]
    W2[viz.js<br/>galaxy and graph engines]
    W3[Browser storage<br/>notes, playbooks, choices]
  end
  I1 --> R
  I2 -.-> I1
  I3 -.-> I1
  R --> G
  R --> B --> W1
  W2 --- W1
  W1 <--> W3
```

| Container | Status | Responsibility | Technology | Interface |
|---|---|---|---|---|
| Ingest | In build | Map each source into the contract, drop held material, stamp provenance | Python 3, PyYAML | `tools/control_tower/import_sources.py` (source paths as arguments) |
| Registry | Built | System of record for the open tier | JSON inside YAML files in git | `pharos-open/1.0` |
| Guards | Built | Refuse a record that breaks the content rules before it merges | Python, CI | `tools/check_public_data.py`, `tests/` |
| Compiler | Built | Produce one immutable bundle for the client | Python | `tools/control_tower/build_bundle.py [--check]` |
| Workspace | Built | Views, reasoning rules, user state | Plain JavaScript, no dependencies | `ui/control-tower/index.html` |
| Seat host | Planned for the open tier | Serve the bundle and private seats from Canadian-controlled infrastructure | Static host | Same bundle; private layers added server-side |

Today the registry holds **1,320 objects and 2,200 links across 25 object types and 23 link kinds** (1,097 public record, 168 EV analysis, 55 modelled).

## 4. Ontology

### 4.1 Primitives

| Word | Meaning here | Example |
|---|---|---|
| Object | One thing in the world the registry tracks | Canadian Armed Forces; turbopump; ESCP-P |
| Object type | The kind of thing, which sets its properties | organisation, government, programme, mission_area, input, subsystem, bottleneck, milestone, fund, policy |
| Property | A fact about an object, with its own date and source | jurisdiction of ownership and control |
| Link | A typed, directed relationship between two objects | supplies, owns, funds, serves_mission_area, risk_for |
| Layer | Whose statement it is | public record; EV analysis; modelled |
| Evidence grade | How well it is supported | confirmed, reported, inferred, speculative, unrated |
| Reading | A derived judgment about an object, with the rule or analyst behind it | Build/Partner/Buy; Annex B category tags |
| Action | A change to the registry, made by a person and recorded in git | add, correct, accept a proposal |
| Module | Object types, data and views for one mission, plugged into the lattice | launch turbopump; ESCP-P; workforce |
| Playbook | Saved questions that open views with filters | government buyer; launch company |

### 4.2 Invariants (tested in CI)

- Every object has a unique `id`, a `type`, a `layer`, an `evidence` grade and an `as_of` date.
- Every `sources[].url` is `https://`. A record with no source reads "To verify" in the workspace.
- Every link resolves to two objects that exist.
- No record carries design, process, test or performance data, and no record carries a field on the forbidden list.
- Every data file starts with its handling line and sits beside a `provenance.yaml`.
- The checked-in bundle equals a fresh compile of the data, byte for byte.

### 4.3 Contract versioning

`pharos-open/1.0` follows semantic versioning. A new object type, link kind or optional property is a minor change, and old clients ignore it. Renaming or removing a field, or changing its meaning, is a major change: it ships as `pharos-open/2.0` with a migration in `import_sources.py` and a compatibility note in this file.

## 5. Evidence model

Every statement answers four questions: **whose is it** (layer), **how strong is it** (grade), **when does it describe** (as-at date) and **where did it come from** (sources). Readings add a fifth: **by what rule**. The workspace shows all five beside the record, so a disagreement becomes a question about evidence rather than opinion.

| Layer | Meaning | Who may write it |
|---|---|---|
| Public record | Stated in a public source | Ingest, accepted by a person |
| EV analysis | Element Ventures' judgment, labelled as such, with a right of correction | An EV analyst |
| Modelled | Scenario values (tier S) from a stated model | A model run, accepted by a person |

Anyone named in the registry may ask for a record to be corrected through an issue on this repository.

## 6. Reasoning engines

All engines are pure, deterministic functions in the client. Each states its basis in the output panel.

| Engine | Input | Rule | Output | Known limits |
|---|---|---|---|---|
| Build/Partner/Buy reading | Object, its control, its suppliers | An analyst reading wins. Otherwise: control in Canada = Build; in a middle-power partner = Partner; elsewhere = Buy; unknown = Not determined. Parts and inputs take the best source on record; none = Gap. | Reading and basis string | About three quarters of organisations have no determined control yet, so most read "Not determined". |
| Annex B tags | Object, control, links | Foreign control = 1; US control = 10; EV risk cards = 2 and 10; one or no supplier = 3; workforce = 8; funding = 12; government and policy = 2 | Category tags with reasons, against the 13 categories of DND RFI W6381-26-0024 Annex B | Rule tags are a starting point for an analyst, not a finding. |
| Dependency walk | Target object | Breadth-first upstream over supplies, input_to and funds, four tiers | Radial graph and dated flags (US or concern control, single source, no supplier, thin evidence) | Only as deep as the links on record. |
| Stress test | Asker, target year, content, US limit, step choices | Content = sum of value shares sourced in Canada; late = Build step ready after the target; US within the asker's limit | Pass or fail per test and per step | Value shares and ready years are EV analysis. |
| Time graph | Step choices and years | As the stress test, plus value at risk = share of value late, US or gap | Live readout and graph | Opex not yet sized; Partner and Buy years are an assumption the user can move. |

## 7. Workspace

The foundation is the bill of materials. Every good and every service in a system is one line: what it is part of, a should-cost range with its basis and sources, where it can be sourced today (Canada, a middle-power partner, the United States, the global market, or no source yet), public-capability candidates from the registry, and the cost-down levers that apply. Lines are generated by `tools/control_tower/bom_build.py` into `data/control-tower/bom_systems.yaml`; ranges anchored on a public figure cite it, and allocations below an anchor are EV analysis.

Layout:

- **Top bar:** the system you work on (MLV, ESCP-P, NordSpace Tundra, NordSpace Wayfinder, Ecosystem), search, and layer switches.
- **Left navigator:** the system's structure. For a vehicle or programme this is the parts tree; for the ecosystem it is the list of object types.
- **Centre:** one canvas with lenses as tabs.
- **Right inspector:** whatever is selected, with its cost, gap, levers, candidates, sources and notes.

The cost-down engine (in `ui/control-tower/bom.js`) works top down and bottom up at once:

1. A target price is split across lines in proportion to their planning midpoints.
2. Each line's cost now is its midpoint, times a production-rate factor (85% learning per doubling for goods; fixed costs spread over flights), times one minus the midpoint effect of every lever pulled on it or on any parent.
3. Make in Canada moves a line to Canadian control. Canadian content is the value share of lines sourced in Canada, not a count of companies.

| System | Lens | Purpose | Rendering |
|---|---|---|---|
| MLV, ESCP-P, Tundra, Wayfinder | Cost map | Every line as a block sized by cost now, coloured by where it is sourced | SVG squarified treemap |
| | Cost-down | Bridge from planning midpoint to now by lever, against target and benchmarks; every line against its share of target | SVG bridge and dot plot |
| | Canadian content | Value share by source against 75%; lines to move, ranked by value | SVG strip and list |
| | Suppliers | Parts to candidate organisations, coloured by control | SVG bipartite graph |
| MLV, Tundra | Benchmarks | Price per kg to low Earth orbit for global launchers against this vehicle now and at target price | SVG log-scale dot plot |
| MLV | Time graph, Stress test | The plan as nodes over time; the question set by who is asking | SVG and DOM |
| Ecosystem | Galaxy | The whole ontology as a product-space map | Canvas, force layout |
| | Dependencies | Tiers 1 to 4 upstream of any target | SVG radial tree |
| | Mandate | 3 CSD mission areas on sense, decide, act; stakeholder field | SVG |
| | RFI coverage | DND RFI W6381-26-0024: Annex A coverage outside, Annex B categories inside | SVG wheel |
| | Registry, Trade, Workforce, Alpha, Playbooks, Method | Supporting views | DOM and SVG |

No view opens with a headline sentence or counter tiles; the lens names the view and the visual carries the content.

State lives in the URL hash (system, lens and selected record) and in browser storage (notes, playbooks, choices). Nothing a user does in the browser changes the registry. In testing on a laptop the galaxy settles within a few seconds, and it honours the reduced-motion setting by laying out in one pass.

## 8. Security and trust

| Threat | Control | Where |
|---|---|---|
| Script injection through a record | All data is written with `textContent` or as SVG text; no `innerHTML` or `eval` | `app.js`, `viz.js`; tested |
| A record closing the script tag of the bundle | The compiler escapes `</` | `build_bundle.py` |
| Hostile links | Only `https://` links render | `safeUrl` in `app.js`; tested |
| Formula injection in CSV export | Cells starting `= + - @` are prefixed | `csvCell`; tested |
| Data leaving the browser | Content security policy with `connect-src 'none'`; no third-party scripts, fonts or images | `index.html`; tested |
| Supply-chain compromise | Zero runtime dependencies; one build dependency (PyYAML) | Repository |
| Poisoned or wrong records | Proposals only; a person accepts each record; right of correction | Ingest; governance |
| Restricted names or controlled data | CI guard with a restricted-terms list held as a repository secret; forbidden-field list; held-material filter at import | `check_public_data.py`; `import_sources.py` |

## 9. The open boundary

The open tier publishes every public record and EV's own analysis, each labelled. It holds back only what law or licence forbids: export-controlled technical data, pre-filing patent material, privileged legal drafts, personal contact details, and licensed data whose terms bar redistribution (for example OEC figures, which are linked, not copied). EV's private methods are not part of this repository.

## 10. Build, test and release

```bash
pip install pyyaml
python3 tools/control_tower/import_sources.py …   # only when sources change
python3 tools/control_tower/build_bundle.py        # write the bundle
python3 tools/check_public_data.py                  # content guard
python3 -m unittest discover -s tests               # invariants, bundle up to date, security checks
```

CI runs the guard and the tests on every pull request; data and guard paths need the owner's approval. The bundle compile is deterministic (sorted keys, fixed separators), so `--check` gives the same answer on any machine.

## 11. Deployment and sovereignty path

| Stage | Status | What changes |
|---|---|---|
| Static open tier | Built | Open `ui/control-tower/index.html` from a folder or any static host |
| Private seats on a Canadian-controlled host | Built for earlier PHAROS seats; Planned for this workspace | Same bundle contract; private layers added on the host, never in git |
| Read-only API | Planned | `GET /objects`, `/links`, `/readings` over the same contract, published with an OpenAPI file |
| Graph store, bitemporal | Planned | Past about 10,000 objects, move from files to a graph store that records valid time and recorded time; the contract stays the same |
| Federated nodes | Planned | Each organisation runs its own node and shares proposals and readings, not raw data; models learn across nodes without pooling data (federated learning) |

## 12. Adding a module

A module must provide: its object types and links (reusing existing ones where they fit); its data files under `data/control-tower/` with the handling line and full provenance; an entry in `modules.yaml` with a dated status and its views; and tests that its records resolve and its views exist. A module may add views and readings; it may not change another module's records or the core contract.

## 13. Known limitations (as at 18 Dec 2026)

1. Ownership and control is determined for about a quarter of organisations; the rest read "Not determined".
2. Opex is not yet sized anywhere in the registry.
3. Feeds are not continuous: there are no live alerts yet.
4. The open tier has no sign-in; private seats carry access control on the host.
5. Readings are rules plus a small number of analyst readings; they are not yet scored against outcomes (the Ratchet's learning loop is Planned).

## 14. Where things live

| What | Where |
|---|---|
| This document | `docs/ARCHITECTURE-PHAROS-OPEN.md` |
| Data | `data/control-tower/` |
| Workspace | `ui/control-tower/` (open `index.html`) |
| Reference turbopump views | `ui/reference/tp-mlv-ref/` |
| Ingest and compile | `tools/control_tower/` |
| Guards and tests | `tools/check_public_data.py`, `tests/` |

© 2026 Element Ventures (Canada) Ltd. Code under Apache-2.0; data as stated per record. Not a determination.

### 7.1 The answer is already in the product

Each system carries a `recommendation` in `bom_systems.yaml`: a target, a production rate, a lever path and the reasoning. The inspector shows it first, and "Apply PHAROS recommendation" sets the bill of materials to it, so a user starts from PHAROS's call and argues with it line by line instead of asking for a model to be run. Calls as at 19 December 2026: MLV C$65M a flight at 8 a year (a 2033 to 2036 Falcon 9-size vehicle); ESCP-P centred on the medium Earth orbit launch inside C$5B; NordSpace Tundra C$9M a flight at 8 a year (the vehicle that can fly by 2030); NordSpace Wayfinder C$3M a satellite at 4 a year, flown on Tundra.

### 7.2 Part-level build-up

`tools/control_tower/bom_parts.py` breaks each subsystem line into its parts, feedstock, labour, test and services: the MLV goes from 47 to 173 lines (132 costed parts and services; the turbopump uses the 33 live part numbers of the public TP-MLV-REF list), ESCP-P to 32, Tundra to 49. Children take a share of the parent's should-cost range, so subsystem totals stay anchored on the cited public figures. Every leaf carries a cost build-up (bought in, labour, test and quality, overhead and margin) from a named profile (printed, machined, fabricated, composite, valve, electronic, software, feedstock, service, consumable, insurance), shown in the inspector and summed for any parent. The cost map nests parts inside their subsystem.
