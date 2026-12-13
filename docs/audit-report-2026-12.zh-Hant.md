# Mythos 全項目審閱與更新報告（2026-12-12）

> [English (Primary)](audit-report-2026-12.en.md) | **繁體中文**
> 本報告彙整針對 Mythos 倉庫（含《山海經》子項目之工具、Agent/Skill、映射舉證、知識庫、配圖草稿、項目文檔與 Web App）的系統性審閱結果與實際落地優化記錄。

---

## 一、審閱總覽（第一階段：非 App 項目文件）

| 維度 | 審閱發現核心問題 | 已落地優化與驗證 | 對應提交 |
|---|---|---|---|
| **1a. 工具、Agent 與 Skill** | 4 支一次性/廢棄腳本存有非冪等破壞風險；`kg_edges_build`/`kg_framework_build` 遇錯仍先寫盤；`apply_review` 改動會被 `check_all` 覆寫丟失；`audit_bearings` 有 16 處 B 層誤報與 17 鏈純網格盲區；`s2t_convert` 含錯字與域詞典被覆蓋 bug；`palaeo-geographer` 與 `civilization-scout` 職責割裂、`name-semantics` 與 `shj-era-mapping` 過時且與 §3.9/10-29 規範衝突 | 刪除 4 支廢棄腳本；修復 17 處工具缺陷並把人工覆核持久化至 `ledgers/review-decisions.jsonl`；`audit_bearings --strict-b` A/B 層 **0 違背**；Agent 10→9（合併 `era-world-curator`）、Skill 13→12（合併 `name-semantics`、重寫 `shj-era-mapping` v4.1），統一五層名稱禁令與歷史變遷舉證底線 | `4e95037` |
| **1b. 現實世界映射與歷史變遷舉證** | 5 條重校準鏈（`nanci1/2`, `beici1`, `dongci2/3`）殘留 30+ 條舊址 `WAT`/`LND` 與 19 處舊 `coords`；5 張概要圖未全開 `fit: true`；KG 殘留 28 條過期 `anchors.jsonl` 舊屬性；`findings/` 存在多處科學/古生物/幾何硬錯（美國九帶犰狳、阿斯旺 200 km 誤算、洞庭殘留祠牲與缺全新世演變、理查特衛星視角與非洲濕潤期分層張力、山東「縮水」比值倒置） | 全量同步 5 鏈水體/地標與 5 張概要圖（零溢出）；刪除 3 份過期遺留檔並清除 28 條舊錨點屬性；更新 `conflict-resolutions.md` 與 13 份 `findings/`，補齊歷史變遷分期、古生物原生分布核驗與 17 鏈方位盲區留痕 | `be908fd` |
| **1c. 圖片、標題與說明** | `draft-v2/images/` 含 5 對字節重複圖、1 處無副檔名截斷檔名、3 張已否決舊址孤兒圖與 3 張已撤銷舊說配圖；`book-04` 5 處標題與 `book-03` 1 處標題仍為重校準前舊說；南二（0 張）、東四（0 張）、中山（0.04 張/條）、大荒東（0.06 張/條）配圖嚴重不足 | 合併 5 對重複圖、修復截斷檔名、清除 6 張過期/孤兒圖、修復 6 處舊標題與錯字、重新掛載既有實景圖 2 張（四姑娘山、納木錯）並新增 11 張古地理與地景復原意象圖（明確標註復原屬性）；全書 **114/114 張圖零斷鏈、零孤兒、零重複** | `2d645c3` |
| **1d. 山海經知識庫（KG＋時代世界庫）** | `data/era/` 全表缺 `from/to/state/source`，缺重校準區域水系/物種/文化，有 8 個未定義區域碼，且規劃中的 `sites.jsonl`/`palaeo-coast.json` 缺失；KG 中 23/27 謂詞為 0（缺 `spatial.coordinates`/`era.period`）、2 條邊狀態非法（`adjudicated`）、卷 6–18 零聯想/演繹屬性且 43 對同名實體未建跨卷邊 | `data/era/` 全表升級 4000–1000 BCE 欄位、補齊水系/物種/文化並標記窗口外參照，新建 `sites.jsonl`（24 卡）與 `palaeo-coast.json`（9 組古環境特徵），零未定義區域碼；KG 擴充至 **4,348 節點／1,316 邊／13,257 屬性**（含 `spatial.coordinates` 828、`era.period` 1,791、卷 6–18 跨卷邊 11 與聯想/演繹屬性 40）；`kg_validate` 0 錯 | `cb5ab97` |
| **1e. 項目文檔同步** | `CLAUDE.md`/`README.md`/`methodology-spec.md §8`/`roadmap.md`/`red-team.md` 仍停留在階段 0 或自相矛盾；`methodology-spec.md` §3 編號錯亂；`tasks.md` 兩個 `## 6.` 與重複任務 ID；`civilization-coverage.md` 正文總表仍為 10/23 舊路線 | 全量同步 12 份核心項目文檔，修復全部編號錯亂、重複 ID、失效檔名引用與過期統計數字 | `024fcf6` |

