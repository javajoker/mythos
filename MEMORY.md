# Mythos 核心記憶庫 / Project Memory

> 更新：2026-12-13
> 本文件只記錄已核驗狀態與下一步，不保存未經審查的地理結論。

## 1. 已確認的方法（框架 v4.1）

- 時代窗口 **4000–1000 BCE**；所有現實對應均為競爭假說（`proposed_pending_review`），待項目發起人終審覆核。
- 基礎判斷邏輯（`docs/research-framework.md`、`projects/shanhaijing/docs/methodology-spec.md`）：
  - **五層名稱證據禁令（§3.9）**：今名、漢以後地名、先秦戰國文獻名（禹貢/爾雅/周禮/楚辭）、俗名、音轉比附一律不作定位證據。
  - **統一證據順序**：靜態地理形狀與水系拓撲 ＋ 嚴格經文八方位走向（`±22.5°` via `audit_bearings.py`，非山脈走勢） ＋ 4000–1000 BCE 物理/生態/人文特徵。
  - **名類判別（ADJ-005＋F-0022）**：山名預設同一（同經重名或屬性衝突顯式裁決拆分）；水名為性狀類名可多實例（須附實測性狀依據）；「河」採 **F-0013 規則 A**（區域性強大水系通名，黃河僅為中原鏈預設實例）。
  - **歷史變遷寫實底線**：分層交代長窗口內氣候演變（如非洲濕潤期早晚段）、核對窗口期原生生物分布（如撤銷美國境內九帶犰狳、保留北美負鼠）、區分地面可視與軌道視角、區分本地觀察者在場與遠距傳播未知。
- 比例尺採 **0.35–0.42 km/里** 三檔帶符號並列（中值 0.385）；方案②算術網格自首站前向展開，僅作否定檢核帶（G-3）；層累只解釋放大不解釋縮水（F-0008）。
- 卷六至十八地理提及復用山經節點，無法對齊者建 `status: "pending_anchor"` 佔位節點，新人文風物標 `new_entity`。
- 程序做結構驗證、數值計算、覆蓋檢查與回寫執行；LLM 做語義判斷；**human > llm > auto**（人工覆核經 `apply_review.py` 持久化於 `ledgers/review-decisions.jsonl`）。

## 2. 已完成（截至 2026-12-13）

- **文本層**：三見證本對勘、872 條 `working-text.jsonl`（869 base 條目＋3 `witness-only`；`reading_status` 仍 `unreviewed`）、448 站點、26 篇概況。
- **時代世界庫（`projects/shanhaijing/data/era/`）**：全量升級為 4000–1000 BCE 結構化卡片（`regions` 41、`region-properties` 38、`waters-era` 308 含 21 處水文/窗口外修訂、`courses` 55、`fauna-era` 158 含韓愈鱷與斑海豹並清除 10 處跨洲誤標、`cultures-era` 63 含 25 處去窗口外古文化升級、`sites` 24、`palaeo-coast.json` 9 組古環境特徵，零未定義區域碼）。
- **適配層與紅隊／走向校準**：五臧山經 26 子經全量適配包＋卷六至十八 13 卷三件套＋46 張寫實底圖 SVG 地圖；首輪六路紅隊完成（T-RT04–T-RT21 全結案）；2026-10-29 9 鏈嚴格走向重校準結案（`audit_bearings.py --strict-b` A/B 層 **0 違背**）；2026-12-12/13 完成 17 鏈方位量化審計（`F-0025`）、元數據全景審計（`F-0026`，`M-01..M-07`）與真實里程重錨／落海修復（`F-0027`，`nanci3` 13 站＋中山 12 鏈 197 站全數按 ~1.0× 真實里程落陸，`M-08..M-09`）。
- **知識圖譜 KG v1**：**4,348 節點／4,620 提及／1,316 邊／13,257 屬性**（含 `spatial.coordinates` 828 條、`era.period` 1,791 條、卷 6–18 跨卷邊 11 條與聯想/演繹屬性 40 條；13 處 `PLT/CRE/GOD/MYTH/PER` 類型修正與 19 處邊端點同步；`kg_validate.py` 0 錯）。
- **工具與 Agent/Skill**：26 支現役工具腳本（已清理廢棄與一次性 `s2t_convert.py`＋`tools/shj/data/`、`coastlines-present.json`，並將 `checklist.md` 合併至 `docs/tasks.md` §9）；Agent 與 Skill 依職責拆為兩層——根目錄 `.claude/` 保留 **6 共用 Agent＋8 共用 Skill**，`projects/shanhaijing/.claude/` 承載 **3 山海經專屬 Agent＋4 專屬 Skill**。
- **草稿與 Web App**：`deliverables/draft-v1/`（18 卷結構版）＋ `deliverables/draft-v2/`（18 卷白話版，114 張本地圖含 11 張古地理/地景復原圖，已同步 `F-0026` 科學與 §3.9 修訂）＋ `projects/shanhaijing/webapp/`（v0.2 離線 Natural Earth 50m 寫實世界底圖含舟山群島與中原/華南關鍵水系 328 陸地/367 河流＋全新世古環境疊層＋26 鏈 448 站 1:1 真實里程映射＋402/402 框架地點 100% 原典綁定＋150× 高倍縮放、子經單鏈聚焦與本鏈站點實距導覽＋41 份研究檔案＋KG 按卷分片＋時光地圖 18 水體/8 動物含自動播放）。
- **一鍵回歸與 CI**：`python3 tools/shj/check_all.py --with-webapp`（已內建 `audit_bearings.py --strict-b` 並接入 `.github/workflows/ci.yml` 自動門禁與產物零漂移校驗）。
- **發起人覆核入口**：`projects/shanhaijing/review/founder-priority-review.md`（Top 16 優先議題＋`F-0026`/`F-0027` `M-01..M-09` 宏觀對立提案）及 Web App `review.html` Top 12 快捷覆核表。

