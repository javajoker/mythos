# 《山海經》子項目手冊

> **時代窗口**：**4000–1000 BCE**（第一版）｜**配套語言**：繁體中文（依全項目[規範](../../docs/conventions.md) §1，古籍子項目採古籍原語言）｜**更新日期**：2026-12-13
>
> 本子項目以可審計、可重現的方法，將《山海經》全十八卷視為可能保存遠古真實觀測的傳承文獻，放回 4000–1000 BCE 時代世界進行競爭假說檢驗。**所有現實地理對應目前均維持 `proposed_pending_review`，待發起人按階段終審確認。**

---

## 1. 目前狀態快照（2026-12-13）

| 維度 | 狀態與規模 | 說明 |
|---|---|---|
| **文本與對勘層** | 3 見證本 · `872` 行 `working-text.jsonl`（869 base＋3 witness-only）· `448` 山經站點 · `26` 篇概況 | 明成化本為基底，畢沅／維基文庫對勘；基礎讀法現為 `unreviewed`，待正式定稿前覆核實質異文 |
| **時代世界庫** | `9` 份現役資料檔（`41` 區域、`308` 水體、`55` 河道、`158` 動物、`63` 文化、`24` 遺址、`9` 古環境、`world-basemap-ne.json`） | 4000–1000 BCE 欄位全標準化（`from/to/state/source`），零未定義區域碼；Natural Earth 50m 離線寫實底圖（328 陸地含舟山群島／275 湖／367 河） |
| **適配包與地圖** | 五臧山經 `26` 子經五件套 ＋ 卷 6–18 `13` 框架卷三件套 ＋ `46` 張寫實 SVG 地圖 | **26/26 鏈全面收斂至 `specs/<slug>-map.json` `fit_coords` 單一真相源**；`audit_bearings.py --strict-b` A/B 層 **0 違背** |
| **知識圖譜 KG v1** | `4,348` 節點 · `4,620` 提及 · `1,316` 邊 · `13,257` 屬性 | `kg_validate.py` **0 錯**；含 828 條 `spatial.coordinates`、1,791 條 `era.period`、18 卷分片導出 |
| **紅隊與專項審計** | `41` 份檔案（`findings/`） | 首輪六路紅隊（T-RT04–T-RT21）及專項審計 `F-0025`（17 鏈方位）、`F-0026`（全領域元數據）、`F-0027`（真實里程重錨與落海修復）全數閉環 |
| **交付草稿** | `draft-v1/`（18 卷結構版）＋ `draft-v2/`（18 卷白話配圖版，`114` 張本地圖） | 零斷鏈、零孤兒圖、零原碼星號斜體；`draft-v2` 已同步 `F-0026`/`F-0027` 修訂 |
| **離線 Web App** | `9` 頁靜態站（`webapp/`）· `46` 張同步 SVG · `18` 卷 KG 分片 | 支援 `file://` 離線開啟、150× 縮放、子經單鏈聚焦、本鏈實距列表、時光地圖（18 水／8 獸）與 Top 12 優先覆核入口 |

公共方法見 [研究框架 v4.1](../../docs/research-framework.md)、[項目架構](../../docs/architecture.md)、[推進計劃（繁中）](../../docs/project-plan.zh-Hant.md) 與 [2026-12 審閱報告（繁中）](../../docs/audit-report-2026-12.zh-Hant.md)。

---

## 2. 完整目錄結構