---

## 二、核心修改明細

### 1. 工具與 Agent/Skill 梳理結果

- **刪除腳本（4 支）**：`tools/shj/embed_draft_maps.py`（失效）、`tools/shj/apply_recal.py`（一次性且非冪等、只改 MTN 導致 WAT 殘留）、`tools/shj/reanchor_grids.py`（一次性且非冪等）、`tools/shj/localize_draft_images.py`（硬編碼本機代理）。
- **核心修復（17 支腳本）**：
  - 安全性：`kg_edges_build.py` 補回缺漏的 `break` 並改為先驗證零錯誤再寫盤（`kg_framework_build.py` 同）；`apply_review.py` 改寫持久化帳本 `ledgers/review-decisions.jsonl`，避免 `check_all.py` 重建 KG 時靜默抹除人工覆核決定。
  - 正確性：`audit_bearings.py` 複用 `cn_numerals.parse` 並修復複合腿/異體字解析，B 層誤報由 16 歸 0，並新增退出碼與 C 層語義覆蓋診斷；`s2t_convert.py` 修正 `皇後→皇后` 與域詞典優先級；`blind_pack.py` 補上繁體「東」遮蔽；`kg_readings_build.py` 修正跨條目表格後綴；`render_overview_map.py` 去除重複 `id="mapclip"` 並修復轉義與面板覆寫。
- **Agent/Skill 合併與去污染**：
  - 合併 `palaeo-geographer.md` ＋ `civilization-scout.md` → `era-world-curator.md`（使古環境變遷與窗口期人類觀察者在場聯合建模）。
  - 合併 `name-semantics/SKILL.md` 至 `semantic-correlation-matching/SKILL.md`；重寫 `shj-era-mapping/SKILL.md` 為 v4.1 總控索引；將公共 Agent/Skill 中的 SHJ 專用路徑移回 SHJ 專用 Skill。

### 2. 歷史變遷舉證邏輯強化（`findings/` 關鍵勘誤）

1. **古生物原生分布核驗（F-0019）**：撤銷「九帶犰狳在公元前 4000–1000 年分布至美國德州/佛州/阿巴拉契亞」之錯誤論據（其 1850s CE 始北擴入美），保留北美原生有袋類**弗吉尼亞負鼠（*Didelphis virginiana*）**；同時將山東里程否決的錯誤說法「10–14× 縮水」更正為「10–14× 過度放大（遠超核心區 4–8× 層累帶）」。
2. **幾何與方位誠實留痕（F-0017／AUDIT-2026-10-29）**：勘誤阿斯旺距吉薩為 **~680 km 南偏東**（原記 200 km 誤算 3.4×），將其與西三西行鏈反向張力顯式升級為 `strong_directional_conflict`；同時公開 17 條尚無 `fit_coords` 鏈的純網格審計盲區（暴露 `beici2` 與 `dongci1` 的真實方位張力）。
3. **全新世湖泊與氣候分期（F-0013／F-0021／F-0024／ADJ-002）**：
   - F-0021 撤回殘留的「糈用稌（稻米祭）互證」，並對稱補入 4000–1000 BCE 雲夢—洞庭河網湖沼狀態（對齊 F-0015 太湖演變口徑）。
   - ADJ-002 與 F-0013 顯式登記兩項張力：(a) 理查特構造 40 km 尺度的地面步行觀測限制（不得以衛星俯視充當地面目視）；(b) 非洲濕潤期早段古水系（~4000–3000 BCE）與晚段橫貫北非大流沙（~2500–1000 BCE）的跨期層累。
   - F-0024 將高阿特拉斯圖卜卡勒「冬夏有雪」限縮為全新世暖期背景下的高海拔背陰殘雪／晚全新世轉涼軟支持。

