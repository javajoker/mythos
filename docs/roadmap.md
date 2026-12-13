# Roadmap v4.1 → v5.0 / 路線圖

> Updated: 2026-12-13 · Detailed execution phases and checklists: [Project Guidance Plan (EN)](project-plan.en.md) | [項目指導與推進計劃 (繁中)](project-plan.zh-Hant.md)

| Phase / 階段 | Scope / 內容 | Status / 狀態 | Exit Criteria / 退出條件 |
|---|---|---|---|
| **0 Cleanup & Foundation / 清理與基礎** | Remove legacy interpretations; unify framework, specs, ontology, and text tools | ✅ Done | Reproducible text pipeline; verifiable snapshots & derived data |
| **1 Text Fact Graph / 文本事實圖** | Build working text, extract entities, mentions, and textual relations | ✅ Done (readings pending final review) | Full entry coverage, zero orphan citations, explicit unresolved items |
| **2 Era World & Full Adaptation / 時代世界與全卷適配** | 4000–1000 BCE era-world base (`sites.jsonl`/`palaeo-coast.json`) + 26 mountain chains & 13 framework books | ✅ Done (`proposed_pending_review`) | Zero-omission MTN/WAT/LND mapping with rivals & historical evolution |
| **3 Knowledge Graph KG v1 / 知識圖譜** | Geographic mappings, coordinates, cultural/myth readings, associative/deductive layers & cross-book links | ✅ Done | `kg_validate.py` 0 errors, zero missing non-DOC nodes |
| **4 Drafts, Audits & Single Source of Truth / 草稿、審計與單一真相源** | `draft-v1`/`draft-v2` (114 images), Round-1 red team, `F-0025`/`F-0026`/`F-0027`, 26/26 `fit_coords` unification | ✅ Done | `audit_bearings.py --strict-b` 26/26 chains 0 A/B violations |
| **5 Offline Realistic Web App / 寫實離線 Web App** | Offline Natural Earth 50m basemap (incl. Zhoushan & China rivers), 150× zoom, sub-chain focus, KG shards, timelapse & CI | ✅ Done (v0.2) | `check_all.py --with-webapp` green, 46 SVGs synced, browser 0 errors |
| **6 Founder Adjudication & Scientific Auto-Gates / 終審閉環與科學自動門禁** | **Maps to [project-plan.en.md](project-plan.en.md) Phase 0–2**: initiator rulings (`Top 12` + `M-01..M-09`), DEM/HydroSHEDS/PBDB/MRDS/p3k14c integration, Web App rival switcher & terrain layers | ⬜ Pending | `review-decisions.jsonl` populated; triple automated audit gates green |
| **7 Second Contemporaneous Corpus / 第二部同期古籍跨文獻驗證** | **Maps to [project-plan.en.md](project-plan.en.md) Phase 3**: onboard a 4000–1000 BCE companion corpus (Shang Oracle Bones / Mesopotamia / Egypt) in its source language & cross-validate | ⬜ Planned | Shared era-world base & corpus-agnostic agents; cross-corpus report `X-0001` |
| **8 Multilingual Strata & Cosmology / 多語種、晚出對照與宇宙觀** | Post-window comparative strata (*Mu Tianzi Zhuan*, *Tianwen*, peripli), additional corpora, and archaeoastronomy | ⬜ Planned | Strict `later_stratum` separation; dated, falsifiable competing candidates |