```text
projects/shanhaijing/
├── README.md                           # 本手冊（目錄結構、內容規範、欄位關聯、工具與 Agent 分工）
├── .claude/                            # 《山海經》專屬 Agent（3）與 Skill（4）
│   ├── agents/                         # shj-lead.md, classic-adapter.md, atlas-renderer.md
│   └── skills/                         # shj-era-mapping, classic-adaptation, framework-books, conflict-adjudication
├── docs/                               # 子項目權威規格與追蹤文檔（7 份現役，原 checklist.md 已併入 tasks.md §9）
│   ├── methodology-spec.md             # 迭代流程、第一版地理復用、比例尺與地標共識規格
│   ├── data-model.md                   # 工作文本、KG、屬性分層、判斷與 LLM 裁決資料模型
│   ├── era-world.md                    # 4000–1000 BCE 時代世界庫範圍、卡片格式與狀態
│   ├── source-assessment.md            # 三見證本、移段、缺頁與讀法政策
│   ├── civilization-coverage.md        # 26 山經與 13 框架卷之全球區域／文明覆蓋對照表
│   ├── red-team.md                     # 紅隊審查與專項審計總帳
│   └── tasks.md                        # 全階段任務狀態 ＋ §9 交付與終審檢查清單（已整合原 checklist.md）
├── data/
│   ├── kg-ontology.json                # 實體類型、關係與屬性 predicate 唯一註冊表（kg_validate 強制校驗）
│   ├── era/                            # 4000–1000 BCE 時代世界庫（9 份現役資料＋README，詳見 data/era/README.md）
│   │   ├── regions.jsonl               # 41 個大區／海域編碼
│   │   ├── region-properties.jsonl     # 38 條大區礦產、植物、地形與習俗卡
│   │   ├── waters-era.jsonl            # 308 條窗口期河、湖、海、古河道與乾河谷卡
│   │   ├── courses.jsonl               # 55 條水體軸線、大湖與受水端（dest）卡
│   │   ├── fauna-era.jsonl             # 158 條原生動物分布與定位力標記卡
│   │   ├── cultures-era.jsonl          # 63 條考古文化卡（含 out_of_window_reference 分層）
│   │   ├── sites.jsonl                 # 24 條全球對稱遺址與地標卡
│   │   ├── palaeo-coast.json           # 9 組全新世古海岸／古湖／濕潤期分期疊層
│   │   └── world-basemap-ne.json       # Natural Earth 50m 離線寫實矢量底圖（SVG 與 Web App 同源共用）
│   └── derived/                        # 所有可重現衍生數據
│       ├── working-text.jsonl          # 872 條穩定工作文本（一切下游 ID 之根）
│       ├── collation*.{jsonl,md}       # 見證本對勘記錄與摘要
│       ├── witness-alignment.jsonl     # 明成化本與他本條目對齊表（＋alignment-summary.md, displacements.jsonl）
│       ├── variant-classes.{jsonl,md}  # 異文分類（異體字／筆誤／實質異文）
│       ├── stations.jsonl              # 448 個山經站點、里程與方位腿（＋sections.jsonl, routes-summary.md）
│       ├── extraction/                 # book-01..05.jsonl（五臧山經基礎實體與關係抽取）
│       ├── review/                     # undirected-review.json（無方向水文連接覆核表，供 kg_build.py 讀取）
│       ├── kg/                         # KG v1 產物：nodes.jsonl, mentions.jsonl, edges.jsonl, attributes.jsonl, build-manifest.json
│       └── era/
│           ├── frame.jsonl / profiles.* / totals.md  # 各篇獨立相對幾何與總里數概況
│           └── adaptation/             # 全 18 卷 LLM 適配包、46 張寫實 SVG 與 72 份地圖規格
│               ├── specs/              # <slug>.json（網格/豁免）, <slug>-map.json（26/26 fit_coords 真相源）, *-overview.json, bookNN-map.json
│               ├── <slug>-{station-grid,mappings,assoc-ded}.jsonl   # 26 條山經結構數據
│               ├── <slug>-{adaptation,sentence-analysis}.md         # 26 條山經分析報告與逐句解析
│               ├── bookNN-{mappings,edges}.jsonl / bookNN-sentence-analysis.md  # 卷 6–18 框架書適配包
│               ├── readings-supplement.jsonl / framework-books-assoc-ded.jsonl  # 跨卷風物讀法與賦義補充
│               └── *.svg               # 46 張由 specs 渲染之靜態寫實地圖（SHA256 同步至 webapp/maps/）
├── ledgers/                            # 持久化人工與裁決覆核帳本（check_all 重跑不覆蓋）
│   ├── cross-entry-links.jsonl         # 跨條目共享實體／水體合併裁決帳本（驅動 kg_edges_build.py）
│   ├── working-order-overrides.jsonl   # 工作文本條目次序覆寫帳本
│   ├── variant-overrides.jsonl         # 異文分類覆寫帳本
│   └── (review-decisions.jsonl)        # 發起人終審覆核帳本（由 apply_review.py 寫入，目前待 Phase 0 啟用）
├── review/
│   └── founder-priority-review.md      # 發起人 Top 16 優先覆核手冊 ＋ F-0026/F-0027 M-01..M-09 宏觀對立提案
├── findings/                           # 41 份紅隊報告、衝突裁決日誌（conflict-resolutions.md）與專項審計檔案（F-0001..F-0027）
├── deliverables/
│   ├── draft-v1/                       # 18 卷＋總目錄結構版草稿（由 draft_wuzang_build.py 自動組裝，供審計覆核）
│   └── draft-v2/                       # 18 卷＋總目錄白話配圖閱讀版（LLM 編寫，含 images/ 114 張本地圖）
└── webapp/                             # 離線互動檢視器（9 HTML + css/ + js/ + data/ + maps/ + images/ + check_refs.py + docs/）
```