### 3. 知識庫與配圖查漏補缺量化對比

| 指標 | 審閱前 | 優化後 | 變化 |
|---|---:|---:|---|
| 現役工具腳本（`tools/shj/*.py`） | 30 | 26 | 刪除 4 支廢棄/一次性腳本，修復 17 支 |
| Agent / Skill 數量 | 10 / 13 | 9 / 12 | 消除重複與過期規則，統一 v4.1 口徑 |
| `audit_bearings.py` B 層不符 | 16 | **0** | 全部解析缺陷歸零並納入 `check_all` |
| `data/era/` 時代窗口元數據覆蓋 | 0% | **100%** | 全表補齊 `from/to/state/source`，0 未定義區域碼 |
| `data/era/sites.jsonl` & `palaeo-coast.json` | 0（缺失） | **24 遺址 ＋ 9 古環境特徵** | 正式建庫並提供 Web App 古環境疊加層 |
| KG 邊數 / 非法狀態邊 | 1,305 / 2 | **1,316 / 0** | +11 條跨卷邊；`adjudicated` 改合法 `accepted` |
| KG 屬性數（含坐標與窗口） | 10,626 | **13,257** | 新增 `spatial.coordinates` 828、`era.period` 1,791、卷 6–18 賦義/功用 40；移除 28 條過期舊錨 |
| `draft-v2` 配圖（重複／孤兒／斷鏈） | 114（5 重複 / 5 孤兒 / 1 截斷） | **114（0 / 0 / 0）** | 清理舊說圖並新增 11 張古地理/地景復原圖 |

---

## 三、第二階段：山海經 Web App 寫實地圖、1:1 正式映射與界面交互優化

### 1. 審閱發現與核心重構

