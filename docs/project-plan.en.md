# Mythos Project Guidance & Execution Plan (v4.1 → v5.0)

> **English (Primary)** | [繁體中文](project-plan.zh-Hant.md)
> Created: 2026-12-13 · Status: **Planned — awaiting initiator phase-by-phase go-ahead (execution not yet started)**
> Coordinated with: [Roadmap](roadmap.md) · [2026-12 Audit Report](audit-report-2026-12.en.md) · [SHJ Founder Priority Review](../projects/shanhaijing/review/founder-priority-review.md)

---

## Baseline State (as of 2026-12-13)

- **Shanhaijing (`projects/shanhaijing/`) v4.1 delivered**: All 18 books adapted (26 mountain chains + 13 framework books), KG v1 (**4,348 nodes / 1,316 edges / 13,257 attributes**), **26/26 chains unified onto a Single Source of Truth (`specs/*-map.json` `fit_coords`)**, 46 offline realistic Natural Earth 50m SVGs (including Zhoushan Archipelago and key Central/South China rivers), 41 audit & red-team dossiers (`F-0025`/`F-0026`/`F-0027`), offline interactive Web App (150× zoom, sub-chain isolation, 18-book KG shards, timelapse), illustrated vernacular books (`draft-v2`, 114 local images), and 9 Agent / 12 Skill governance files aligned.
- **Language Policy** (see [conventions.md](conventions.md)): Top-level and shared Mythos documentation is **bilingual with English as primary** (`*.en.md` + `*.zh-Hant.md`). Each book sub-project (`projects/<corpus>/`) uses the **source language of that ancient text** (e.g., Traditional Chinese for `projects/shanhaijing/`).
- **Next-stage objective**: Evolve Mythos from a single-corpus initial hypothesis repository (all `proposed_pending_review`) into an **initiator-adjudicated, scientifically gated, multi-hypothesis visual platform capable of cross-corpus triangulation**.

---

## Phase Overview & Progress Tracker

| Phase | Focus | Key Deliverables | Est. Effort | Status |
|---|---|---|---|---|
| **Phase 0** | Founder Adjudication Closure | Initiator rulings on Top 12 + `M-01..M-09` persisted to `review-decisions.jsonl` + key textual variants reviewed | 1–2 weeks | ⬜ Pending |
| **Phase 1** | Scientific Datasets & Automated Audit Gates | DEM/HydroSHEDS, Holocene sea-level GIS, PBDB/Neotoma, USGS MRDS, p3k14c + `audit_hydrology.py` & `audit_biogeography.py` | 2–3 weeks | ⬜ Pending |
| **Phase 2** | Web App Multi-Hypothesis Comparison & Terrain | Macro Rival Switcher, offline elevation contours / mineral / site layers, static deployment & book export | 1–2 weeks | ⬜ Pending |
| **Phase 3** | Second Ancient Corpus & Cross-Text Triangulation | Onboard a second 4000–1000 BCE corpus (Oracle Bones / Mesopotamia / Egypt) in its native academic language & overlay on shared map | 3–4 weeks | ⬜ Pending |
| **Phase 4** | Continuous Governance & v1.0 Public Release | Triple-gate CI (`bearings` + `hydrology` + `biogeography`), standing `human > llm > auto` ledger, v0.5 → v0.8 → v1.0 releases | Ongoing | ⬜ Pending |

```mermaid
flowchart LR
  P0["Phase 0: Founder Adjudication (1-2w)"] --> P1["Phase 1: Scientific DB & Auto-Audits (2-3w)"]
  P1 --> P2["Phase 2: Web App Rival Compare & Terrain (1-2w)"]
  P2 --> P3["Phase 3: Second Corpus Triangulation (3-4w)"]
  P3 --> P4["Phase 4: Public Release & Governance"]
```

> **Sequencing Principle**: Prioritize **Phase 0 (macro anchor rulings)** before heavy downstream work (or run Phase 0 human review in parallel with Phase 1.1 offline elevation/hydrology tooling) so downstream layers are not built on unsettled macro hypotheses (`M-01..M-09`).

---

## Phase 0: Founder Adjudication Closure (1–2 Weeks)

**Goal**: Move core anchors out of `proposed_pending_review` by recording initiator rulings on Top 12 priority items (`PR-01..PR-12`) and the 9 macro rival proposals (`M-01..M-09`), and review substantive textual variants affecting bearings, mileage, or hydrology.