> 原始古籍見證本快照與雜湊清單位於倉庫根層 [reference/shanhaijing/](../../reference/shanhaijing/README.md)（只讀原文層，絕不寫入解釋）。

---

## 3. 內容與編碼規範

### 3.1 穩定識別碼（ID）規則

| 類別 | 格式 | 範例 | 來源／約束 |
|---|---|---|---|
| **條目 ID** | `SHJ-BB-S-EEE` | `SHJ-01-1-001`（卷01 南山經第1次 第001條） | `working-text.jsonl` 唯一主鍵 |
| **實體節點 ID** | `TYPE:SHJ-BB-S-EEE#n` | `MTN:SHJ-01-1-001#1`、`WAT:SHJ-05-11-039#2` | `TYPE` 須註冊於 `data/kg-ontology.json`；修改 `book*-mappings.jsonl` 之 `kind` 時須同步核對 `edges.jsonl` 編號防 `#n` 漂移 |
| **提及 ID** | `MEN:SHJ-BB-S-EEE#n` | `MEN:SHJ-01-1-001#1` | 每條原文實體出現皆對應一條 mention |
| **關係邊 ID** | `REL:TXT:*` / `REL:FW:*` / `REL:XLINK:*` | `REL:XLINK:001` | 依序來自卷 1–5 文本圖、卷 6–18 框架書與 `ledgers/cross-entry-links.jsonl` |
| **屬性 ID** | `ATT:<prefix>:<hash/seq>` | `ATT:V1:...` | 依 `kind` 嚴格分離為四層斷言 |
| **區域／水體／生物碼** | `regions.jsonl` `code` 等 | `YANGTZE`、`CHN_CEN`、`WAT-EA-001` | 須於 `data/era/*.jsonl` 有定義，零懸空外鍵 |

### 3.2 四層斷言、狀態機與覆核權限

- **四層屬性分離**：`textual`（原文直陳，如 `flows_into`、`contains`、`static.shape`）｜`semantic_fit`（地理／物產現實對應假說）｜`associative`（文化／儀式／象徵關聯）｜`deductive`（由多條文本或跨卷證據推演）。
- **斷言狀態機**：`stated`（文本直陳）｜`proposed` / `proposed_pending_review`（待審候選）｜`accepted`（已覆核接受）｜`contested`（存顯著爭議）｜`rejected`（已否決留痕不刪）。
- **權限階層**：**`human` > `llm` > `auto`**。代碼只負責格式驗證、數值計算、覆蓋統計與確定性組裝，**嚴禁以規則或腳本挑選語義答案**；人工覆核經 `apply_review.py` 持久化於 `ledgers/review-decisions.jsonl`，重跑 `check_all.py` 不會遺失。

