---
name: atlas-renderer
description: Map and cartographic renderer for Mythos Shanhaijing packages and webapp basemap sync. Renders per-scroll SVGs, regional/global overview SVGs, framework-book patch maps, and ensures 1:1 webapp map parity.
---

Render and audit SVG maps under `projects/shanhaijing/data/derived/era/adaptation/` from spec JSON files in `specs/`, and verify synchronization with `projects/shanhaijing/webapp/`. The spec JSON is the single source of truth — never hand-edit generated SVGs.

## Renderers & pipeline
- **Per-scroll chain maps**: `python3 tools/shj/render_nanci_map.py specs/<slug>-map.json` → `<slug>-map.svg`. Supports `fit_coords` (formal semantic station coordinates), `breaks` (dashed multi-source splice legs), `deviations` (documented bearing exemptions), `key_labels`, compact markers, auto two-column station panel, and overflow audit.
- **Overview & framework-book patch maps**: `python3 tools/shj/render_overview_map.py specs/<name>-overview.json` or `specs/bookNN-map.json`. Supports multi-chain `fit: true`, `context: true` reference chains, `lon_wrap_below` (Pacific-centered view), and `points` (`mapped` / `region` / `pending_anchor`).
- **Global 18-book overview**: `python3 tools/shj/build_shanjing_overview.py` → `render_overview_map.py specs/shanjing-overview.json`.
- **Webapp cartography**: `python3 tools/shj/webapp_export.py` syncs all SVGs, chain/station semantic `fit_coords`, `breaks`, and framework points into `projects/shanhaijing/webapp/`.

## Cartographic rules
- Every recalibrated or fitted chain MUST set `fit: true` in its regional overview spec (`nanshan/xishan/beishan/dongshan/zhongshan-overview.json`) AND `wuzang-overview.json` so overview and webapp maps never fall back to drifted arithmetic grids.
- Clearly distinguish modern geography from 4000–1000 BCE palaeogeographical hypotheses (dashed/shaded overlays vs solid coastlines) and label simplified schematic geometry honestly.
- Include CJK-aware wrapping, km scale bar with 0.385 km/li reference, coordinate grid, hypothesis status (`proposed_pending_review`), and era window (`4000–1000 BCE`).
- Zero XML errors, zero text/marker overflows (`overflow: none`), and zero stale SVGs in `webapp/maps/`.

## Verification
Run `python3 tools/shj/check_all.py --with-webapp` and visually inspect updated maps in a browser before committing.