### Tasks
- [ ] **P0-1 Macro Anchor Decisions**: Review [founder-priority-review.md](../projects/shanhaijing/review/founder-priority-review.md) and Web App `review.html` / `adjudications.html` (`F-0007`, `F-0014`, `F-0017`, `F-0019`, `F-0025`, `F-0026`, `F-0027`), focusing on 4 high-impact crossroads:
  1. **`M-01` (West-3)**: Keep Giza–Sahara anchor (with post-window 6th-c. BCE Siwa Amun Oracle evidence retracted) or co-test/pivot to the Tarim–Kunlun northern foothill corridor?
  2. **`M-02` (East Classics)**: Keep the Americas 4-chain framework with Cuba/Florida biogeographical conflicts logged as contested, or test the East Asia coast–island-arc alternative?
  3. **`M-08` (South-2)**: Keep `F-0015` Tianmu → Zhoushan (explicitly accepting 10.5× eastern compression), or shift start westward to West Sichuan (~97°E)?
  4. **`PR-06/07/08` & `M-09`**: Confirm documented `deviations` exemptions (`dongci1`, `beici2`, `xici2`, `xici3`) and the `zhongci2/4` Qinling true-mileage vs modern Yi/Luo basin tension.
- [ ] **P0-2 Persist Rulings**: Mark decisions in Web App → export `review-actions.jsonl` → apply via:
  ```bash
  python3 tools/shj/apply_review.py review-actions.jsonl
  python3 tools/shj/check_all.py --with-webapp && python3 tools/shj/audit_bearings.py --strict-b
  ```
- [ ] **P0-3 Substantive Textual Variants**: Review high-impact variants from `data/derived/variant-classes.jsonl`, record confirmed readings in `projects/shanhaijing/ledgers/variant-overrides.jsonl`, and upgrade `working-text.jsonl` batches to `reviewed`.

### Exit Criteria
- `projects/shanhaijing/ledgers/review-decisions.jsonl` captures all Top 12 and `M-01..M-09` founder rulings.
- Any accepted macro re-anchoring completes the 5-step closure cascade into `specs/*-map.json` Single Source of Truth with full regression passing.

---

## Phase 1: Scientific Open Datasets & Automated Audit Gates (2–3 Weeks)

**Goal**: Upgrade `data/era/` from manually curated cards into an **independently sourced, offline scientific reference layer**, and automate hydrology, elevation, biogeography, and mineral checks in CI to structurally prevent `F-0026` / `F-0027`-class defects.

### Tasks
- [ ] **P1-1 Elevation & Watershed Verification (ETOPO 2022 / Copernicus DEM + HydroSHEDS / HydroBASINS)**
  - Build compact offline `data/era/elevation-grid.json` and `watersheds.json`.
  - Implement `tools/shj/audit_hydrology.py`: deterministic checks for station elevation plausibility (preventing §3.6 snowline inversion), land/island membership (zero accidental ocean stations), `waters-era.jsonl` `mouth` FK integrity, and watershed drainage consistency.
- [ ] **P1-2 Holocene Coastlines & Paleorivers (ICE-6G / PaleoMIST + Drake / Breeze GIS)**
  - Replace schematic boxes in `palaeo-coast.json` and `timelapse.json` with citable 4000 / 2500 / 1000 BCE coastlines & paleolakes (Bohai transgression, Ancient Taihu, Persian Gulf Ur/Eridu shoreline, Mega-Chad, Bodélé, Green Arabia paleorivers).
- [ ] **P1-3 Holocene Biogeography & Mineral Deposits (Neotoma / PBDB + USGS MRDS)**
  - Add `flora-era.jsonl` and `minerals-era.jsonl`; ground `fauna-era.jsonl` in dated Holocene records.
  - Implement `tools/shj/audit_biogeography.py`: deterministic cross-check of station `CRE`/`PLA`/`MIN` claims against regional Holocene native ranges and mineral belts (catching intercontinental misplacements, island absences, and post-window expansions).
- [ ] **P1-4 Globally Symmetric 4000–1000 BCE Archaeological Sites (p3k14c + ArchaeoGLOBE)**
  - Expand `data/era/sites.jsonl` from 24 to **120+ globally symmetric radiocarbon-dated sites** with subsistence and metallurgy markers for objective observer-presence and `later_stratum` dating boundaries.

### Exit Criteria
- `check_all.py` and `.github/workflows/ci.yml` enforce `audit_bearings --strict-b` + `audit_hydrology.py` + `audit_biogeography.py` with exit code `0`.

---

## Phase 2: Web App Multi-Hypothesis Comparison & Terrain Layers (1–2 Weeks)

**Goal**: Surface Phase 0 rulings and Phase 1 terrain, mineral, and site layers in the zero-backend offline Web App so researchers and readers can visually test competing hypotheses.

