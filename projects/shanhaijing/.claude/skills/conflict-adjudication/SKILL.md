---
name: conflict-adjudication
description: Runbook for LLM conflict adjudication (衝突裁決) in the Shanhaijing project — enforces G-6 symmetry, §3.9 name-evidence ban, confidence inheritance, and the full 5-step closure cascade across mappings, maps, KG, drafts, webapp and project docs.
---

# 衝突裁決 runbook（SHJ 專用）

## 裁決前提與方法

LLM 依 `docs/research-framework.md` 與 `projects/shanhaijing/docs/methodology-spec.md` 裁決：
- **對稱性檢查（G-6）**：文檔必附「對稱性檢查」節，同一判據對主候選與對立候選並列展示；晚出層、祠牲套語、現代俗名、五層名稱比附（§3.9）一律雙向排除；寬分布物種僅作否決不作釘點。
- **歷史變遷核驗**：檢查子窗口氣候一致性、窗口期原生動植物分布、古海岸/古水系地質依據、地面可觀測性與觀察者在場條件。
- **置信度繼承**：復用/依賴節點置信度 ≤ 被依賴節點；錨點降級時沿依賴圖逐級回寫。
- 裁決狀態維持 `proposed_pending_review` 直至項目發起人覆核（人工覆核經 `apply_review.py` 寫入 `ledgers/review-decisions.jsonl` 持久化）。

## 裁決執行五步閉環（缺一不可）

**裁決 → 受影響記錄清單 → 逐條回寫 → 全量回歸覆核 → 對外陳述覆核**

1. **裁決記錄**：寫入 `projects/shanhaijing/findings/adjudication-rec-NNN.md` 或 `F-NNNN-*.md`，並於 `projects/shanhaijing/findings/conflict-resolutions.md` 追加日誌條目。跨條目同實體合併/共享登記於 `projects/shanhaijing/ledgers/cross-entry-links.jsonl`。
2. **適配包回寫**：更新所有受影響的 `*-mappings.jsonl`（**同時涵蓋 MTN、WAT、LND**，保留被否決候選於 `rival_candidates`/`conflicts`）、`*-adaptation.md` 與 `*-sentence-analysis.md`（插入裁決注記，不改原文）。
3. **地圖 spec 與概要圖**：更新子經 `specs/<slug>-map.json` / 卷 `specs/bookNN-map.json` / 分經概要圖 `*-overview.json` / `wuzang-overview.json`。
4. **草稿 v2 同步**：更新 `deliverables/draft-v2/` 受影響卷的標題、正文、圖片與圖說（撤換已否決舊址圖片）。
5. **一鍵回歸與對外陳述**：執行 `python3 tools/shj/check_all.py --with-webapp`（重建 KG、驗證本體與走向、重渲 46 張 SVG、重建 `draft-v1`、同步導出 Web App JSON/JS/SVG/圖片並過 `check_refs.py`），並同步更新 `projects/shanhaijing/docs/civilization-coverage.md`（正文總表，不只更新日誌！）、`projects/shanhaijing/docs/tasks.md` 與 `MEMORY.md`。

## 既有主要裁決索引

| 編號 | 對象 | 核心結論（均為 `proposed_pending_review`） |
|---|---|---|
| ADJ-002 | 昆侖虛 | 理查特構造（撒哈拉之眼）為主候選；吉薩合併說否決（須註記地面觀測與 AHP 早晚段張力） |
| ADJ-003 / F-0018 | 章尾山·燭龍 | 極晝極夜＋極光讀法；泰梅爾主候選、科拉對立；與西三鍾山分立（神話層不適用實錄觀察者否決） |
| ADJ-004 / F-0007 | 兩河空檔 | 體例性缺席，由框架書待錨群承擔 |
| ADJ-005 | 名類判別 | 山名同名唯一；水名性狀類名可多實例（須附性狀實測依據） |
| F-0013 | 「河」字通名 | 規則 A：區域強水系通名＋量級硬條件（中原預設黃河，西三/北一按域定位） |
| F-0014 | 南二／南三覆蓋 | 南北分工（南二＝幕阜→懷玉→天目→良渚→舟山；南三＝桂西→嶺南→閩粵沿海） |
| F-0015 / F-0021 | 具區／洞庭 | 均改以地理拓撲與時代風物為主證（晚出文獻名降為流變註記，撤回祠牲互證） |
| F-0019 | 東山經大洲框架 | 美洲四鏈維持（東一阿巴拉契亞、東二紐約→佛州礁島群、東三佛州→加勒比→哥倫比亞、東四佛州聖約翰斯河） |
| F-0020 | 玄扈之水／中五 | 玄扈之水＝黃河三門峽—孟津段；中五起於秦嶺東段 |
| F-0022 | 跨經同名總表 | 逐項裁決結案（滽滽之水/食水共享；其餘同名異實；滏水實距 99.3 km 結案） |
| 2026-10-29 走向校準 | 全五臧 26 鏈 | 嚴格經文八方位 `±22.5°`（南一/南二/南三/西一/北一/北三/東二/東三/東四重校準，北二腿 11–16 修復） |
