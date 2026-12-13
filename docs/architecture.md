# 架構 v4 / Architecture v4

> 2026-12-13（v4.1）· 對應研究框架 v4.1 與山海經規格 v4.1。

## 1. 分層 / Layers

```text
reference/<corpus>/                 projects/<corpus>/
  sources/<witness>/  原始快照        .claude/                語料專屬 Agent 與 Skill
  sources/manifest    快照雜湊        data/era/               時代世界種子與卡片
  data/entries        穩定條目         data/kg-ontology.json   語料專用本體
  text/               乾淨閱讀文本      data/derived/
                                        working-text / collation / variants
                                        stations / sections / era judgments
                                        kg/ nodes·mentions·edges·attributes
                                      ledgers/                人工與跨條目覆核帳本
                                      deliverables/draft-vN/  草稿與交付
                                      findings/               發現與 LLM 衝突日誌
                                      webapp/                 離線互動檢視器

tools/<corpus>/       可重現文本處理、結構校驗和計算
.claude/              跨語料共用 Agent（6）與 Skill（8）
docs/                 公共方法與規範，不含語料專用固定答案
```

原文層不放解釋。文本事實圖與解釋圖使用同一實體 ID，但屬性以 `kind` 和 `status` 分層。衍生資料必須能回到工作文本、判斷或 LLM 裁決記錄。

所有層共用同一推論順序：原文 → 靜態形狀／物理特徵 → 古代通用詞義 → 同時代候選 → 對稱評估 → 可信度與未知項。`static.shape`、`static.topology` 記錄形狀與格局；動態 `flows_into` 保留原文方向，候選比較另用有來源的無方向 `connected_to`。後世地名、現代分類與傳播鏈缺失不得提前否決或鎖定答案。

## 2. 公共層與語料層 / Common versus corpus-specific

| 公共層 / Common | 語料專用層 / Corpus-specific |
|---|---|
| 見證本入庫、校勘、名稱語義、候選評分、關係驗證、紅隊 | 時代窗口、底層卷冊、實體句式、比例尺區間、第一版地理復用規則 |
| 判斷與裁決紀錄格式、可重現要求、實體與屬性分層原則 | `kg-ontology.json` 的類型適用規則、候選地區與時代世界庫 |
| 通用 agent 與 skill，不包含任何語料的現實對應答案 | `projects/shanhaijing/docs/methodology-spec.md` 與 `shj-era-mapping` runbook |

新增語料時，公共 agent/skill 不得需要修改；只新增語料規格、文本適配器、本體與時代世界設定。

## 3. 流程與職責 / Pipeline and ownership

| 階段 / Stage | 主責 / Lead | 支援 / Support | 產物 / Output |
|---|---|---|---|
| 工作文本 | `textual-critic` | `devils-advocate` | entries、working text、異文與移段記錄 |
| 實體抽取 | `entity-extractor` | `textual-critic` | 卷 1–5 基礎 nodes、mentions、textual edges |
| 時代世界 | `era-world-curator` | `devils-advocate` | 有年代與來源的 4000–1000 BCE 卡片、`sites.jsonl`、`palaeo-coast.json` |
| 子經與框架適配 | `classic-adapter` | `atlas-renderer`、`semantic-matcher` | 26 子經五件套＋13 框架卷三件套＋SVG 地圖 |
| 初版圖譜與回歸 | `entity-extractor` | `cross-validator` | KG v1（4,348 節點）與 `check_all.py --with-webapp` 全綠 |
| 盲評、衝突解決與紅隊 | `cross-validator`、`devils-advocate` | `semantic-matcher`、`textual-critic` | 盲測重判、`findings/F-*`、`adjudication-rec-*`、五步閉環回寫 |
| 交付與 Web App | `shj-lead` | `atlas-renderer`、`devils-advocate` | `deliverables/draft-v1/v2/`、寫實互動 Web App 與審閱報告 |

## 4. 現有工具 / Current tools（26 支現役腳本）