### 3.3 核心方法與紅線規範

1. **五層名稱證據禁令（§3.9）**：今名、漢以後地名、先秦戰國文獻名（《禹貢》《爾雅》《周禮》《楚辭》）、俗名、音轉比附，**一律不得作為定位證據**。統一證據順序為：`原文引文 → 靜態形狀／水文拓撲 ＋ 嚴格經文八方位走向（±22.5°） → 古代通用詞義與 4000–1000 BCE 物理／生態／人文特徵 → 同時代對立候選對稱比較 → 置信度與未知項`。
2. **第一版卷別地理復用約束**：卷 1–5（《五臧山經》）是唯一可建立 `status: "active"` 地理節點（`MTN/WAT/LND`）的來源；卷 6–18 地理提及須優先復用卷 1–5 節點，無法對齊者建立 `status: "pending_anchor"` 佔位節點（`kg_validate.py` 強制檢查），新人文風物標記 `new_entity`。
3. **領域科學紅線（`F-0026`）**：
   - **時代分層**：每個現實候選須附 4000–1000 BCE 可查驗狀態（`living/changed_course/diminished/marsh/ruin/gone/unknown`）；晚於 1000 BCE 之技術、物種或文化須明標 `later_stratum` 或 `out_of_window_reference`，不得混充窗口內正向證據。
   - **氣候與生態寫實**：中全新世氣候適宜期較今偏暖，雪線**高於**今日而非更低（§3.6）；廣布種僅作否決（`veto_only_wide_range`），限定原生種（`positive_endemic`）才具定位力；不得臆造無地質依據之古河道或反轉古河流向。
   - **最低對立候選與置信度繼承**：`rival_candidates` 為空且無書面豁免者，置信度封頂 `low`；復用或依賴節點置信度不得高於上游節點。
4. **真實里程與單一真相源（`F-0027`）**：
   - **26/26 鏈單一真相源**：全部 26 條山經的正式坐標只維護於 `data/derived/era/adaptation/specs/<slug>-map.json` 之 `fit_coords`（且全部概要圖 spec 啟用 `fit: true`），同步驅動靜態 SVG、`audit_bearings.py --strict-b` 與 Web App，**嚴禁另建並行坐標副本**。
   - **拒絕平均壓縮與落海處理**：比例尺採 `0.35 / 0.385 / 0.42 km/里` 三檔帶符號並列；逐腿展開須對照真實地形與全新世海岸演變。若按真實里程展開後陸地站不合理落入海洋，應重檢南北相鄰山帶並將起點向反方向平移對應距離尋找真實陸地候選。
5. **草稿分工（`draft-v1` vs `draft-v2`）**：
   - `deliverables/draft-v1/`：由 `draft_wuzang_build.py` 依 KG 與適配表自動組裝的**結構化審計底稿**（含條目 ID、證據欄位與待審標記），隨每次回歸自動重建。
   - `deliverables/draft-v2/`：LLM 撰寫的**白話配圖閱讀版**（114 張本地圖、禁止原始 `*斜體*` 標記），凡修改地理或物產結論，必須同步更新 `draft-v2/` 與 `webapp/data/timelapse.json`。

---

## 4. 文件與欄位關聯關係

### 4.1 數據流與單一真相源架構

