# 山海經 Web App — 技術規格

> 版本 0.2（2026-12-12）。升級寫實離線自然地理底圖（Natural Earth 50m 簡化向量＋全新世古環境疊層）、全 26 鏈 448 站 1:1 正式語義映射與 402 框架地點 100% 條目綁定。

## 1. 技術選型

- **純靜態站**：無後端、無構建框架依賴——Vanilla HTML/CSS/JS + SVG。可離線打開（file://）與任意靜態託管。
- 地圖：項目自產 SVG（子經/補丁/概要）＋首頁自研 SVG 世界視圖（數據自 `era/adaptation/` 導出為精簡 JSON，前端用 SVG 渲染＋自寫 pan/zoom，不引 Leaflet/瓦片——離線約束）。
- 無 npm 構建要求；如需開發服務器，`python3 -m http.server` 即可。

## 2. 數據管線（導出器 → 靜態 JSON）

新增工具 `tools/shj/webapp_export.py`（冪等，只讀不改寫源數據）：

| 輸出 | 來源 | 內容 |
|---|---|---|
| `webapp/data/graph.json` | kg/nodes+edges+attributes | 完整知識圖譜（4,348 節點 / 1,316 邊 / 13,257 屬性） |
| `webapp/data/graph-index.json` | kg/nodes+edges+attributes | 輕量檢索索引（供 `entities.html` 秒級搜尋與篩選） |
| `webapp/data/entries.json` | working-text + draft-v2 | 869 條目：原文、白話解讀、存疑問題（82 條）、配圖引用、`review_status` |
| `webapp/data/map-chains.json` | 26 站點網格＋`fit_coords`＋`semantic-coords-17chains.json`＋`*-mappings.jsonl` | 26 鏈 448 站 1:1 正式映射坐標＋0.385 對照網格＋`breaks`＋精準 `entry`/`node`/`modern`/`conf` |
| `webapp/data/map-points.json` | book06-18 spec points＋`bookNN-mappings.jsonl` | 402 框架地點（402/402 精準同卷 `entry` 綁定＋`node`/`modern`/`conf`） |
| `webapp/data/basemap.json` | `data/era/world-basemap-ne.json`＋`palaeo-coast.json` | 太平洋中心寫實世界底圖（315 閉合陸地 / 275 湖泊 / 359 河流 / 14 地形暈渲 / 9 全新世古環境特徵，lon_wrap_below=-25、lat -48°..80°） |
| `webapp/data/timelapse.json` | 獨立時光資料 | 14 古水體＋6 野生動物三時期演變（含阿特拉斯獅、羅布泊、岷山大象等勘誤） |
| `webapp/data/adjudications.json` | findings/ | 全部 38 份研究與裁決檔案（自動重寫失效 `../docs/` 連結） |
| `webapp/data/*.js` | 自動同步 | 與全部 9 份 `.json` 內容一致的 `window.SHJ_DATA[name]` 離線回退包裝檔 |
| `webapp/images/` | draft-v2/images/ | 114 張本地配圖（同步更新並清理孤兒檔） |
| `webapp/maps/` | era/adaptation/*.svg | 46 張專題地圖 SVG（SHA256 同步更新並清理孤兒檔） |

導出器必須重跑 `kg_validate.py` 前置檢查；導出量變化（節點/邊/屬性/圖片計數）寫入 `webapp/data/manifest.json`（含 source SHA）。

## 3. 前端結構

```
webapp/
├─ index.html        # 寫實世界地圖主視圖（1:1 正式映射＋搜尋定位＋古環境/0.385對照＋詳情側欄）
├─ book.html         # 分卷閱讀（?book=NN；多圖分頁切換＋存疑折疊＋地圖定位）
├─ entities.html     # 收錄的事物（讀輕量 graph-index.json＋140ms 防抖搜尋＋鍵盤可聚焦篩選）
├─ entity.html       # 事物詳情（?id=TYPE:SHJ-…；響應式屬性表＋地圖/圖譜雙向跳轉）
├─ kg.html           # 關係圖譜（出邊/入邊分組＋地圖/詳情跳轉）
├─ timelapse.html    # 時光地圖（三時期古水體/動物分布＋全新世古環境疊層）
├─ adjudications.html# 研究檔案（38 份內嵌全文）
├─ review.html       # 覆核工具（研究者用；導出 review-actions.jsonl）
├─ about.html        # 關於本站（含 shanjing-overview.svg 總覽圖與資料下載）
├─ css/app.css
├─ js/{app.js, map-core.js, map.js, timelapse.js, kg.js, store.js}
└─ data/ images/ maps/
```

- 座標：前端實現 `lon_wrap_below=-25` 太平洋中心投影（與渲染器同規則），equirectangular。
- 性能：點位 402＋鏈站 ~470 全部為 SVG 元素可接受；圖片 `loading="lazy"`；地圖 JSON 按需 fetch。
- 無外部字體/庫 CDN；系統字體棧。

## 4. 數據誠實性技術約束

- 導出器對每條目帶 `review_status`；前端無該字段不渲染候選（防漏標）。
- 借名/類名/神話層為數據字段（來自 mappings conflicts/unknowns/ADJ 注記），前端只讀。
- 所有頁面頁腳常駐：「全部對應為競爭假說（proposed_pending_review）；時代窗口 4000–1000 BCE」。

## 5. 測試與驗收

- 導出器：輸出 JSON schema 自檢＋計數對賬（nodes 4,334／edges 1,805／attributes 9,234／entries 869／images 111／maps 45）。
- 前端：瀏覽器目檢首頁/卷頁/實體頁；鏈接完整性腳本（所有 data/maps/images 引用存在）。
- 離線驗收：斷網打開 index.html 全功能可用。