| 維度 | 審閱發現核心問題 | 已落地優化與實測驗收 |
|---|---|---|
| **2b. 寫實世界底圖** | 舊 `basemap.json` 僅 279 頂點、17 條開放藍折線，完全缺失南美洲、澳洲、東南亞群島、馬達加斯加、格陵蘭、裡海/貝加爾/五大湖與主要水系；無陸地填色與地形層次；`lat1=72°` 裁切 76°N 章尾山 | 建置離線 Natural Earth 50m 簡化矢量底圖 `data/era/world-basemap-ne.json`（194 KB，零外部依賴）：**315 閉合陸地多邊形**（格陵蘭於 `-25°` 精準裁切無撕裂）、**275 湖泊**、**359 河流**（含聖約翰斯河與阿特拉托河）、**14 地形暈渲**、海洋漸層與 **9 組 4000–1000 BCE 全新世古環境疊層**；視域擴至 `-48°..80°N` |
| **2b. 正式映射 1:1 對應** | 17 條非重校鏈退回 `0.385` 算術網格導致 `dongci1` 掉入大西洋、`zhongci8/11` 掉入黃海、`zhongci5` 飄至青海、`beici2` 飄至甘肅；402 框架點有 203 個 `entry: null`、32 個跨卷錯配；8 處山站誤配條目；`beici1` 跳接未以虛線標示；`timelapse.json` 有 5 處地理/條目錯配（阿特拉斯獅誤置兩河） | 新建 `specs/semantic-coords-17chains.json` 對齊全部 17 鏈 284 站至 `primary_candidate` 正式山系，**26 鏈 448/448 站全數落於真實陸地且直連 `entry`/`node`/`modern`/`conf`**，並提供「對比 0.385 理論里程網格」開關與 `breaks` 跳接虛線；**402/402 框架地點 100% 精準同卷綁定**（0 空值、0 錯配）；修正 `timelapse.json` 全部 5 處錯誤（阿特拉斯獅遷回摩洛哥阿特拉斯山、羅布泊 `SHJ-03-1-017`、岷山大象 `SHJ-05-9-002` 等） |
| **2a. 導出與離線一致性** | `webapp_export.py` 不生成 `.js` 離線回退檔（7/8 過期）、不覆寫舊 SVG（39/46 過期）、不清理孤兒圖（5 張殘留）、`manifest.maps` 被覆寫、`unresolved` 全 869 條皆空、`adjudications.json` 殘留失效 `../docs/` 連結 | 重寫 `tools/shj/webapp_export.py` 與 `webapp/check_refs.py`：自動同步全部 9 份 `.json`/`.js`、SHA256 同步 46 張 SVG 並清理孤兒圖、補齊 `unresolved` 抽取（82 條）、新增輕量 `graph-index.json`（830 KB 替代 4.6 MB 全圖）、重寫 `../docs/` 連結；`check_all.py --with-webapp` 全項通過 |
| **2a. 交互、性能與無障礙** | `map.js`/`timelapse.js` 拖曳有寬高比漂移且重複約 220 行代碼；點擊忽略隱藏圖層；比例尺固定 17°N；無搜尋定位與縮放鈕；缺雙向地圖跳轉；卷五 14 張圖縱向堆疊；`entities.html` 每次按鍵對 4.6 MB 全圖跑 `JSON.stringify`；詳情卡/燈箱缺鍵盤無障礙；移動端地圖塌陷且面板遮擋 | 抽取共享地圖引擎 `js/map-core.js`（修復拖曳漂移、rAF 節流、動態中心緯度比例尺、縮放工具列、漸進標籤 LOD、站內搜尋與 URL 深鏈 `?entry=`/`?chain=`/`?lon=&lat=`）；打通地圖↔分卷↔事物詳情↔關係圖譜雙向「在地圖上定位」跳轉；卷五改為單列可捲動無障礙分頁圖庫；`entities.html` 改讀 `graph-index.json`＋140ms 防抖＋鍵盤可聚焦篩選鈕；改用原生 `<dialog>` 燈箱、響應式表格容器、移動端圖層/圖例折疊鈕、WCAG AA 對比度修復與全站快取版本統一（`?v=20261212`） |

### 2. Web App 量化改進與瀏覽器實測結果

| 指標 | 審閱前 | 優化後 |
|---|---:|---:|
| 底圖矢量精度 | 279 頂點 / 17 折線（缺南美/澳洲/東南亞/水系） | **315 閉合陸地 / 275 湖 / 359 河 / 14 地形 / 9 古環境** |
| 山經站點 1:1 正式映射＆條目綁定 | 9/26 鏈重校；8 站誤開錯條目 | **26/26 鏈（448/448 站）1:1 落陸且 0 錯配** |
| 框架地點同卷條目精準綁定 | 167/402（203 空值 + 32 跨卷錯配） | **402/402（100%，0 空值、0 錯配）** |
| 過期 SVG / 過期 `.js` / 孤兒配圖 | 39 / 7 / 5 | **0 / 0 / 0**（由 `check_refs.py` 強制核驗） |
| 條目 `unresolved` 存疑抽取 | 0 / 869 | **82 / 869** |
| `entities.html` 首次載入量 | 4.6 MB（`graph.json`） | **830 KB**（`graph-index.json`，5.5× 減重） |
| 本地瀏覽器實測（5 頁全檢） | — | **`index` / `timelapse` / `book?book=05` / `entities`+`entity` / `about` 全部通過；0 console 錯誤、0 HTTP 4xx/5xx** |

---

## 四、第三階段：全項進階優化落實（2026-12-13）

按審閱建議順序完成全部 10 項進階優化：

