# Mythos 項目指導與推進計劃（v4.1 → v5.0）

> [English (Primary)](project-plan.en.md) | **繁體中文**
> 建立日期：2026-12-13 · 狀態：**已規劃待發起人按階段指導啟動（尚未開始執行）**
> 協同文件：[路線圖](roadmap.md) · [2026-12 審閱與更新報告](audit-report-2026-12.zh-Hant.md) · [山海經發起人優先覆核清單](../projects/shanhaijing/review/founder-priority-review.md)

---

## 基準狀態（截至 2026-12-13）

- **《山海經》子項目 v4.1 已交付**：18 卷全量適配包（26 山經鏈＋13 框架書）、KG v1（4,348 節點／1,316 邊／13,257 屬性）、**26/26 鏈 `specs/*-map.json` `fit_coords` 單一真相源**、46 張離線 Natural Earth 50m 寫實 SVG（含舟山群島與中原／華南關鍵支流）、41 份研究檔案（含 `F-0025`/`F-0026`/`F-0027`）、150× 縮放與子經單鏈聚焦 Web App、`draft-v1/v2` 18 卷讀本（114 張本地圖），以及 9 Agent / 12 Skill 治理同步。
- **多語言原則**（詳見 [conventions.md](conventions.md)）：項目層級文檔採**英文為主語言（Primary）＋繁體中文對照**（`*.en.md` ＋ `*.zh-Hant.md`）；各書籍子項目（`projects/<corpus>/`）採**該古籍原語言**（如《山海經》子項目配套使用繁體中文）。
- **當前瓶頸與升級目標**：從「單一古籍初版假說庫（全庫 `proposed_pending_review`）」升級為「**完成發起人終審、具備獨立科學數據自動審計門禁、支援多假說可視化對比與跨古籍三角驗證的開放研究平台**」。

---

## 階段總覽與進度追蹤表

| 階段 | 主題 | 核心交付 | 預計週期 | 狀態 |
|---|---|---|---|---|
| **Phase 0** | 發起人終審閉環（定盤星） | Top 12＋`M-01..M-09` 人工裁決入帳（`review-decisions.jsonl`）＋關鍵實質異文確認 | 1–2 週 | ⬜ 待啟動 |
| **Phase 1** | 科學實證數據庫與自動審計門禁 | DEM/HydroSHEDS、全新世海平面、PBDB/Neotoma、USGS MRDS、p3k14c ＋ `audit_hydrology.py` / `audit_biogeography.py` | 2–3 週 | ⬜ 待啟動 |
| **Phase 2** | Web App 對立方案對比與寫實地形層 | 宏觀對立方案切換器、離線等高線／礦產／遺址圖層、靜態發布與讀本輸出 | 1–2 週 | ⬜ 待啟動 |
| **Phase 3** | 第二部古籍接入與跨文獻三角驗證 | 新增第二部 4000–1000 BCE 同期語料（依該古籍原語言配套：甲骨文／兩河／古埃及三選一）並同圖疊加比對 | 3–4 週 | ⬜ 待啟動 |
| **Phase 4** | 持續治理與 v1.0 公開發布 | 三合一自動門禁 CI、常態化 `human > llm > auto` 覆核、v0.5→v0.8→v1.0 發布 | 長期 | ⬜ 待啟動 |

```mermaid
flowchart LR
  P0["Phase 0: 發起人終審閉環 (1–2週)"] --> P1["Phase 1: 科學數據庫與自動審計 (2–3週)"]
  P1 --> P2["Phase 2: Web App 對立比較與地形層 (1–2週)"]
  P2 --> P3["Phase 3: 第二部古籍跨文獻驗證 (3–4週)"]
  P3 --> P4["Phase 4: 公開發布與持續治理 (長期)"]
```

> **執行順序原則**：優先完成 **Phase 0（核心錨點人工裁決）**，或採「Phase 0 人工審閱 ＋ Phase 1.1 離線高程／水文工具」雙線並行；避免在 `M-01..M-09` 尚未拍板前，將大量下游層建立在不確定的假說基準上。

---

## Phase 0：發起人終審閉環（定盤星，預計 1–2 週）

**目標**：對影響全局的 12 項高優先議題（`PR-01..PR-12`）與 9 項宏觀對立方案（`M-01..M-09`）做出發起人裁決，並將影響里程、方位與水名的實質異文從 `unreviewed` 推進至 `reviewed`。