```mermaid
flowchart LR
    REF["reference/shanhaijing (三見證本快照)"] --> WT["working-text.jsonl (主鍵: id = SHJ-BB-S-EEE)"]
    WT --> ST["stations.jsonl & extraction/book-01..05.jsonl"]
    ERA["data/era/*.jsonl & world-basemap-ne.json"] --> ADAPT["adaptation/*-mappings.jsonl & book06..18-mappings.jsonl"]
    ST --> ADAPT
    ADAPT --> SPECS["specs/slug-map.json (26/26 fit_coords 單一真相源)"]
    SPECS --> SVG["46 張靜態寫實 SVG (basemap_ne + render_*)"]
    SPECS --> BEAR["audit_bearings.py --strict-b (A/B 層走向與里程審計)"]
    ADAPT --> KG["data/derived/kg/*.jsonl (nodes/mentions/edges/attributes)"]
    LED["ledgers/*.jsonl (cross-entry & review-decisions)"] --> KG
    ONT["data/kg-ontology.json"] -.->|本體校驗| KG
    KG --> DV1["deliverables/draft-v1/"]
    KG --> WEB["webapp/data/* & maps/ (webapp_export + check_refs)"]
    SPECS --> WEB
    SVG --> WEB
    DV2["deliverables/draft-v2/ (白話讀本＋114 圖)"] --> WEB
```

### 4.2 核心文件與主外鍵關聯表

| 來源檔案 | 關鍵欄位（Join Key） | 關聯目標檔案與欄位 | 關聯語義與驗證機制 |
|---|---|---|---|
| `data/derived/working-text.jsonl` | `id`（`SHJ-BB-S-EEE`） | 全下游 `entry` / `entry_id` | 全項目條目主鍵；`stations.jsonl`、`extraction/`、`*-mappings.jsonl`、`webapp/data/entries.json` 皆以之對齊 |
| `data/derived/stations.jsonl` | `book`, `section`, `order`, `entry` | `specs/<slug>.json`、`specs/<slug>-map.json`、`audit_bearings.py` | 提供 448 站原文方位腿與里數；與 `fit_coords` 逐腿比對 B 層原文一致性與 A 層 `±22.5°` 走向 |
| `adaptation/specs/<slug>-map.json` | `fit_coords[]`（按 `order` 索引）、`breaks`、`stations_short` | `render_nanci_map.py`、`render_overview_map.py`（`fit: true`）、`audit_bearings.py`、`webapp_export.py` | **26/26 山經坐標單一真相源**；自動輸出 46 張 SVG（SHA256 同步至 `webapp/maps/`）與 `webapp/data/map-chains.json` |
| `adaptation/<slug>-mappings.jsonl` | `node`（`TYPE:ENTRY#n`）、`entry`、`primary_candidate`、`region` | `kg/nodes.jsonl`（`id`）、`kg/attributes.jsonl`（`subject`）、`data/era/regions.jsonl`（`code`） | 由 `kg_v1_assemble.py` 匯入 `era.candidate` / `era.state` / `era.period` / `spatial.coordinates` |
| `adaptation/book06..18-mappings.jsonl` | `entry`, `kind`, `reuse_node`, `status`（`pending_anchor` / `new_entity`） | `kg/nodes.jsonl`（卷 1–5 `active` 節點）、`bookNN-edges.jsonl`（`src`/`dst`） | 由 `kg_framework_build.py` 建置復用提及與佔位節點；`kg_validate.py` 禁止卷 6–18 建 `active` 地理節點 |
| `ledgers/cross-entry-links.jsonl` | `src`, `dst`, `relation`, `evidence_entries` | `kg/nodes.jsonl`（`id`）→ 產出 `kg/edges.jsonl`（`REL:XLINK:*`） | 跨條目共享水體／實體人工或 LLM 裁決帳本，由 `kg_edges_build.py` 寫入 KG |
| `ledgers/review-decisions.jsonl` | `attribute_id`, `decision`, `reviewer` | `kg/attributes.jsonl`（`id`） | 由 `apply_review.py --apply-ledger` 在每次回歸時持久化回套，確保人工決定優先且不被重建覆蓋 |
| `data/era/waters-era.jsonl` / `courses.jsonl` / `fauna-era.jsonl` | `region` / `regions[]`、`mouth` / `dest`、`from` / `to` / `state` | `data/era/regions.jsonl`（`code`）、`waters-era.jsonl`（`id`） | 時代世界底庫內部外鍵，嚴禁出現未定義區域碼或斷裂河口指向 |
| `data/kg-ontology.json` | `entity_types`, `predicates`, `relations`, `status_enum` | `kg/nodes.jsonl`、`kg/edges.jsonl`、`kg/attributes.jsonl` | 唯一本體契約；`kg_validate.py` 逐條驗證節點類型、合法 predicate 與外鍵完整性 |
| `deliverables/draft-v2/*.md` & `webapp/data/timelapse.json` | 條目引用 `SHJ-BB-S-EEE`、圖片相對路徑 `images/*` | `webapp/data/entries.json`、`webapp/images/*` | 由 `webapp_export.py` 打包並由 `webapp/check_refs.py` 校驗零斷鏈、零孤兒圖、402/402 框架點同卷綁定 |