1. **46 張靜態分卷 SVG 統一寫實底圖（`4361816`）**：新增共享渲染模組 `tools/shj/basemap_ne.py`，將 `render_nanci_map.py` 與 `render_overview_map.py` 全部接入 `world-basemap-ne.json`（Natural Earth 50m 閉合陸地、海洋漸層、地形暈渲、湖泊與河流），同步修復負經緯度座標標示與概要圖 `breaks` 虛線，全 46 張 SVG 零溢出並同步至 `webapp/maps/`。
2. **首頁地圖沿鏈漫遊、經別／把握度篩選與鍵盤細節（`90ea136`）**：詳情卡新增「◀ 上一站 / 全鏈 / 下一站 ▶」沿線漫遊條；圖層面板新增五經路線快篩（全/西/中/北/東/南）與框架地點把握程度篩選；地圖搜尋框補齊 `↑`/`↓` 方向鍵導覽；微調窄屏移動端比例尺與縮放鈕間距。
3. **關係圖譜 1-hop 離線可視化 ＋ 時光地圖東亞案例與自動播放（`926df6f`）**：`kg.html` 單實體頁頂部新增純離線 SVG 1-hop 放射狀關係圖（支援點擊節點沿圖譜漫遊）；`timelapse.json` 擴充至 18 個古水體＋8 種野生動物（新增古渤海海侵帶、具區—古太湖、古雲夢—洞庭、古波斯灣、揚子鱷、中國大鯢）並新增「▶ 自動播放／⏸ 暫停」控制鈕。
4. **知識圖譜按卷分片按需載入（`e96c774`）**：`webapp_export.py` 產出 `graph-edges.json`（210 KB）與 18 份 `data/graph-shards/book-NN.json`（42 KB–1.2 MB）及對應 `.js` 離線回退檔，`kg.html` 與 `entity.html` 不再整包載入 4.6 MB `graph.json`，首開載入量大幅減輕。
5. **17 鏈方位專項量化審計（`F-0025`）、兩河空檔古地貌補證（`F-0007`）與發起人優先覆核閉環（`1cf8a8b`）**：完成全部 17 條非重校鏈 265 條方位腿的實測統計與 A/B/C 分組裁決提案（[F-0025-17chains-bearing-review.md](../projects/shanhaijing/findings/F-0025-17chains-bearing-review.md)）；補入波斯灣全新世海侵古地貌佐證（[F-0007-mesopotamia-gap-survey.md](../projects/shanhaijing/findings/F-0007-mesopotamia-gap-survey.md)）；建置 [founder-priority-review.md](../projects/shanhaijing/review/founder-priority-review.md)（Top 16 優先議題）並升級 `review.html` 內嵌 Top 10 快捷定位覆核表。
6. **CI 自動化門禁（`.github/workflows/ci.yml`）**：每次 push/PR 至 `main` 自動執行 `check_all.py --with-webapp`、`audit_bearings.py --strict-b` 與產物零漂移檢查（`git diff --quiet`）。

---

## 五、第四階段：地理、人文與特產映射元數據全景審計（F-0026，2026-12-13）

針對 `projects/shanhaijing/data/era/*.jsonl`、五藏山經 26 條適配包、海經／大荒經 13 卷框架書、白話讀本（`draft-v2`）與 Web App 導出資料，展開涵蓋**地理水文、特產（動物/植物/礦物/古氣候）、人文考古與方法論合規**的全面專項審計，所有發現與 7 項宏觀對立方案歸檔於 [F-0026-metadata-domain-audit-2026-12.md](../projects/shanhaijing/findings/F-0026-metadata-domain-audit-2026-12.md)。

### 1. 已直接落地的硬錯修復與科學舉證升級

