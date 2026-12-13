# 山海經 Web App — TASKS CHECKLIST

> 版本 0.1（2026-10-26）。對齊 PRD/UIUX/TECH 0.1。每項完成打 ✅ 並註明 commit。

## 階段 0：文檔與評審

- [x] PRD / UIUX-SPEC / TECH-SPEC / TASKS 產出（2026-10-26）
- [ ] 發起人評審四份文檔（重點：P0 範圍、誠實性約束、靜態站選型）

## 階段 1：數據導出

- [x] `tools/shj/webapp_export.py`：graph.json（KG 全量）（7a9c3ff）
- [x] entries.json（869 條目全匹配：原文＋白話＋未決＋配圖引用）（7a9c3ff）
- [x] map-chains.json（26 鏈，含 fit_coords 與色族）（7a9c3ff）
- [x] map-points.json（402 框架書點位）（7a9c3ff）
- [x] basemap.json（太平洋中心海岸線）（7a9c3ff）
- [x] adjudications.json（ADJ/F 系列）（7a9c3ff）
- [x] manifest.json 計數對賬（7a9c3ff；實際計數以 manifest 為準）
- [x] images/ 與 maps/ 複製引用到位（7a9c3ff）

## 階段 2：前端核心

- [x] index.html 世界地圖（SVG＋pan/zoom＋環繞投影）（cde02a4）
- [x] 圖層開關（cde02a4）
- [x] 點選 → 詳情卡（cde02a4）
- [x] book.html 卷頁＋hash 深鏈（cde02a4）
- [x] entities/entity（含赤水 5 實例聚合）（cde02a4）
- [x] adjudications.html、about.html（cde02a4）

## 階段 3：完善與驗收

- [x] 關係視圖、鍵盤導航、移動端抽屜（cde02a4）；置信度過濾待條目級結構化字段（後置）
- [ ] 離線驗收（file://）——回退機制已實現（data/*.js 包裝），待真實瀏覽器雙擊複核
- [x] check_refs.py 通過＋逐頁目檢（cde02a4）
- [x] 首屏約 1.3 MB（cde02a4）
- [ ] 發起人驗收覆核工作流試用

## 階段 4：交付

- [x] 掛載入口（項目 README 鏈接）（`README.md` 與 `projects/shanhaijing/README.md` 已掛載）
- [ ] 紅隊/覆核工作流（P2，可後置）

## 階段 5：交互深化（2026-10-29）

- [x] timelapse.html「時光地圖」頁：三段時間軸（濕潤期／成書時代／今天）
- [x] data/timelapse.json：14 個古水體（撒哈拉濕潤期水系群、古濟水、雷澤、羅布泊等）按期變化（水體→沼澤化→消失虛線框）；6 個物種分布變遷（大象、犀牛、雙峰駝、儒艮、亞洲獅、鱷魚），當時分布 vs 現今殘存對照＋遷徙連線，區域滅絕標紅叉
- [x] js/timelapse.js：獨立 SVG 世界視圖（投影與 map.js 同源），圖層開關、pan/zoom、點選詳情卡（含時期狀態表與書中出處鏈接）、懸停提示
- [x] app.js 導航與 boot 接入；store.js 新增 timelapse 加載；check_refs.py 納入 timelapse 數據檢查

## 階段 6：寫實地圖重構、1:1 正式映射與交互優化（2026-12-12）

- [x] 離線 Natural Earth 50m 寫實矢量世界底圖 `data/era/world-basemap-ne.json`（315 閉合陸地含南美/澳洲/東南亞群島/格陵蘭無撕裂裁切＋275 湖泊＋359 河流＋14 地形暈渲）＋9 組 4000–1000 BCE 全新世古環境疊層
- [x] 統一 26 鏈單一真相源（`specs/*-map.json` `fit_coords`，已併入並移除舊中間檔 `semantic-coords-17chains.json`）：26 條山經 448 站 1:1 真實里程正式坐標同步驅動靜態 SVG、概要圖與 Web App，保留 0.385 理論網格對照圖層與 `breaks` 跳接虛線
- [x] 100% 條目精準綁定：448/448 山站直連 `entry`/`node`/`modern`/`conf`；402/402 框架地點 100% 精準同卷 `entry`（修復 203 空值與 32 跨卷錯配）
- [x] 抽取共享地圖引擎 `js/map-core.js`：修復拖曳寬高比漂移、加入 rAF 節流、動態視口中心緯度比例尺、縮放按鈕列、`data-zoom-tier` 漸進標籤 LOD、地圖站內搜尋定位與 URL 深鏈（`?entry=`/`?chain=`/`?lon=&lat=`）
- [x] 勘誤 `timelapse.json` 5 處地理/條目錯誤（阿特拉斯獅遷回摩洛哥阿特拉斯山、羅布泊 `SHJ-03-1-017`、岷山大象 `SHJ-05-9-002`、雙峰駝與昆侖虛條目）
- [x] 全站交互與無障礙升級：雙向「在地圖上定位」跳轉、原生 `<dialog>` 燈箱、卷五 14 圖單列分頁切換、輕量 `graph-index.json` + 140ms 防抖搜尋、響應式表格容器、移動端圖層/圖例折疊鈕、WCAG AA 對比度修復
- [x] `webapp_export.py` 全量修復（自動同步全部 9 份 `.js` 離線回退檔、同步 46 張 SVG 並清理孤兒圖、修復 `unresolved` 抽取共 82 條）與 `check_refs.py` 強化；完成本地瀏覽器 5 頁實測（0 console 錯、0 網絡 4xx/5xx）

## 階段 7：進階地圖交互、圖譜可視化、按卷分片與 CI 門禁（2026-12-13）

- [x] 46 張靜態分卷 SVG 同步接入 Natural Earth 50m 寫實矢量底圖（`tools/shj/basemap_ne.py`）
- [x] 首頁地圖新增詳情卡「上一站／全鏈／下一站」沿鏈漫遊、五經路線快篩、把握程度篩選、搜尋 `↑`/`↓` 鍵盤選取與窄屏比例尺微調
- [x] `kg.html` 新增純離線 1-hop 放射狀 SVG 關係圖（點擊節點沿圖譜漫遊）
- [x] `timelapse.html` 擴充至 18 古水體＋8 野生動物（補齊東亞古渤海/太湖/洞庭與揚子鱷/大鯢）並加入三時期自動播放按鈕
- [x] 知識圖譜按卷分片（`graph-edges.json` ＋ 18 份 `graph-shards/book-NN.json/.js`），`kg.html` 與 `entity.html` 改按需載入
- [x] `review.html` 內建發起人高優先待審核心議題（Top 12 快捷入口＋`M-01..M-09`）對接 `F-0025`、`F-0026`、`F-0027`、`F-0007` 與 `review/founder-priority-review.md`
- [x] 建立 `.github/workflows/ci.yml` 自動回歸門禁

## 階段 8：領域審計與真實里程重錨同步（2026-12-13）

- [x] 離線底圖 `world-basemap-ne.json` 升級至 328 陸地多邊形（增補舟山群島 13 島）＋275 湖泊＋367 河流（增補中原/華南 8 條水系），同步 46 張靜態 SVG 與 Web App 底圖
- [x] 同步 `F-0026` 領域元數據修訂與 `F-0027` 真實里程重錨（`nanci3` 13/13 落陸＋中山 12 鏈 197/197 落陸與真實里程展開）
- [x] 互動地圖縮放上限提升至 `150×`，新增「單鏈聚焦／隔離」按鈕與本鏈站點實距列表，解決中山高密度站點重疊問題
