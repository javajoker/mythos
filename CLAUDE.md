# Mythos — project instructions

Mythos tests ancient texts as possible records of real observations using reproducible, auditable methods. The primary sub-project is the Shanhaijing 《山海經》.

## Framework v4 and initiator decisions (2026-10-21)

- **Period**: 4000–1000 BCE.
- **Competing hypotheses**: no real-world correspondence is a preset answer. Use masked candidates, rivals and evidence.
- **Scale**: evaluate 0.35–0.42 km/li as a range with sensitivity analysis, never a fixed 0.400 conversion.
- **Sections**: model each section independently. Cross-section links need textual or accepted relational evidence; summed li is not automatically geographic span.
- **Observer origin and anchors**: provisional candidates may seed the search as `initialization` anchors, with no evidential priority. Calibrate or replace them iteratively; only mutually confirmed landmarks become the consensus observer origin. Do not hardcode a conflated city datum.
- **v1 geography constraint**: Books 1–5 are the only source of `active` `MTN/WAT/LND` nodes. Books 6–18 reuse those nodes where justified; unresolved geographic mentions create `status: "pending_anchor"` placeholder nodes (validated by `kg_validate.py`) and go to LLM adjudication; code must never select a mapping.

## Foundational judgment logic for every corpus and agent

- **Static shape first**: compare outlines, relative positions, connections, enclosure, containment, branching and distribution before dynamic narratives. Preserve `出/入/注` in the text graph, but candidate comparison may use undirected `connected_to`; modern flow direction is not a standalone veto.
- **No causal inversion**: later names, commentary, boundaries and modern classifications cannot explain the earlier text's formation. Modern remains are comparison objects, not rules for how ancient observers had to write.
- **Ancient general semantics**: allow observer substitution and category generalisation symmetrically. Do not reject candidates through narrow modern taxonomy; sand dunes and built platforms may share the outlook of a mountain.
- **Cultural and historical discontinuity**: missing transmission chains are unknown, not evidence for or against a correspondence. Do not invent contacts, routes or motives.
- **Required order**: source evidence → static shape and physical features → ancient general semantics → period candidates → symmetric fit/contradictions → confidence and unknowns. Dynamic flow, later names and transmission mechanisms must not bypass this order.

## Required iterative pipeline

1. Establish the working text with stable entry IDs and reading status.
2. Extract entities, mentions, name semantics and textual relations.
3. Produce geographic semantic-fit attributes from masked competing candidates.
4. Assemble and validate the initial knowledge graph.
5. Complete the Five Mountain Classics draft without forcing a mapping where evidence is insufficient.
6. Supplement associative and deductive attributes in the graph.
7. Complete Books 6–18, then update the graph with later entities, reuse and anchoring relations.
8. Resolve semantic conflicts and merge/split through LLM decisions; update only the affected graph records and draft entries.
9. Iterate steps 1–8 as needed, then run completeness, sensitivity and independent red-team review before delivery and maps.

The authoritative details are `docs/research-framework.md` and `projects/shanhaijing/docs/methodology-spec.md`. Do not create a competing pipeline in another document.

## Research rules

- **Text first**: quotations are verbatim and carry entry IDs. Commentary and modern editorial claims never enter source-text evidence.
- **Layered assertions**: separate `textual`, `semantic_fit`, `associative` and `deductive` attributes; use `stated/proposed/accepted/contested/rejected` honestly.
- **Extensible ontology**: use `TYPE:SHJ-BB-S-EEE#n` node IDs and register predicates by entity type in `projects/shanhaijing/data/kg-ontology.json`.
- **LLM-only semantics**: all entity/relation interpretation, candidate generation, mapping, merge/split and conflict adjudication are performed by LLM. Code only preserves memory, expands LLM-authored structure, validates references and counts coverage. It must not perform semantic processing.
- **Name-evidence ban (§3.9)**: Modern names, post-window literary toponyms (e.g., *Yugong*, *Erya*, *Zhouli*, *Chuci*), folk names, and phonetic matches are NEVER locating evidence. Use strictly: static shape & hydrological topology + strict per-leg text bearings (`±22.5°` via `audit_bearings.py`) + 4000–1000 BCE physical/ecological/human traits.
- **Whole-scroll packages, true mileage & Single Source of Truth (F-0026 / F-0027)**: Every MTN/WAT/LND node receives an LLM-reviewed real-world candidate with verifiable 4000–1000 BCE historical states (`living/changed_course/diminished/marsh/ruin/gone/unknown`; post-1000 BCE strata tagged `later_stratum`/`out_of_window_reference`) and ≥1 tested rival (else capped `low`). Formal coordinates for all 26/26 Mountain Classic chains live exclusively in `specs/<slug>-map.json` `fit_coords` (Single Source of Truth driving SVGs, overview maps, `audit_bearings.py --strict-b`, and the Web App — never maintain parallel sidecar coordinate files). Every leg must honor recorded `li` mileage against real geography + Holocene evolution (no uniform compression); if true-mileage expansion enters the sea, test north/south mountain spines and opposite-direction start offsets. Always sync `WAT`/`LND`, `draft-v2/`, and `webapp/data/timelapse.json` alongside `MTN` updates. Never hallucinate paleochannels, reverse real paleoriver flows, invert Mid-Holocene snowlines (§3.6), or smuggle post-window species/technologies into the window.
- **Referent distinctions**: names sharing a root are not automatically one object. Specific hills, ranges, hollows and named neighbours need separate `reference.scope`; hydrological names may denote segments, branches, vanished parts or alternatives. Linked configurations remain hypotheses until every component is reviewed.
- **No generated prose by scripts**: interpretation and reasoning are produced by LLM, not Python templates. Python may generate deterministic data products and verify counts.
- **Coverage is not correctness**: every entry and mention must be accounted for, but unresolved items remain explicit.
- **Language policy (`docs/conventions.md` §1)**: Top-level and shared Mythos docs are bilingual with **English as primary** (`*.en.md` + `*.zh-Hant.md`, English-first in bilingual files). Each book sub-project (`projects/<corpus>/`) uses the **source language of that ancient text** (e.g., Traditional Chinese for `projects/shanhaijing/`). Code, JSON/JSONL keys, agent/skill names & frontmatter, and git commit messages remain English.
- **Reproducibility**: standard-library Python 3.9+, run from the repository root with `python3 -I`; preserve source manifests and judgment hashes.
- Commit each finished task. Keep one concern per commit and run the relevant validation before committing.

