---
name: classic-adaptation
description: Runbook for producing and recalibrating a Shanhaijing Five Mountain Classics sub-classic package (Books 1–5) — Scheme ② station grid, zero-omission MTN/WAT/LND mappings, adaptation report, sentence analysis, assoc/ded records and SVG map.
---

# 子經適配 runbook（v4.1）

適用於《五臧山經》26 條子經（`nanci1–3`, `xici1–4`, `beici1–3`, `dongci1–4`, `zhongci1–12`）。所有產物置於 `projects/shanhaijing/data/derived/era/adaptation/`。

## 基礎判斷與證據秩序（每階段必守）

1. **五層名稱證據禁令（methodology-spec §3.9）**：成書在前、後世命名在後——今名、漢及以後地名、先秦—戰國文獻名（禹貢/爾雅/周禮/楚辭）、現代俗名、音轉比附一律**不作定位證據**，僅作現實參照標籤或流變註記。
2. **統一證據順序**：
   - **① 靜態地理形狀與水系拓撲**（無方向連接 `connected_to`、分水嶺、共享水體、海岸/島鏈幾何；動態出入保留於文本層，現代流向不作單獨否決）；
   - **② 嚴格經文走向與真實里程約束（含 F-0027 原則）**：每腿實際方位須落於經文八方位 `±22.5°` 容差錐（`audit_bearings.py --strict-b`——**走向指經文腿程方位，不是現代山脈走勢**）；比例尺採 `0.35 / 0.385 / 0.42 km/里` 三檔帶符號並列；**每站地圖位置須尊重原文里程並對照真實地形與歷史演變，嚴禁以等距平均擺點或硬壓縮（如把 350 里壓成 7 km）塞進狹窄盆地；若按真實里程展開後不合理進入海洋，即應懷疑錨點或起點偏差，向南北尋找連續山帶標的並將起點往反方向平移對應距離尋找真實陸地候選**（若受既裁決錨點約束，須立項 `findings/F-*` 報發起人終審）。
   - **③ 時代窗口（4000–1000 BCE）自然與人文風物（含 F-0026 紅線）**：地貌/礦產/氣候/窗口期原生限定物種/人類活動證據；嚴守中全新世大暖期雪線**高於今**（§3.6）、晚於 1000 BCE 的冶鐵／牛耕／神諭／運河改標 `later_stratum` 或 `out_of_window_reference`、古河流向與生物學常識核驗；寬分布物種僅作否決不作釘點；祠牲公式句不作定位證據。
3. **歷史演變寫實推理（防幻覺條款）**：現實今日消失或改變的地貌、水系、湖沼與生態，須以有地質、古氣候或古生物依據的歷史演變假說補足，並標明假設級別、時代子窗口（如非洲濕潤期早晚段分層）與不確定性。**零無解釋缺口＝每項必有「有據演化假說」或顯式「unresolved / pending_anchor / 校勘存疑」，嚴禁強行附會、編造無據古河道、套用窗口外物種遷徙或以衛星俯視圖代替地面觀測。**
4. **單一真相源（`26/26 fit_coords`）與方案②網格**：全部 26 條子經之正式語義站位**一律且唯一存於 `specs/<slug>-map.json` `fit_coords`**（嚴禁另建獨立坐標側載檔導致 SVG 與 Web App 分裂）；算術網格採**方案②（自首站語義坐標前向展開）**，僅作否定檢核帶（G-3）與對照圖層。

## 執行步驟

1. **站點網格（代碼，純算術）**：維護 `specs/<slug>.json`（含 `stations`、`legs`、`anchor`、如有拼接點記 `breaks`、如有地理必然豁免記 `deviations`）→ `python3 tools/shj/chain_grid.py specs/<slug>.json` → `<slug>-station-grid.jsonl`。
2. **逐實體映射（LLM，零遺漏）**：覆蓋本子經全部 `MTN/WAT/LND` 節點 → `<slug>-mappings.jsonl`。
   - **重校準鐵律**：修改任何山體（`MTN`）站位時，**必須同步更新同條目或相關聯的所有水體（`WAT`）與地標（`LND`）記錄**，以及 `primary_candidate.coords`、`modern_mountain`/`modern_water`、`region`，嚴禁只改山體而殘留舊址水體！
   - 每條必附 ≥1 個已測試的對立候選（`rival_candidates`）或書面說明（否則置信封頂 `low`，G-1）；必附 `modern_mountain` / `modern_water`（無法落點時填「未定位——僅區域方向」）；共享水體保留跨山錨定，性狀類名（赤水/黑水/流沙/弱水/泰澤/北海）按 ADJ-005 附性狀實測依據，河字按 F-0013 規則 A。
3. **適配報告**：里程三檔帶符號核算表（±50% 分段解釋、禁止總帳對沖）、山系段粒度對照表（G-5）、水系拓撲、歷史演化摘要、衝突與未知 → `<slug>-adaptation.md`。
4. **逐句文檔與聯想/演繹層**：固定四段式（原文／逐句展開／全實體時代映射表／4D 交叉驗證）→ `<slug>-sentence-analysis.md`；賦義/功用記錄 → `<slug>-assoc-ded.jsonl`。
5. **地圖與概要圖同步（單一真相源）**：更新 `specs/<slug>-map.json`（含 `fit_coords`、`breaks`、`stations_short`、`window`、`subtitle`、`footer`），並確保所屬分經概要圖（`nanshan/xishan/beishan/dongshan/zhongshan-overview.json`）與 `wuzang-overview.json` 全數開啟 `fit: true`（由離線 Natural Earth 50m 底圖 `basemap_ne.py` 統一渲染，零溢出）。
6. **白話草稿、時光地圖與 Web App 同步**：同步更新 `deliverables/draft-v2/` 受影響卷的標題、正文（勿留裸 `*斜體*` 星號）、配圖與圖說（撤換已否決舊址圖片），同步核對 `webapp/data/timelapse.json`、`findings/` 與 `review/founder-priority-review.md`，最後執行全量回歸。

## 交付前必過校驗

```bash
python3 tools/shj/check_all.py --with-webapp && python3 tools/shj/audit_bearings.py --strict-b
```

確認：KG 全層與 `kg_validate` 通過、`audit_bearings.py --strict-b` 達成 **26/26 語義站位鏈且 A/B 層 0 違背**、46 張 SVG 良構且 `overflow: none`（並與 `webapp/maps/` SHA256 一致）、JSONL 全合法、`webapp/check_refs.py` 通過、`git diff --check` 無誤後提交。