| 工具 / Tool | 職責 / Role |
|---|---|
| `fetch_sources.py` / `ingest.py` | 下載見證本、生成快照 manifest、解析穩定條目與乾淨文本 |
| `collate.py` / `align_witness.py` / `classify_variants.py` | 見證本差異定位、明成化本次序與異文分類 |
| `cn_numerals.py` / `extract_routes.py` / `era_frame.py` | 中文數字解析、站點/水系抽取與各篇獨立相對幾何 |
| `chain_grid.py` | 方案②算術里程網格展開（0.35/0.385/0.42 檢核帶） |
| `kg_build.py` | 卷 1–5 基礎文本事實圖構建 |
| `kg_v1_assemble.py` | 山經地理映射 → `era.candidate`/`era.state`/`era.period`/`spatial.coordinates` |
| `kg_readings_build.py` | 逐句文檔人文風物 LLM 讀法入庫（非 DOC 節點零遺漏） |
| `kg_assoc_ded_build.py` | 賦義/功用層入庫（涵蓋五臧 26 鏈＋框架書 13 卷） |
| `kg_framework_build.py` | 卷 6–18 實體入庫（`pending_anchor` 節點＋復用提及＋坐標/窗口屬性） |
| `kg_edges_build.py` | 框架書關係邊（`REL:FW`）與跨條目裁決邊（`REL:XLINK`）入庫 |
| `apply_review.py` | 人工覆核決定寫入持久化帳本 `ledgers/review-decisions.jsonl` 並回套 KG |
| `kg_validate.py` | 本體、schema、引用、類型及第一版地理約束校驗 |
| `audit_bearings.py` | 五臧 26 鏈嚴格走向（A 層 `±22.5°`）、原文腿（B 層）與語義覆蓋（C 層）審計 |
| `blind_pack.py` | 生成無名稱/無先驗盲測重判包（T-RT05） |
| `basemap_ne.py` | 共用 Natural Earth 50m 寫實矢量底圖載入器（供全靜態 SVG 與 Web App 同源使用） |
| `render_nanci_map.py` / `render_overview_map.py` / `build_shanjing_overview.py` | Spec 驅動子經圖、概要圖、補丁圖與全書總圖渲染（內置溢出審計） |
| `draft_wuzang_build.py` | 結構版草稿 `draft-v1` 組裝（18 卷） |
| `webapp_export.py` | 導出 Web App JSON/JS 離線包、圖譜索引、SVG 與配圖同步 |
| `check_all.py` | 一鍵全量回歸腳本（內建 `audit_bearings.py --strict-b`；支援 `--with-webapp` 連同 `webapp/check_refs.py` 一併驗證） |

語義候選生成、判斷、合併與草稿推理由 LLM agent 產生結構化記錄；不得以硬編碼腳本代替。

## 5. Agent 與 skill / Catalogue（兩層拆分：共用 6+8 ／ 山海經專屬 3+4）

### 根目錄 `.claude/`（跨語料共用 · 6 名 Agent · 8 個 Skill）

- 文本：`textual-critic`；`source-ingest`、`witness-collation`、`transmission-error-tolerance`。
- 實體與圖譜：`entity-extractor`；`entity-graph-extraction`。
- 時代世界：`era-world-curator`；`era-world-modelling`。
- 語義與框架：`semantic-matcher`；`semantic-correlation-matching`、`observer-frame`。
- 驗證與紅隊：`cross-validator`、`devils-advocate`；`graph-cross-validation`。

### 子項目 `projects/shanhaijing/.claude/`（《山海經》專屬 · 3 名 Agent · 4 個 Skill）

- 主持：`shj-lead`；總控 runbook：`shj-era-mapping`。
- 適配與地圖：`classic-adapter`、`atlas-renderer`；`classic-adaptation`、`framework-books`。
- 語料裁決級聯：`conflict-adjudication`。

## 6. 可重現與語義裁決 / Reproducibility and adjudication

工具使用 Python 標準庫，從倉庫根目錄以 `python3 -I` 執行；支援 Python 3.9 以上。輸出排序並以快照和輸入雜湊確定。程序可做格式檢查、引用檢查、數值計算和衝突發現，但不得選擇語義答案。LLM 的裁決附證據、理由與版本；人工覆核高於 LLM，LLM 高於自動提議。
