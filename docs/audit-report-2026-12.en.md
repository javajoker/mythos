# Mythos Repository Audit & Upgrade Report (2026-12)

> **English (Primary)** | [繁體中文](audit-report-2026-12.zh-Hant.md)
> Comprehensive summary of the December 2026 audit and upgrades across the Mythos repository (tools, agents/skills, Shanhaijing mapping metadata, era-world database, KG v1, illustrations, Web App, and Single Source of Truth unification).

---

## 1. Stage 1 — Non-App Project Audit (2026-12-12)

| Area | Core Issues Identified | Upgrades Delivered | Commit |
|---|---|---|---|
| **1a. Tools, Agents & Skills** | 4 obsolete/one-off scripts posed non-idempotent risks; `kg_edges_build`/`kg_framework_build` wrote on error; `apply_review` edits were lost on `check_all`; `audit_bearings` had 16 B-layer false positives; `s2t_convert` had typo & dictionary override bugs; overlapping agents/skills | Removed 4 obsolete scripts; fixed 17 tool bugs; persisted human reviews in `ledgers/review-decisions.jsonl`; `audit_bearings --strict-b` 0 A/B violations; consolidated Agents (10→9, merged `era-world-curator`) & Skills (13→12, merged `name-semantics`, rewrote `shj-era-mapping` v4.1) | `4e95037` |
| **1b. Mapping Evidence & Historical Evolution** | 5 recalibrated chains retained 30+ stale `WAT`/`LND` records; 5 overviews lacked `fit: true`; 28 expired `anchors.jsonl` KG attributes; scientific/geometric errors in `findings/` (1850s US nine-banded armadillo, Aswan 200 km miscalculation, Richat orbital view, Shandong shrinkage inversion) | Synced all 5 chains' `WAT`/`LND` and overviews; removed 3 stale legacy files and 28 expired KG attributes; corrected 13 `findings/` dossiers with rigorous Holocene phasing and biogeographical bounds | `be908fd` |
| **1c. Images & Vernacular Drafts** | 5 byte-duplicate image pairs, 1 truncated filename, 6 obsolete/orphan images, 6 stale headings in `draft-v2`, sparse visual coverage in Books 1/4/5/14 | Deduplicated images, fixed filenames/headings, removed 6 orphans, mounted 2 existing photos, added 11 clearly labeled palaeo-landscape reconstructions; **114/114 images with 0 broken links, 0 orphans, 0 duplicates** | `2d645c3` |
| **1d. Era World Base & KG v1** | `data/era/` lacked `from/to/state/source` and `sites.jsonl`/`palaeo-coast.json`; 8 undefined region codes; KG lacked `spatial.coordinates`/`era.period` and Books 6–18 cross-book edges & associative/deductive records | Upgraded all `data/era/` tables to 4000–1000 BCE schema (0 undefined region codes), created `sites.jsonl` (24 sites) & `palaeo-coast.json` (9 features); KG v1 expanded to **4,348 nodes / 1,316 edges / 13,257 attributes** (`kg_validate` 0 errors) | `cb5ab97` |
| **1e. Project Documentation** | Stale status counts, broken section numbering in `methodology-spec.md`, duplicate task IDs in `tasks.md`, outdated `civilization-coverage.md` main table | Synced 12 core project documents and eliminated all broken references and numbering conflicts | `024fcf6` |

---

## 2. Stage 2 & 3 — Realistic Offline Web App & Progressive Upgrades (2026-12-12/13)

- **Offline Natural Earth 50m Realistic Basemap** (`data/era/world-basemap-ne.json`, shared by both the Web App and all 46 static SVGs via `tools/shj/basemap_ne.py`): closed land polygons, lakes, rivers, relief shading, and 9 Holocene palaeo-environment overlays (zero external URLs).
- **1:1 Station & Point Linkage**: 26/26 mountain chains (448/448 stations) and 402/402 framework points bound 100% to same-book entries; `unresolved` extraction restored (82/869 entries); `webapp_check_refs.py` enforces SHA-256 SVG sync and zero external links.
- **UX, Performance & Accessibility**: Shared map engine (`map-core.js`), zoom-adaptive readable labels (12.5px floor) with real-time 4-quadrant screen-space collision avoidance (0 overlaps), along-chain roaming, Five Classics & confidence filters, 1-hop offline radial KG visualization (`kg.html`), 18-book on-demand KG sharding (`data/graph-shards/`), East Asia timelapse expansion (18 waters / 8 fauna + autoplay), `F-0025` 17-chain bearing audit, `founder-priority-review.md`, and GitHub Actions CI (`.github/workflows/ci.yml`).