## Current state (updated 2026-12-13)

- **Text layer**: 3 witnesses collated, `working-text.jsonl` (872 rows: 869 base + 3 witness-only; `unreviewed` base readings permitted for `proposed_pending_review` hypotheses), 448 stations, 26 sub-classic profiles.
- **Era World Base (`projects/shanhaijing/data/era/`)**: Upgraded to 4000–1000 BCE schema (`from/to/state/source`, 0 undefined region codes; `waters-era` 308, `fauna-era` 158, `cultures-era` 63, `sites` 24, `palaeo-coast.json` 9 Holocene features, offline realistic basemap `world-basemap-ne.json` with 328 land polygons incl. Zhoushan Archipelago & 367 rivers).
- **Adaptation, Audits & KG v1**: All 26 Mountain Classic sub-packages + 13 Framework Book packages unified onto Single Source of Truth (`specs/<slug>-map.json` `fit_coords`, **26/26 semantic chains**, `audit_bearings.py --strict-b` A/B layers 0 violations), with `F-0025` (17-chain bearing audit), `F-0026` (full domain metadata audit), and `F-0027` (true-mileage onshore re-anchoring of `nanci3` & Zhongshan 12 chains) closed (41 research dossiers). KG v1 = **4,348 nodes / 4,620 mentions / 1,316 edges / 13,257 attributes**.
- **Deliverables & Webapp**: `deliverables/draft-v1/` (18 books), `deliverables/draft-v2/` (18 vernacular books, 114 unique images, 0 broken/orphan links), 46 offline realistic SVG maps (SHA256-synced to `webapp/maps/`), `projects/shanhaijing/webapp/` (150× zoom, sub-chain focus/isolate, KG 18-book shards, timelapse 18 waters / 8 fauna, Top 12 founder review pack). All mappings remain `proposed_pending_review` pending initiator final confirmation.
- **Regression command**: `python3 tools/shj/check_all.py --with-webapp` (already runs `audit_bearings.py --strict-b` internally along with full KG assembly, ontology validation, 46 SVG renders, `draft-v1` rebuild, Web App export, and `webapp/check_refs.py`).

## Layout

- `MEMORY.md`: current verified status and next actions, not a repository of conclusions.
- `.claude/`: corpus-agnostic shared agents (6) & skills (8). Corpus-specific agents & skills live under `projects/<corpus>/.claude/` (e.g., `projects/shanhaijing/.claude/` holds 3 SHJ agents & 4 SHJ skills).
- `docs/`: common framework, conventions, architecture, roadmap, decision record, [2026-12 audit report](docs/audit-report-2026-12.en.md) ([繁中](docs/audit-report-2026-12.zh-Hant.md)), and [project guidance plan](docs/project-plan.en.md) ([繁中](docs/project-plan.zh-Hant.md)) (Phase 0–4).
- `reference/<corpus>/`: source snapshots, manifest, entries and clean reading text.
- `projects/<corpus>/docs/`: corpus specification, data model, tasks (incl. merged delivery checklist) and review logs.
- `projects/<corpus>/data/`: era base, ontology and derived text/era/KG records.
- `projects/<corpus>/deliverables/`: draft versions (`draft-v1/` structured, `draft-v2/` vernacular illustrated).
- `projects/<corpus>/findings/`: findings and LLM conflict-resolution log.
- `tools/<corpus>/`: standard-library text, KG, map, audit, and export tools (26 active `.py` scripts for SHJ).