- **地理與水文拓撲**：
  - `waters-era.jsonl`（21 筆修訂）：將倒流錯誤的 `wadi_howar_megachad`（Wadi Howar 實向東入尼羅河）更正為博德萊—沙里河古匯流系統 `bodele_chari_megachad`（並同步更正 `timelapse.json` 的 `洋水`）；修復 4 處無效 `mouth` 外鍵（`st_lawrence`/`susquehanna`/`okeechobee_indian_lagoon`）；補齊 5 條內流河 `endorheic: true`；將戰國鴻溝（360 BCE）與法老運河（~600 BCE）改標 `out_of_window_reference`；修正 `liao`/`kafue` 區域與流向、全新世古河口（黃河/長江/兩河）與 `ghaggar_hakra`/`tamanrasset` 衰退期。
  - `specs/semantic-coords-17chains.json` 與 3 條重校鏈規格（`nanci1`/`dongci2`/`dongci3`）：將落海站點（`nanci1` #9、`dongci2` #10–#13、`dongci4` #7–#8）與海岸內偏站點（`dongci3` #6–#9、`xici3` #19/#22–#23）移回真實陸地／對應地貌，消除 `zhongci1/6/7/8/9/11/12`、`beici2`、`xici2` 120°–180° 方位倒走；`audit_bearings.py --strict-b` 維持 **0 違背**。
  - 修復 `beici3` `景山`（改鹽湖北岸峨嵋嶺—鳴條岡並補正 `leg` 南 300 里）、`zhongci8` `綸山`（東北 350 里）、`beici1` `求如`（太岳山西坡＋去重 24 條重複 `conflicts`）、`beici2`/`xici2`/`xici3`/`xici4`/`nanci2`/`zhongci4..12` 多處水文硬傷與重校前殘留舊地名。
- **特產（動植物、礦物與古氣候）**：
  - `fauna-era.jsonl`（22 處修訂，總計 **158 種**）：撤銷 #87 犰狳的 `NAM` 標籤並清除 10 處跨洲區域誤標，補全揚子鱷/雙角犀/穿山甲/綠孔雀/美洲豹/巨蜥/尼羅鱷/黿鱉/雪豹/鴕鳥的全新世分布，新增**韓愈鱷（*Hanyusuchus sinensis*）**與**斑海豹（*Phoca largha*）**。
  - 全面清除生物地理與學名硬錯：`dongci2` 餘峩「犰狳」改**北美負鼠**、`dongci3` 撤銷虛構的「古巴美洲豹」、`dongci4` 補記佛州前哥倫布無馬無野豬與喀斯特無原生金玉地質張力；移除山西河馬/角馬、蒙古海產河豚、黃土高原江豚、河南駝鹿、秦嶺犛牛（改**羚牛**）、舟山林雕；修正 `鱯`（鯰魚非龜鱉）、`印度紫檀`→**喜馬拉雅黃檀**、火烈鳥非食魚、`book18` 撤銷「食葉蛇」、`book13` `陵魚`升級為渤海—黃海原生**斑海豹**、`book09` `楊桃`→獼猴桃屬、`食䳼`→海鳥非牡蠣、`book10` `兕`→爪哇犀；修正 `beici1/2/3` 違背 §3.6 的雪線倒置；撤銷 `zhongci9` 窗口期「塊煉鐵」並將 `SHJ-05-13-001` 標記為戰國—漢代鐵器編纂層。
- **人文考古、方法論合規與 KG 類型同步**：
  - `cultures-era.jsonl`（25 處升級）：將 15+ 個晚於 1000 BCE 的種子標籤（桑迦姆、東山、霍普韋爾、因紐特、阿伊努、查文、諾克、百越、儋耳、濊貊、吐火羅、弗里吉亞、貝都因等）全面升級為真實 4000–1000 BCE 考古文化（阿伊努改標 `out_of_window_reference`）。
  - 嚴格執行 §3.9 五層名稱禁令與年代分層：撤回錫瓦阿蒙神諭（~570 BCE）、卡納克羊首獅身像倒置說、`book18` `天毒=身毒` 與 `釘靈=丁零` 音譯取證、`book14` `鐵漿染齒` 與跨太平洋/極圈 `黍食` 論證；標記 `叔均始作牛耕` 為 `later_stratum`；強化陶寺觀象台冬夏至曆法實證；落實 `book06..18` G-1 置信度封頂與 13 處節點類型修訂（`PLT/CRE→PLA`、`GOD/MYTH→PER/AST`、`PER→POL`），並同步更新 19 處邊表與跨條目連結 ID。