### 具體任務
- [ ] **P0-1 核心宏觀錨點裁決**：依 [founder-priority-review.md](../projects/shanhaijing/review/founder-priority-review.md) 與 Web App `review.html`／`adjudications.html`（重點：`F-0007`、`F-0014`、`F-0017`、`F-0019`、`F-0025`、`F-0026`、`F-0027`），優先拍板 4 大十字路口：
  1. **`M-01`（西三）**：維持吉薩—撒哈拉錨（已撤回前 6 世紀阿蒙神諭論據），或並列／改測塔里木—崑崙北麓本土線？
  2. **`M-02`（東山經）**：維持美洲四鏈並保留古巴／佛州生物地理衝突存疑，或重測東亞東岸—島弧方案？
  3. **`M-08`（南二）**：維持 `F-0015` 天目山→舟山（接受東段 10.5× 壓縮），或改採起點西移至川西橫斷山？
  4. **`PR-06/07/08`（結構性方位偏折）**：確認 `dongci1`、`beici2`、`xici2`、`xici3` 既登記之 `deviations` 豁免與 `M-09`（`中二/四` 伊洛河源張力）。
- [ ] **P0-2 人工決定持久化回寫**：在 Web App 標記「採納／存疑／否決」→ 匯出 `review-actions.jsonl` → 執行：
  ```bash
  python3 tools/shj/apply_review.py review-actions.jsonl
  python3 tools/shj/check_all.py --with-webapp && python3 tools/shj/audit_bearings.py --strict-b
  ```
- [ ] **P0-3 關鍵實質異文校勘**：依 `data/derived/variant-classes.jsonl` 優先審定影響方位、里程與水名的實質異文，寫入 `projects/shanhaijing/ledgers/variant-overrides.jsonl`，分批將 `working-text.jsonl` 升級為 `reviewed`。

### 驗收標準（Exit Gate）
- `projects/shanhaijing/ledgers/review-decisions.jsonl` 完整落盤 Top 12 與 `M-01..M-09` 發起人決定。
- 若有宏觀路線調整，依 `shj-lead` 五步結案法完成單一真相源（`specs/*-map.json`）與全倉同步，回歸全綠。

---

## Phase 1：科學實證數據庫升級與自動化審計門禁（預計 2–3 週）

**目標**：將 `projects/shanhaijing/data/era/` 升級為具獨立科學數據支撐的離線實證層，並將高程、水文、古生物與礦產核驗程式化接入 CI，從機制上杜絕 `F-0026`／`F-0027` 類硬錯再發。

### 具體任務
- [ ] **P1-1 高程與水文分水嶺驗證（ETOPO 2022 / Copernicus DEM ＋ HydroSHEDS / HydroBASINS）**
  - 抽取精簡離線 `data/era/elevation-grid.json` 與 `watersheds.json`。
  - 建立 `tools/shj/audit_hydrology.py`：自動核對每站海拔合理性（防 §3.6 雪線倒置）、陸地／海島歸屬（防無故落海）、`waters-era.jsonl` `mouth` 外鍵與流域分水嶺一致性。
- [ ] **P1-2 全新世海岸線與古水系精準化（ICE-6G / PaleoMIST ＋ Drake / Breeze 古水系 GIS）**
  - 以具學術出處的 4000 / 2500 / 1000 BCE 海岸線與古湖多邊形，取代 `palaeo-coast.json` 與 `timelapse.json` 中的示意幾何（渤海海侵、古太湖、波斯灣烏爾海岸、古乍得巨湖、博德萊古水系、綠色阿拉伯古河網）。
- [ ] **P1-3 全新世古生物與礦產實證層（Neotoma / PBDB ＋ USGS MRDS）**
  - 補建 `flora-era.jsonl`、`minerals-era.jsonl`，升級 `fauna-era.jsonl` 全新世分布來源。
  - 建立 `tools/shj/audit_biogeography.py`：自動比對各站 `CRE`/`PLA`/`MIN` 主張與對應宏區的窗口期原生分布及礦床帶，攔截跨洲誤植、孤島無貓科與晚近代引種。
- [ ] **P1-4 全球 4000–1000 BCE 考古遺址對稱擴充（p3k14c ＋ ArchaeoGLOBE）**
  - 將 `data/era/sites.jsonl` 由 24 處擴充至 **120+ 處**全球對稱遺址（附碳十四年代區間與生業／冶金標記），提供客觀「觀察者在場」與晚出技術（`later_stratum`）斷代基準。

### 驗收標準（Exit Gate）
- `tools/shj/check_all.py` 與 `.github/workflows/ci.yml` 納入 `audit_bearings --strict-b` ＋ `audit_hydrology.py` ＋ `audit_biogeography.py`，全量通過且 0 未記錄異常。

---

## Phase 2：Web App 進階視覺化與「多假說對比」平台（預計 1–2 週）

**目標**：將 Phase 0 的人工裁決與 Phase 1 的真實地形、礦產與考古遺址帶入純離線 Web App，實現可視化的多假說對比與公開交付。