---

## 3. Stage 4 — Domain Metadata Audit (`F-0026`), True-Mileage Re-Anchoring (`F-0027`) & Single Source of Truth Unification (2026-12-13)

- **Full Domain Metadata Audit ([F-0026](../projects/shanhaijing/findings/F-0026-metadata-domain-audit-2026-12.md), commits `c8d2531` / `83c7e55`)**:
  - **Hydrology & Geography**: Fixed 21 records in `waters-era.jsonl` (replaced reversed `Wadi Howar → Mega-Chad` with `bodele_chari_megachad`, fixed 4 broken `mouth` FKs, tagged post-1000 BCE Hong Gou & Canal of the Pharaohs as `out_of_window_reference`, corrected Holocene river mouths and `beici3` `景山` north-shore salt-lake view).
  - **Biogeography, Palaeoclimate & Metallurgy**: Upgraded `fauna-era.jsonl` to **158 species** (removed `NAM` from nine-banded armadillo, fixed 10 cross-continent mis-tags, added *Hanyusuchus sinensis* & *Phoca largha*); replaced `dongci2` armadillo with Virginia opossum, retracted fabricated Cuban jaguar, removed Shanxi hippo/wildebeest, Mongolian pufferfish, Loess Plateau finless porpoise, Henan moose, Qinling yak (→ takin), herbivorous snakes, and fixed Mid-Holocene snowline inversions (§3.6), Chinese bloomery iron / ox-plowing (`later_stratum`), and `book13` `陵魚` → spotted seal.
  - **Cultures, §3.9 & KG Types**: Replaced 25 post-1000 BCE seed labels in `cultures-era.jsonl` with genuine 4000–1000 BCE archaeological cultures; retracted post-window Siwa Amun Oracle (~570 BCE), Han phonetic glosses (`天毒=身毒`, `釘靈=丁零`), and iron-gall tooth blackening; fixed 13 KG node types (`PLT/CRE→PLA`, `GOD/MYTH→PER/AST`, `PER→POL`) and synced 19 edge/cross-link endpoints.
  - **7 Macro Rival Proposals (`M-01..M-07`)**: Formally documented in `F-0026` and `founder-priority-review.md` for initiator adjudication under `human > llm > auto`.
- **True-Mileage Onshore Re-Anchoring & 150× Zoom ([F-0027](../projects/shanhaijing/findings/F-0027-mileage-reanchoring-and-ocean-audit-2026-12.md), commit `82a0e46`)**:
  - Re-anchored `nanci3` westward to western Yunnan (`97.70°E, 24.30°N`) → South Fujian (`117.66°E, 24.55°N`) at true `0.355 km/li` mileage (**13/13 stations onshore, 0 in South China Sea, 0 bearing violations**).
  - Eliminated uniform compression across all 12 Zhongshan chains (197 stations onshore, 0.99×–1.15× true mileage — e.g., `zhongci11` `#47→#48 几山` 350 li expanded from 7.7 km to **124 km**; start shifted west to Micangshan `106.30°E`). Logged `nanci2` east-segment compression and `zhongci2/4` Yi/Luo basin tension as `M-08`/`M-09`.
  - Added 13 Zhoushan Archipelago polygons (328 total land polygons) & 8 Central/South China rivers (367 total rivers) to `world-basemap-ne.json`; upgraded Web App zoom to **150×** with accurate viewport-center scalebar, `0.2°/0.5°` grid, sub-chain focus/isolation, and collapsible station distance drawers.
- **26/26 Single Source of Truth Unification, Cleanup & Governance Sync (commits `08726c1` / `3c02df3`)**:
  - Promoted all 17 non-recalibrated chains directly into `specs/{slug}-map.json` `fit_coords` and enabled `fit: true` across all 6 overview specs (`audit_bearings.py --strict-b`: **26/26 semantic chains, 0 grid-only blind spots, 0 A/B violations**; all 46 static SVGs SHA-256 matched with `webapp/maps/`).
  - Deleted 14 obsolete/junk files (5 `.DS_Store`, 8 legacy `*-recal-table.json`, and merged `specs/semantic-coords-17chains.json`).
  - Codified `F-0026` domain red-lines, `F-0027` true-mileage reverse-offset rules, and the 26/26 Single Source of Truth across 5 agents, 4 skills, and `CLAUDE.md`.