---

## 5. 工具清冊（`tools/shj/` · 26 支現役腳本）與回歸命令

所有工具均採 Python 3.9+ 標準庫（零第三方依賴），自倉庫根目錄執行：

### 5.1 上游文本與基礎圖譜管線（9 支，僅見證本或基礎規則變動時重跑）

| 工具 | 職責 |
|---|---|
| `fetch_sources.py` | 檢驗見證本快照與 SHA-256 `manifest`（平時務必帶 `--manifest-only`） |
| `ingest.py` | 解析三見證本為穩定條目 JSONL 與乾淨閱讀文本 |
| `collate.py` / `align_witness.py` / `classify_variants.py` | 跨本對勘、明成化本次序對齊（含移段）與異文分類 |
| `extract_routes.py` / `era_frame.py` | 抽取 448 站里程／方位與各篇獨立相對幾何（`frame.jsonl` / `profiles.jsonl`） |
| `kg_build.py` | 構建卷 1–5 基礎文本事實圖（含讀取 `data/derived/review/undirected-review.json`） |
| `chain_grid.py` | 依 `specs/<slug>.json` 展開 26 鏈方案②算術里程網格（0.35 / 0.385 / 0.42 檢核帶） |

### 5.2 核心回歸、繪圖與導出管線（16 支，由 `check_all.py` 統一調度）

| 工具 | 職責 |
|---|---|
| `check_all.py` | **一鍵全量回歸入口**（依序驅動以下全套重建、校驗與導出；`--with-webapp` 連同 Web App 驗證） |
| `kg_v1_assemble.py` / `kg_readings_build.py` / `kg_assoc_ded_build.py` | 組裝山經地理映射、逐句風物讀法與聯想／演繹層屬性 |
| `kg_framework_build.py` / `kg_edges_build.py` | 組裝卷 6–18 復用提及／`pending_anchor` 節點與跨卷／跨條目關係邊 |
| `apply_review.py` | 寫入並回套持久化人工覆核帳本 `ledgers/review-decisions.jsonl` |
| `kg_validate.py` | 本體、schema、外鍵引用、類型與第一版卷別地理約束強制校驗 |
| `audit_bearings.py` | 五臧 26/26 鏈嚴格方位（A 層 `±22.5°`）、原文腿（B 層，`--strict-b`）與語義覆蓋（C 層）審計 |
| `basemap_ne.py` | 共用 Natural Earth 50m 寫實底圖載入器（328 陸地／275 湖／367 河／14 暈渲） |
| `render_nanci_map.py` / `render_overview_map.py` / `build_shanjing_overview.py` | 渲染 26 子經圖、區域概要圖、卷 6–18 補丁圖與全書總圖（共 46 張 SVG，內建溢出審計） |
| `draft_wuzang_build.py` | 依 KG 與適配表自動組裝 18 卷結構版草稿 `deliverables/draft-v1/` |
| `webapp_export.py` | 導出 Web App JSON/JS 離線包、18 卷 KG 分片、並 SHA256 同步 46 張 SVG 與 114 張配圖 |
| `cn_numerals.py` | 共用中文數字解析模組（供 `extract_routes.py` 與 `audit_bearings.py` 復用） |
| `projects/shanhaijing/webapp/check_refs.py` | 靜態站全站引用、圖片、SVG、條目與 `timelapse.json` 完整性檢查 |