### 具體任務
- [ ] **P2-1 宏觀對立方案切換器（Macro Rival Switcher）**：於 `index.html` 支援一鍵切換／疊加比較主案與對立提案（`M-01`、`M-02`、`M-08` 等），即時對照兩案的逐腿里程比、方位合規率與物產吻合數。
- [ ] **P2-2 離線寫實地形層與礦產／考古遺址圖層**：將 Phase 1 簡化高程等高線／分層設色接入 `world-basemap-ne.json`（100×–150× 放大中山區時清晰呈現秦嶺／嵩山／大別山／巫山地形），並新增「4000–1000 BCE 考古遺址」與「礦產成礦帶」開關圖層。
- [ ] **P2-3 靜態發布與讀本輸出**：配置 GitHub Pages / Cloudflare Pages 零後端離線發布，並提供 `draft-v2` 18 卷圖文讀本的單冊／全冊排版輸出流程。

### 驗收標準（Exit Gate）
- 瀏覽器實測全站頁面（含對立方案切換、150× 地形層與移動端），0 console 錯誤、0 網路失敗、維持 100% 離線可用。

---

## Phase 3：第二部古籍接入與跨文獻三角驗證（預計 3–4 週）

**目標**：驗證 Mythos 多語料架構（`projects/<corpus>/`）的可複用性，並利用 **4000–1000 BCE 同期獨立古籍**（依該古籍原語言建立配套）對《山海經》世界地圖進行外部三角驗證。

### 候選語料（啟動時由發起人三選一作為首個樣板）

| 選項 | 候選古籍語料 | 年代（窗口內） | 對《山海經》的核心驗證價值與子項目語言 |
|---|---|---|---|
| **選項 A** | **殷墟甲骨文地理與田獵動物語料** | ~1250–1046 BCE | 唯一同期中國一手文字實錄：獨立驗證華北象/犀/兕/麋/鼉分布、河流水名與商代方國方位（子項目語言：繁體中文） |
| **選項 B** | **兩河蘇美爾—阿卡德地理語料**（*Sargon Geography* / *Enki* / Dilmun–Magan–Meluhha） | ~2300–1200 BCE | 直接攻克 **`F-0007` 兩河文明空檔**，建立兩河—波斯灣—阿曼—印度河獨立坐標系（子項目語言：蘇美爾/阿卡德語轉寫＋英文） |
| **選項 C** | **古埃及邦特遠征與西部沙漠綠洲文獻** | ~2500–1450 BCE | 直接獨立檢驗 **`ANC-01` 與 `xici3`**（吉薩、紅海、西部沙漠綠洲與邦特動植物）（子項目語言：古埃及語轉寫＋英文） |

### 具體任務
- [ ] **P3-1 建立新語料骨架**：建立 `reference/<corpus>/` 原始開源快照與 `projects/<corpus>/` 規格、本體與任務檔（不改動公共 Agent/Skill 核心規則）。
- [ ] **P3-2 共享時代世界映射與紅隊**：複用 `source-ingest` → `entity-graph-extraction` → 共享 `data/era/` 完成遮蔽匹配與紅隊審查。
- [ ] **P3-3 跨語料同圖疊加與交叉報告**：於 Web App 支援多語料圖層疊加，產出跨語料交叉驗證專項報告（`X-0001`）。

### 驗收標準（Exit Gate）
- 第二部古籍跑通全閉環，並在同一張 4000–1000 BCE 地圖上完成與《山海經》的獨立交叉比對。

---

## Phase 4：持續治理與版本發布（長期維運）

- **里程碑版本規劃**：
  - **v0.5**：完成 Phase 0（發起人終審結案）＋ Phase 1（三合一科學自動審計門禁上線）。
  - **v0.8**：完成 Phase 2（Web App 對立方案切換＋真實地形與遺址圖層＋靜態線上發布）。
  - **v1.0**：完成 Phase 3（第二部古籍跨文獻三角驗證上線）。
- **常態治理機制**：CI 持續強制 `audit_bearings` ＋ `audit_hydrology` ＋ `audit_biogeography` ＋ `git diff --quiet`；全部人工裁決統一沉澱於 `ledgers/review-decisions.jsonl`，確保 `human > llm > auto` 永不回退。

---

## 啟動前待發起人確認的 3 項決策

1. **推進節奏**：先單獨完成 Phase 0 終審，或採「Phase 0 人工審閱 ＋ Phase 1.1 高程／水文工具」雙線並行？
2. **工程優先次序**：先落實 Phase 1（科學數據與自動審計），或先落實 Phase 2（Web App 對立方案切換器）來輔助 Phase 0 人工裁決？
3. **Phase 3 第二部古籍選擇**：選項 A（殷墟甲骨文）／選項 B（兩河地理）／選項 C（古埃及邦特與綠洲）三者擇一。