## 3. 注意事項與已知張力

- `working-text.jsonl` 基礎讀法仍為 `unreviewed`，正式定稿前須確認實質異文讀法。
- 全部映射與裁決維持 `proposed_pending_review`，待項目發起人終審確認。
- `audit_bearings.py` 已全面覆蓋 **26/26 條語義站位鏈（純網格盲區 0/26，單一真相源 `specs/{slug}-map.json` `fit_coords`）**；`beici2`/`dongci1`/`xici2`/`xici3` 之既登記結構性方位張力（`F-0017`/`F-0025`）透明列於 `specs/{slug}.json` `deviations` 待發起人終審。
- `projects/shanhaijing/review/` 存放發起人優先覆核手冊 `founder-priority-review.md`；`data/derived/review/` 存放無方向水文邊覆核表 `undirected-review.json`；`ledgers/` 存放 `cross-entry-links.jsonl`、`working-order-overrides.jsonl`、`variant-overrides.jsonl`（及後續人工覆核 `review-decisions.jsonl`）。

## 4. 下一步（依 `docs/project-plan.en.md` / `docs/project-plan.zh-Hant.md` 按發起人指導逐步推進）

- **語言規範（2026-12-13 確認）**：項目頂層與共用文檔採**英文為主語言（Primary）＋繁體中文對照**（`*.en.md` / `*.zh-Hant.md`）；書籍子項目（`projects/<corpus>/`）採**古籍原語言**（如《山海經》子項目配套全面使用繁體中文）。
- 全項目下一階段指導計劃已歸檔於 `docs/project-plan.en.md`（主）與 `docs/project-plan.zh-Hant.md`（Phase 0–4，當前均為待啟動狀態，待發起人確認後按階段推進）：
  - **Phase 0**：發起人終審 Top 12 與 `M-01..M-09`（經 Web App `review.html` ＋ `apply_review.py` 寫入 `ledgers/review-decisions.jsonl`）及關鍵實質異文校勘。
  - **Phase 1**：接入離線高程／流域、全新世海平面、古生物／礦產／碳十四遺址並建置 `audit_hydrology.py` 與 `audit_biogeography.py`。
  - **Phase 2**：Web App 宏觀對立方案切換器、寫實等高線／礦產／遺址圖層與靜態發布。
  - **Phase 3**：接入第二部 4000–1000 BCE 同期古籍（按該古籍原語言配套：殷墟甲骨文／兩河地理／古埃及邦特三選一）進行跨文獻三角驗證。