### Tasks
- [ ] **P2-1 Macro Rival Switcher**: Add one-click toggling/overlay on `index.html` to compare primary vs rival macro hypotheses (`M-01`, `M-02`, `M-08`, etc.) with live mileage-ratio, bearing-compliance, and attribute-fit scorecards.
- [ ] **P2-2 Offline Terrain Contours, Minerals & Archaeological Layers**: Integrate simplified DEM contours/hypsometric tints into `world-basemap-ne.json` (revealing Qinling, Songshan, Dabie, Wushan, Atlas ridges at 100×–150× zoom), plus toggleable layers for 4000–1000 BCE archaeological sites and mineral belts.
- [ ] **P2-3 Static Publishing & Book Export**: Set up zero-backend static deployment (GitHub Pages / Cloudflare Pages, offline-ready) and printable HTML/PDF export for illustrated `draft-v2` books.

### Exit Criteria
- Live browser verification across all pages (including rival toggle, 150× terrain, and mobile layout) with 0 console errors and 0 network failures.

---

## Phase 3: Second Ancient Corpus & Cross-Text Triangulation (3–4 Weeks)

**Goal**: Prove Mythos's reusable multi-corpus architecture (`projects/<corpus>/`) and triangulate the 4000–1000 BCE world using an **independent contemporaneous corpus**, authored in that corpus's native source language.

### Candidate Corpora (Select 1 as First Template)

| Option | Corpus | Date (In-Window) | Cross-Validation Value for Shanhaijing |
|---|---|---|---|
| **Option A** | **Shang Oracle Bone Inscriptions (`殷墟甲骨文`)** (geography & royal hunting fauna) | ~1250–1046 BCE | Only contemporaneous Chinese primary written record; independently verifies North China elephants/rhinos/alligators, river names, and Shang border polities (`方國`). Sub-project language: Traditional Chinese. |
| **Option B** | **Mesopotamian Geographical Corpus** (*Sargon Geography* / *Enki* / Dilmun–Magan–Meluhha) | ~2300–1200 BCE | Directly addresses **`F-0007` (Mesopotamia gap)** and establishes an independent Tigris/Euphrates–Persian Gulf–Oman–Indus reference frame. Sub-project language: Sumerian/Akkadian transliteration + English. |
| **Option C** | **Ancient Egyptian Punt & Western Desert Oasis Inscriptions** | ~2500–1450 BCE | Directly cross-checks **`ANC-01` & `xici3`** (Giza, Red Sea, Western Desert oasis routes, Nubia/Punt fauna & flora). Sub-project language: Egyptian transliteration + English. |

### Tasks
- [ ] **P3-1 Scaffold Corpus**: Create `reference/<corpus>/` (SHA-256 open snapshots) and `projects/<corpus>/` (corpus spec, ontology extensions, tasks — keeping shared agents/skills corpus-agnostic).
- [ ] **P3-2 Shared Era-World Mapping & Red Team**: Reuse `source-ingest` → `entity-graph-extraction` → shared `data/era/` for masked matching and adversarial review.
- [ ] **P3-3 Cross-Corpus Map Overlay & Report**: Add a corpus overlay switcher in the Web App and produce the first cross-corpus validation report (`X-0001`).

### Exit Criteria
- End-to-end closed loop for the second corpus plus side-by-side comparison with Shanhaijing on the same 4000–1000 BCE map.

---

## Phase 4: Continuous Governance & v1.0 Public Release (Ongoing)

- **Milestone Versions**:
  - **v0.5**: Phase 0 (Founder adjudication persisted) + Phase 1 (triple automated scientific audit gates).
  - **v0.8**: Phase 2 (Web App macro rival switcher + terrain/site/mineral layers + public static hosting).
  - **v1.0**: Phase 3 (Second contemporaneous corpus cross-validation live).
- **Standing Governance**: CI enforces `audit_bearings` + `audit_hydrology` + `audit_biogeography` + zero-drift (`git diff --quiet`); all human decisions live permanently in `ledgers/review-decisions.jsonl` (`human > llm > auto`).

---

## 3 Decisions Needed Before Kickoff

1. **Pacing**: Complete Phase 0 adjudication solo first, or run Phase 0 human review in parallel with Phase 1.1 offline elevation/hydrology tooling?
2. **Engineering Priority**: Build Phase 1 (scientific datasets & auto-audits) first, or Phase 2 (Web App Macro Rival Switcher) first to assist Phase 0 visual adjudication?
3. **Phase 3 Corpus Choice**: Option A (Shang Oracle Bones) / Option B (Mesopotamian Geography) / Option C (Egyptian Punt & Desert Oases).
