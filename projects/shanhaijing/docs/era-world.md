# 山海經時代世界規格 v4 / SHJ Era-World Specification v4

> 時代窗口：**4000–1000 BCE**。本文件定義候選世界庫，不列出任何已預定的《山海經》對應答案。

## 1. 目的 / Purpose

時代世界庫為遮蔽語義判斷提供獨立候選。它描述候選在窗口內的形態、年代、分佈和狀態，而不是從《山海經》的待驗證解讀反向製造證據。

## 2. 必備內容 / Required content

| 類別 / Category | 必要屬性 / Required attributes |
|---|---|
| 自然地理與水體 | 位置、當時海岸或河道、靜態輪廓、相對位置、無方向連接、分支、尺度、年代與狀態；另記改道、消亡、萎縮、沼澤化、人工運河遺址、淤積與性狀改變 |
| 遺址與造物 | 靜態形狀、人工高台與陵寢格局、環繞與包含關係、尺度、材質、顏色、功能、朝向、建造與使用年代、遺跡狀態 |
| 動物與植物 | 形態、顏色、聲音、生態、當時分佈、滅絕或退出原分佈的時間 |
| 人群與文化 | 年代、習俗、生業、外觀、造物與一般性來源 |
| 天象與氣候 | 可見條件、週期、時代狀態與可觀測物理特徵 |
| 對立候選 | 同類、同時期、來自不同大區的可行對象，資料詳度盡量對稱 |

所有卡片只用一般性考古、古地理、古生物和氣候資料。不得引用對《山海經》的既有詮釋作為卡片證據。

## 3. 候選、初始化錨點與地標共識 / Candidates, initialization anchors and consensus

1. 每個文本實體至少三個候選、至少兩個大區；候選卡先於評分建立並凍結版本，修改須記錄原因與雜湊。
2. 未確認候選可作 `initialization` 錨點，提供正向或反向搜索的起始坐標；它沒有證據優先權，可校準、替換或否決。
3. 如有多個具支持條目的錨點，可共同初始化並在後續推理中聯合校準，不得讓單一錨點鎖定全書。
4. 最終觀察原點由多個可共同確認的地標及其關係反推；經裁決的錨點統一記錄於 `findings/adjudication-rec-*.md`、`findings/conflict-resolutions.md` 與 `specs/<slug>-map.json` `fit_coords`（早期獨立 `anchors.jsonl` 已廢止）。
5. 初始化與共識狀態必須分開記錄；每次校準保留歷史、反向證據和替換理由。

## 4. 比例尺與古環境 / Scale and reverse reconstruction

- 里數在 **0.35–0.42 km/里** 內擬合，每個模型保留取值和敏感度。
- 各篇先獨立，跨篇連接須有文本或已接受關係；總里程不是天然地理跨度。
- 古海岸與河道必須來自獨立古地理資料。
- 只有經獨立驗證的文本對應才能用於古環境反推；反推結果不得循環證明原對應。

## 5. 目前資料現況與後續演進（2026-12-13 更新）

`projects/shanhaijing/data/era/` 已完成首輪 4000–1000 BCE 時代窗口標準化（詳見 [data/era/README.md](../data/era/README.md)）：
- 結構化時代資料表（全表含 `from/to/state/source`，零未定義區域碼）：`regions.jsonl`（41）、`region-properties.jsonl`（38）、`waters-era.jsonl`（308）、`courses.jsonl`（55）、`fauna-era.jsonl`（158）、`cultures-era.jsonl`（63）、`sites.jsonl`（24）；
- 古地理與離線底圖：`palaeo-coast.json`（9 組全新世古環境特徵）與 `world-basemap-ne.json`（Natural Earth 50m 寫實矢量底圖，含 328 閉合陸地含舟山群島、275 湖泊、367 河流與地形暈渲；原簡化 `coastlines-present.json` 已淘汰移除）；
- 窗口外參照與晚出層一律顯式標為 `out_of_window_reference` 或 `later_stratum`，不作 4000–1000 BCE 定位證據。

後續擴充（DEM/HydroSHEDS 高程與流域、ICE-6G 全新世海平面、PBDB/Neotoma 古生物、USGS MRDS 礦產、p3k14c 120+ 考古遺址）規劃於 [docs/project-plan.zh-Hant.md](../../../docs/project-plan.zh-Hant.md) Phase 1。