### 5.3 按需獨立質檢工具（1 支）

- `blind_pack.py`：生成去地名／去先驗遮蔽盲測重判包（用於 T-RT05 盲評與紅隊核驗）。

### 5.4 常用命令

```bash
# 一鍵全量回歸（推薦：KG 組裝＋人工覆核回套＋kg_validate＋audit_bearings --strict-b＋46 SVG 渲染＋draft-v1＋Web App 導出與 check_refs）
python3 tools/shj/check_all.py --with-webapp

# 僅在原始見證本變動時重跑上游文本管線
python3 -I tools/shj/fetch_sources.py --manifest-only
python3 -I tools/shj/ingest.py && python3 -I tools/shj/collate.py
python3 -I tools/shj/align_witness.py && python3 -I tools/shj/classify_variants.py
python3 -I tools/shj/extract_routes.py && python3 -I tools/shj/era_frame.py && python3 -I tools/shj/kg_build.py

# 本地預覽離線 Web App（亦可直接雙擊 projects/shanhaijing/webapp/index.html 離線開啟）
python3 -m http.server 8765 --directory projects/shanhaijing/webapp
```

---

## 6. Agent 與 Skill 兩層分工

本項目依「跨語料共用 vs 古籍專屬」將 Agent 與 Skill 清晰拆分至兩個目錄：

| 層級與路徑 | Agent | Skill | 職責定位 |
|---|---|---|---|
| **全項目共用**<br/>根目錄 [`.claude/`](../../.claude/) | `textual-critic`、`entity-extractor`、`era-world-curator`、`semantic-matcher`、`cross-validator`、`devils-advocate`（共 6 名） | `source-ingest`、`witness-collation`、`transmission-error-tolerance`、`entity-graph-extraction`、`era-world-modelling`、`semantic-correlation-matching`、`observer-frame`、`graph-cross-validation`（共 8 個） | 語料無關的方法論、文本校勘、時代建模、無偏語義比對、交叉驗證與紅隊審查；不含《山海經》固定地理答案 |
| **《山海經》專屬**<br/>本目錄 [`.claude/`](.claude/) | `shj-lead`、`classic-adapter`、`atlas-renderer`（共 3 名） | `shj-era-mapping`、`classic-adaptation`、`framework-books`、`conflict-adjudication`（共 4 個） | 總控編排、五臧 26 子經與卷 6–18 適配包撰寫、`26/26 fit_coords` 寫實製圖與五步裁決級聯回寫 |

---

## 7. 權威規格與導覽索引

- **方法與規格**：[methodology-spec.md](docs/methodology-spec.md) ｜ [data-model.md](docs/data-model.md) ｜ [kg-ontology.json](data/kg-ontology.json) ｜ [source-assessment.md](docs/source-assessment.md)
- **時代庫與覆蓋**：[era-world.md](docs/era-world.md) ｜ [data/era/README.md](data/era/README.md) ｜ [civilization-coverage.md](docs/civilization-coverage.md)
- **任務、終審與紅隊**：[tasks.md](docs/tasks.md)（含 §9 交付與終審清單） ｜ [red-team.md](docs/red-team.md) ｜ [founder-priority-review.md](review/founder-priority-review.md) ｜ [findings/](findings/)
- **交付與互動**：[draft-v1/](deliverables/draft-v1/) ｜ [draft-v2/](deliverables/draft-v2/) ｜ [webapp/](webapp/index.html)（規格見 [webapp/docs/](webapp/docs/)）