- **白話讀本與 Web App 同步**：同步更新 8 卷 `draft-v2/book-*.md`、`webapp/data/timelapse.json`、`review/founder-priority-review.md`、`webapp/js/app.js`（Top 11 優先議題）與 `webapp/about.html`（40 份研究檔案），全鏈重建並通過 `check_all.py --with-webapp` 與 `audit_bearings.py --strict-b`。

### 2. 七項宏觀對立映射提案（`M-01..M-07`，保留現行錨點並交發起人裁決）

依 `human > llm > auto` 原則，未擅自推翻既裁決宏觀錨點，而在 `F-0026` 與 `founder-priority-review.md` 正式提出 7 項更符合地理與歷史演變推理的對立方案供創始人終審：`M-01` 西三昆侖—玉山（撤回神諭證據／並列塔里木—崑崙北麓）、`M-02` 東山經古巴與佛州生物地理硬衝突對立線、`M-03` 西二水文 900 km 斷裂縮窄案、`M-04` 昆侖虛理查特構造多期層累對立案、`M-05` 海外東經虎類與繩文文化校正案、`M-06` 大荒東/北經「黍食」華北農作圈歸屬案、`M-07`《海內經》戰國—秦漢晚出增補層分層案。

### 3. 真實里程重錨、落海修復與高倍地圖交互升級（F-0027，2026-12-13）

按發起人方法論指令（「每座山位置須符合原文里程數並參照真實地理與歷史演變，不採均勻壓縮；若進海則往南北尋標並反向平移起點」），新增 [F-0027-mileage-reanchoring-and-ocean-audit-2026-12.md](../projects/shanhaijing/findings/F-0027-mileage-reanchoring-and-ocean-audit-2026-12.md)：
- **`nanci3` 落海重校**：將 4 站落海且壓縮 1.84× 的舊案，按 `0.355 km/里` 反向西移起點至滇西高黎貢南麓（`97.70°E, 24.30°N`）並北抬至華南連續山帶，直抵閩南博平嶺沿海（`117.66°E, 24.55°N`），**13/13 站全落陸、0 方位違背、每腿 1.00× 真實里程**。
- **中山經 12 鏈真實里程展開**：修正 `semantic-coords-17chains.json` 中均勻壓縮（如 `中十一` `几山` 350 里被壓成 7.7 km = 17.5×、`中五` 19×、`中七` 15.1×），透過起點西移（`中十一` 起點移至米倉山—漢中南緣 `106.30°E`，終點 `几山` 實展 124 km 落於馬鞍山—南京南郊；`中五` 西傾山→鞏義洛汭；`中七` 華山東→嵩山→新鄭），全中山 197 站全落陸且全腿收斂至 **0.99×–1.15× 真實里程**；將 `nanci2` 東段 10.5× 壓縮與 `zhongci2/4` 伊洛河源張力列為 `M-08`/`M-09` 待裁決。
- **底圖與 Web App 升級**：離線底圖補繪 **13 座舟山群島島嶼輪廓**（總陸地 328）與 **8 條中原／華南關鍵支流**（漢水、淮河、洛河、伊河、汝河、湘江、贛江、西江；總河流 367）；Web App 最高縮放由 `28×` 提至 **`150×`**、修正實際視口中心緯度比例尺與 `0.2°/0.5°` 細網格，並新增「**子經單鏈聚焦／僅看本鏈**」與詳情卡「**本鏈全站導覽（含逐腿實距 km）**」。
- **全倉單一真相源統一與冗餘資源清理**：將全部 26 條山經統一收斂至 `specs/{slug}-map.json` `fit_coords` 單一真相源（`audit_bearings.py --strict-b` 達成 **26/26 語義站位鏈、0/26 純網格盲區、A/B 層 0 違背**），同步重繪 46 張靜態 SVG（含 `zhongci11-map.svg`、`zhongshan-overview.svg`、`wuzang-overview.svg`、`shanjing-overview.svg`）及適配報告與白話讀本；清理並刪除 5 個 `.DS_Store`、8 個已過期廢棄的 `*-recal-table.json` 與已合併淘汰的中間檔 `specs/semantic-coords-17chains.json`。
