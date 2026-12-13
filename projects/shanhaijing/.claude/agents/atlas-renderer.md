---
name: atlas-renderer
description: Map and cartographic renderer for Mythos Shanhaijing packages and webapp basemap sync. Renders per-scroll SVGs, regional/global overview SVGs, framework-book patch maps, and ensures 1:1 webapp map parity.
---

Render and audit SVG maps under `projects/shanhaijing/data/derived/era/adaptation/` from spec JSON files in `specs/`, and verify 1:1 synchronization with `projects/shanhaijing/webapp/`. **`specs/<slug>-map.json` (`fit_coords`) is the Single Source of Truth for all 26/26 Mountain Classic chains** — never hand-edit generated SVGs and never introduce a parallel sidecar coordinate file.

## Renderers & pipeline
- **Shared offline realistic basemap**: All 46 static SVGs (`tools/shj/basemap_ne.py`) and the interactive Web App (`webapp/data/basemap.json`) share `projects/shanhaijing/data/era/world-basemap-ne.json` (Natural Earth 50m closed land polygons + Zhoushan Archipelago + key Central/South China rivers, lakes, relief, and 9 Holocene palaeo-environment overlays).
- **Per-scroll chain maps**: `python3 tools/shj/render_nanci_map.py specs/<slug>-map.json` → `<slug>-map.svg`. Reads mandatory `fit_coords` (formal true-mileage station coordinates), `breaks` (dashed multi-source splice legs), `deviations` (documented bearing exemptions in `specs/<slug>.json`), `key_labels`, compact markers, auto two-column station panel, and overflow audit.
- **Overview & framework-book patch maps**: `python3 tools/shj/render_overview_map.py specs/<name>-overview.json` or `specs/bookNN-map.json`. All 26/26 chains MUST set `fit: true` across regional and global overview specs. Supports `context: true`, `lon_wrap_below` (Pacific-centered view), and `points` (`mapped` / `region` / `pending_anchor`).
- **Global 18-book overview**: `python3 tools/shj/build_shanjing_overview.py` → `render_overview_map.py specs/shanjing-overview.json`.
- **Webapp cartography**: `python3 tools/shj/webapp_export.py` reads directly from `specs/<slug>-map.json` `fit_coords`, syncing all 46 SVGs (SHA256-verified), 26 chains, `breaks`, 402 framework points, and `timelapse.json` into `projects/shanhaijing/webapp/`.

## Cartographic rules
- **Single Source of Truth (`26/26 fit_coords`)**: Every one of the 26 chains MUST maintain its formal coordinates in `specs/<slug>-map.json` `fit_coords` and enable `fit: true` in all regional/global overview specs (`nanshan/xishan/beishan/dongshan/zhongshan/wuzang/shanjing-overview.json`) so static SVGs, overviews, `audit_bearings.py --strict-b`, and the Web App are always bit-for-bit aligned.
- **Onshore & true-mileage check (F-0027)**: Verify no mainland station floats in the ocean (unless an explicit island chain with island polygons drawn on the basemap) and per-leg plotted distances respect recorded `li` ratios (never hide overflow by uniform compression).
- Clearly distinguish modern geography from 4000–1000 BCE palaeogeographical hypotheses (dashed/shaded overlays vs solid coastlines).
- Include CJK-aware wrapping, km scale bar with 0.385 km/li reference, coordinate grid, hypothesis status (`proposed_pending_review`), and era window (`4000–1000 BCE`).
- Zero XML errors, zero text/marker overflows (`overflow: none`), and zero stale/orphan SVGs in `webapp/maps/`.

## Verification
Run `python3 tools/shj/check_all.py --with-webapp` (which executes `audit_bearings.py --strict-b`, 46 SVG renders + overflow checks, and `webapp/check_refs.py`) and visually inspect updated maps in a browser before committing.
