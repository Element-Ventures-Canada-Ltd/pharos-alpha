Handling: Unclassified — public

# PHAROS Open: architecture

Version 1.0, 18 Dec 2026. This is the living source for the architecture chapter of the Canada Space Supply Chain Assessment report: the report quotes this file and does not keep its own copy.

## In one paragraph

PHAROS (the lighthouse) is the optics: it looks across one registry and shows the constellations in it. The registry is a lattice of typed objects joined by typed links. Every object says which layer it is in (public record, EV analysis or modelled), how good its evidence is, when it was true and where it came from. Missions such as the rocket turbopump, ESCP-P and workforce training are modules that plug into the lattice; none of them changes it. Playbooks are saved questions that open the views; they are use cases, not lock-in. The reference turbopump (TP-MLV-REF, Merlin 1D class, company-neutral public draft) ships as an animated 3D exploded view and a schematic drawing set under ui/reference/tp-mlv-ref/, linked from the Brief and Stress test views.

## The vocabulary (ontology primitives)

| Word | Meaning here | Example |
|---|---|---|
| Object | One thing in the world the registry tracks | Canadian Armed Forces; Turbopump; ESCP-P |
| Object type | The kind of thing, which sets its properties | organisation, government, programme, input, subsystem, milestone, fund, agreement, objective |
| Property | A fact about an object, with its own date and source | jurisdiction of ownership and control; as-of date |
| Link | A typed relationship between two objects, with a direction | supplies, owns, funds, member, party, payload_for |
| Layer | Whose statement it is | public record; EV analysis (Element Ventures' judgment); modelled (tier S assumptions) |
| Evidence grade | How well it is supported | confirmed, reported, inferred, speculative, unrated |
| Action | A change to the registry, made by a person and recorded | add a record, correct a record, accept a Ratchet proposal |
| Module | A bundle of object types, data and views for one mission | Workforce training and simulation |
| Playbook | Saved questions, each opening a view with a filter | Government buyer; Launch company; 2030 stress test |
| View | A way of looking at the same objects | Galaxy, Registry, Gantt, Control, Chain, Ratchet, Trade, Workforce, Stress test, Alpha |

## Layers of the system

```
 Sources (public registers, filings, GLEIF, Atlas, BACI, EV analysis)
        │  import (tools/control_tower/import_sources.py) ─ a person accepts every new record
        ▼
 Registry lattice  data/control-tower/registry.yaml   contract pharos-open/1.0
        │  objects · links · layers · evidence · sources · dates
        ▼
 Modules           data/control-tower/modules.yaml    each adds data and views, never edits the core
        │
        ▼
 Bundle            tools/control_tower/build_bundle.py → ui/control-tower/data.js  (checked in CI)
        │
        ▼
 Workspace         ui/control-tower/  top bar (playbook, search, layers) · left rail (views)
                                       · centre canvas (sandbox) · right rail (output, evidence, notes, work set)
```

## Rules the code enforces

1. Legible evidence: every record carries layer, evidence grade, the date it holds as at, and sources, so a reader can measure it, evaluate it and learn from it; a missing source reads "To verify". The as-at date is not an age stamp: it tells the reader which moment the judgment describes, so a later record can improve on it.
2. Mapping only: no design, process, test or performance data (tests/test_control_tower.py and tools/check_public_data.py).
3. Jurisdiction of ownership and control, never residency.
4. Hostile reviewer: the page writes data only as text, keeps only https links, guards CSV export against formula injection, and makes no network calls (its content security policy forbids them).
5. Nothing a user does in the browser changes the registry: notes, playbooks, stress-test choices and alpha inputs stay in that browser until exported.

## How the registry grows: the Ratchet

The Ratchet scan (Ratchet view) walks the lattice upstream from any target, tier 1 to tier 4, and writes dated flags: single sources, control outside Canada and its middle-power partners, undetermined control and thin evidence. A scheduled sweep of public registers (GLEIF and national company registers) proposes new entities and ownership links as a proposals file. A person accepts each one before import_sources.py adds it. The Ratchet then scores each dated flag against what happens next, so the system learns which signals come first. The scorer is fixed by the owner; the Ratchet never writes records itself.

Agent-to-agent feeds follow the same path: an outside agent or API offers records as proposals with their sources, and nothing enters the lattice without that review.

## What a module must provide

- Its object types and links, using existing types where they fit.
- Its data file(s) under data/control-tower/, marked Handling: Unclassified — public, every record with layer, evidence, date and sources.
- An entry in modules.yaml: name, dated status (Built, In build, Planned), what it adds, its views.
- Tests: that its records resolve and its views exist.

## Where this lives

| What | Where |
|---|---|
| Architecture (this file) | pharos-alpha/docs/ARCHITECTURE-PHAROS-OPEN.md |
| Data | pharos-alpha/data/control-tower/ |
| Workspace | pharos-alpha/ui/control-tower/ (open index.html) |
| Import and bundle tools | pharos-alpha/tools/control_tower/ |
| Report chapter | generated from this file when the assessment report is built |

© 2026 Element Ventures (Canada) Ltd. Code under Apache-2.0; data as stated per record. Not a determination.
