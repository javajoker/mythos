---
name: shj-era-mapping
description: Master orchestration runbook (v4.1) for the Shanhaijing sub-project. Indexes the active adaptation, framework-book, adjudication, KG, atlas, draft and webapp pipelines without duplicating corpus rules.
---

# 《山海經》時代語義對應總控 runbook（v4.1）

本 skill 只負責編排與工具索引；權威規格見：
- 公共框架：`docs/research-framework.md`
- 山海經規格：`projects/shanhaijing/docs/methodology-spec.md`
- 資料模型與本體：`projects/shanhaijing/docs/data-model.md`、`projects/shanhaijing/data/kg-ontology.json`

## 現行流程與分工

| 階段 | 主責 Agent | 執行 Skill / 工具 | 核心產物 |
|---|---|---|---|
| 1 文本層 | `textual-critic` | `source-ingest`、`witness-collation`、`fetch_sources.py` → `era_frame.py` | `working-text.jsonl`、`stations.jsonl`、`profiles.jsonl` |
| 2 基礎文本圖 | `entity-extractor` | `entity-graph-extraction`、`tools/shj/kg_build.py` | 卷 1–5 基礎 `nodes/mentions/edges` |
| 3 時代世界庫 | `era-world-curator` | `era-world-modelling` | `projects/shanhaijing/data/era/*.jsonl`、`palaeo-coast.json` |
| 4 五臧山經適配 | `classic-adapter` | `classic-adaptation`、`chain_grid.py` | 26 子經五件套（`station-grid` / `mappings` / `adaptation` / `sentence-analysis` / `assoc-ded`） |
| 5 框架書適配 | `classic-adapter` | `framework-books` | 卷 6–18 三件套（`bookNN-mappings` / `sentence-analysis` / `edges` / `assoc-ded`）＋補丁圖 |
| 6 圖譜與地圖 | `atlas-renderer` | `kg_v1_assemble` → `kg_edges_build`、`kg_validate.py`、`basemap_ne.py`、`render_*.py`、`build_shanjing_overview.py` | KG v1（4,348 節點）＋ 46 張離線 Natural Earth 50m 寫實 SVG 地圖（26/26 `fit_coords` 單一真相源） |
| 7 盲評與紅隊 | `semantic-matcher`、`devils-advocate` | `semantic-correlation-matching`、`blind_pack.py`、`audit_bearings.py` | 盲測重判、走向審計、紅隊報告 |
| 8 衝突裁決 | `cross-validator` | `conflict-adjudication`、`ledgers/cross-entry-links.jsonl`、`apply_review.py` | `findings/F-*`、`adjudication-rec-*`、`conflict-resolutions.md` |
| 9 交付與 Web App | `shj-lead` | `draft_wuzang_build.py`、`webapp_export.py`、`check_all.py --with-webapp` | `deliverables/draft-v1/v2/`、`projects/shanhaijing/webapp/` |

## 一鍵回歸命令

```bash
python3 tools/shj/check_all.py --with-webapp && python3 tools/shj/audit_bearings.py --strict-b
```

涵蓋：KG 全層組裝 → 人工覆核帳本回套（`apply_review.py --apply-ledger`）→ `kg_validate.py` → `audit_bearings.py --strict-b`（26/26 語義站位鏈全覆蓋，A/B 層 0 違背）→ 46 張寫實底圖 SVG 渲染與溢出審計 → `draft-v1` 重建 → JSONL/SVG/覆蓋零遺漏檢查 → `webapp_export.py`（含 `.js` 離線包、KG 18 卷分片與 SVG/配圖 SHA256 全量同步）→ `webapp/check_refs.py`。變更若影響地理或物產結論，須同步核對 `deliverables/draft-v2/` 與 `webapp/data/timelapse.json`。

## 第一版結構約束（2026-10-26 後實施口徑）

- 卷 1–5 建立 `active` 地理節點（`MTN/WAT/LND`）；卷 6–18 地理提及優先復用卷 1–5 節點，無法對齊者建立 `status: "pending_anchor"` 佔位節點（由 `kg_framework_build.py` 與 `kg_validate.py` 強制校驗），新增人文風物標 `new_entity`。
- 所有對應均為 4000–1000 BCE 競爭假說（`proposed_pending_review`）；比例尺採 0.35–0.42 km/里三檔並列；名稱永不作定位證據（§3.9）。
