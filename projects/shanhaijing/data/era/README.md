# 時代世界庫 / Era World Base（4000–1000 BCE）

> 更新：2026-12-13 · 依 `docs/era-world.md` 與 skill `era-world-modelling` 建立。資料只採用一般性考古、古地理、古生物與古氣候來源，不引用對《山海經》的既有詮釋。

## 現況 / Current state

已完成首輪 4000–1000 BCE 時代窗口欄位標準化（全表補齊 `from`、`to`、`state`、`source`，區域編碼零未定義），完成 `F-0026` 領域元數據審計與 `F-0027` 舟山群島／中原與華南水系寫實底圖補強（原簡化 `coastlines-present.json` 已淘汰移除）；後續隨新證據持續增補與覆核。

| 檔案 / File | 筆數 / Records | 用途 / Use | 狀態 / Status |
|---|---:|---|---|
| `regions.jsonl` | 41 | 33 陸地大區＋`NUB`/`RED`＋6 大洋海域編碼 | ✅ 全表含 `from/to/state/source`，零未定義引用 |
| `region-properties.jsonl` | 38 | 大區礦產、植物、地形與習俗 | ✅ 已補齊窗口元數據與來源 |
| `waters-era.jsonl` | 308 | 河、湖、海、古河道、乾河谷與潟湖（含 21 處水文/窗口外修訂及北美/加勒比/哥倫比亞/江南/外貝加爾/撒哈拉水系） | ✅ 全表含 `from/to/state/source` |
| `courses.jsonl` | 55 | 河道、長水體軸線、大湖與海岸修正（`dest` 表受水端） | ✅ 全表含 `from/to/state/source` |
| `fauna-era.jsonl` | 158 | 動物形態、窗口期原生分布與廣布否決標記（含韓愈鱷、斑海豹、北美負鼠、阿特拉斯獅，清除 10 處跨洲誤標） | ✅ 全表含 `from/to/state/source` |
| `cultures-era.jsonl` | 63 | 窗口期文化（含良渚、城頭山、三星堆、二里頭、陶寺石峁、佛州/加勒比/哥倫比亞古期、外貝加爾、綠撒哈拉等；晚於 1000 BCE 舊種子已顯式標 `out_of_window_reference`） | ✅ 已分層標注窗口內外 |
| `sites.jsonl` | 24 | 全球對稱遺址、巨石/土台造物與地貌地標卡 | ✅ 完成 |
| `palaeo-coast.json` | 9 組特徵 | 4000–1000 BCE 代表性古海岸、古湖沼與非洲濕潤期分期層 | ✅ 供 Web App 古環境圖層疊加 |
| `world-basemap-ne.json` | 328 陸地 / 275 湖 / 367 河 | Natural Earth 50m 離線寫實矢量底圖（含舟山群島 13 島、中原/華南關鍵水系與 14 地形暈渲；靜態 SVG 與 Web App 同源共用） | ✅ 現代寫實參照底圖 |

## 使用紀律 / Usage rules

- 每張卡附 `from`、`to`、`state`、`source`；窗口外參照條目（`out_of_window_reference`）嚴禁充當同時代定位候選。
- 長窗口內不同氣候階段（如非洲濕潤期早段 ~4000–3000 BCE vs 晚段大沙海 ~2500–1000 BCE）須分層對照，不得混作同一時點狀態。
- 廣布種（`locating_power: "veto_only_wide_range"`）僅作否決不作釘點；區域限定原生種（`positive_endemic`）才具正向定位力。
