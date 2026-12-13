# 發起人高優先終審覆核清單（Founder Priority Review Pack）

> 更新日期：2026-12-13 · 原則：`human > llm > auto`
> 使用方式：在 Web App 的 [review.html](../webapp/review.html) 或各實體詳情頁標記「採納／存疑／否決」，匯出 `review-actions.jsonl` 後執行：
> ```bash
> python3 tools/shj/apply_review.py review-actions.jsonl
> python3 tools/shj/check_all.py --with-webapp
> ```
> 所有人工決定將自動持久化至 `projects/shanhaijing/ledgers/review-decisions.jsonl`，後續重跑 `check_all.py` 不會覆蓋遺失。

---

## 一、核心框架與關鍵錨點（優先級 P0 — 影響全局）

| 編號 | 議題 | 現行假說（`proposed_pending_review`） | 核心張力／待裁決點 | 檔案與入口 |
|---|---|---|---|---|
| **PR-01** | 昆侖之丘（ANC-01） | 吉薩高地金字塔—陵寢群（`SHJ-02-3-008`） | 全西山經與舊大陸西段起始坐標錨 | `findings/adjudication-rec-001.md` / `MTN:SHJ-02-3-005#1` |
| **PR-02** | 昆侖之虛（ADJ-002） | 撒哈拉之眼／理查特構造（`SHJ-11-1-012`） | (a) 40 km 地面步行可視限度；(b) 非洲濕潤期水系 vs 晚段流沙跨期層累 | `findings/adjudication-rec-002.md` |
| **PR-03** | 兩河文明空檔（F-0007） | 山經體例性缺席（全新世沖積平原無山鏈）；框架書「承擔說」降為假說 | 鎖定「全書未覆蓋盲區」或重做不依賴「昆侖虛東南」方位的獨立物產檢索 | `findings/F-0007-mesopotamia-gap-survey.md` |
| **PR-04** | 「河」字通名規則（F-0013） | 規則 A：區域性強水系通名（黃河為中原預設、尼羅/塔里木為西/北實例） | 影響西三、北一、中五多條水系解讀 | `findings/F-0013-he-generic-adjudication.md` |
| **PR-05** | 東山經美洲主體（F-0019） | 維持美洲四鏈（東一阿巴拉契亞、東二美東→佛州礁島、東三佛州→哥倫比亞水路、東四佛州聖約翰斯河） | 已撤銷美國九帶犰狳、保留原生負鼠；確認東二/東三/東四 10-29 重校準終案 | `findings/F-0019-dongshan-six-candidate-test.md` |

---

## 二、十七條非重校鏈結構性方位張力（優先級 P1 — 見 `F-0025`）

| 編號 | 子經 | 實測 `>45°` 腿數 | 待裁決選項 | 檔案 |
|---|---|---:|---|---|
| **PR-06** | `dongci1`（東次一經） | 4 / 11（僅 1 腿 `≤22.5°`） | A：維持阿巴拉契亞並登記山脊斜走簡記正南；B：西移五大湖西側嚴格正南線 | `findings/F-0025-17chains-bearing-review.md` |
| **PR-07** | `beici2`（北次二經） | 9 / 15 | A：調整 #13 姑灌位置並正式登記 `breaks: [15]`（跨戈壁至貝加爾南）；B：沿 112°E 嚴格正北重配 | `findings/F-0025-17chains-bearing-review.md` |
| **PR-08** | `zhongci8` & `zhongci11`（中八／中十一） | 9/22 與 29/47 | A：確立「水系拓撲錨優先於多源長鏈八方位」分級規則；B：拆分中十一（48 站）為 2–3 層累片段重驗 | `findings/F-0025-17chains-bearing-review.md` |
| **PR-09** | `zhongci9` & `zhongci12`（中九／中十二） | 7/15 與 8/14 | 確認岷山—三峽與洞庭—幕阜以長江/洞庭水系拓撲為主導 | `findings/F-0025-17chains-bearing-review.md` |
| **PR-10** | `xici3` #14 積石之山（F-0017） | 反向南偏東 ~680 km | 維持阿斯旺（文本插條）或降回利比亞沙漠西行線內候選 | `findings/F-0017-jishi-aswan-conflict.md` |

---

## 三、關鍵區域與文本校勘終審（優先級 P1–P2）

| 編號 | 議題 | 現況摘要 | 檔案 |
|---|---|---|---|
| **PR-11** | 南山二/三經分工（F-0014 / 10-29 重校） | 南二改幕阜山→天目山（良渚）→舟山；南三嶺南—越北沿海 | `findings/F-0014-nanci2-3-coverage-conflict.md` |
| **PR-12** | 北三終點與章尾山極圈候選（F-0018 / RT-B04） | 北三終點改北貝加爾湖北岸；章尾山＝泰梅爾（主）／科拉（對立） | `findings/F-0018-zhangwei-arctic-decoupling.md` |
| **PR-13** | 洞庭與中五玄扈之水（F-0020 / F-0021） | 玄扈＝黃河三門峽—孟津段；洞庭＝全新世河網澤國（撤回糈用稌） | `findings/F-0020-xuanhu-water.md`、`findings/F-0021-dongting-vs-poyang.md` |
| **PR-14** | 跨經同名山水總表（F-0022 / ADJ-005） | 豐/衡/丙/共/少/嚻/肥/箕尾拆分；滽滿之水與食水跨鏈共享 | `findings/F-0022-homonym-cross-classic.md` |
| **PR-15** | 基礎工作本實質異文讀法（`working-text.jsonl`） | 872 條記錄目前 `reading_status: "unreviewed"`，待依 `data/derived/collation/` 逐批確認實質異文並寫入 `ledgers/variant-overrides.jsonl` | `data/derived/working-text.jsonl`、`ledgers/variant-overrides.jsonl` |
| **PR-16** | `undirected-review.json` 跨經複核項 | 定期複核無向衝突隊列並透過 `apply_review.py` 結案 | `review/undirected-review.json` |

---

## 四、領域元數據專項審計宏觀對立提案（優先級 P0–P1 — 見 `F-0026`）

| 編號 | 提案 | 核心問題 | 更優歷史演變對立方案（待發起人裁決） | 檔案 |
|---|---|---|---|---|
| **M-01** | 西次三經「昆侖之丘—玉山—崦嵫」 | 錫瓦阿蒙神諭（~570 BCE）晚於窗口期、Wadi Howar 流向倒置、玉山非產玉地、阿斯旺反折 680 km | 保留埃及—撒哈拉錨點但撤回後世神諭論據，或並列重評「塔里木—崑崙北麓—河西」本土線（玉石/泑澤羅布泊/河源無反向折返） | `findings/F-0026-metadata-domain-audit-2026-12.md` |
| **M-02** | 東山經美洲線（古巴「多虎」與佛州無馬無金） | 古巴全新世零貓科、佛州無原生馬/豬/金/玉，且東一阿巴拉契亞斜走 | 在 `F-0019` 基礎上，針對古巴/佛州物產硬衝突補測東亞東岸—島弧（山東→長江口→閩浙→台灣→呂宋）無生物地理硬衝突方案 | `findings/F-0026-metadata-domain-audit-2026-12.md` |
| **M-03** | 西次二經跨青藏—印度河斷裂 | 加德滿都至印度河分水嶺隔 900 km，且藏南河谷與喜馬拉雅高程跨幅過大 | 縮窄至秦嶺—隴西—河西—青海東部本土連續水系，避免跨國界 900 km 水文斷裂 | `findings/F-0026-metadata-domain-audit-2026-12.md` |
| **M-04** | 大荒西經「崑崙虛＝理查特構造」 | 40 km 構造地面無法識別同心圓，且濕潤期水系與晚段大流沙跨期層累 | 維持理查特為假說但標註層累張力，並列測試高阿特拉斯—德拉河谷或青藏高原東緣高山地標 | `findings/F-0026-metadata-domain-audit-2026-12.md` |
| **M-05** | 海經「海外東經」島鏈生物地理 | 琉球列島全新世無虎（君子國文虎衝突）、阿伊努 1200 CE 後才成形 | 君子國—青丘—黑齒回歸朝鮮半島／山東／中南半島—東南亞大陸沿岸，毛民定位北海道繩文文化中晚期 | `findings/F-0026-metadata-domain-audit-2026-12.md` |
| **M-06** | 卷 14/17「黍食」與跨太平洋／極圈定位 | 前哥倫布北美與極圈並無東亞黍作農業 | 確認大荒東/北經「黍食」邦國屬於東亞—東北亞華北/遼西農作圈或其神話外推，而非美洲/北極實作農業 | `findings/F-0026-metadata-domain-audit-2026-12.md` |
| **M-07** | 卷 18「天毒／釘靈／牛耕」§3.9 與晚出層剝離 | `天毒=身毒`、`釘靈=丁零` 屬漢代音譯且 `牛耕` 為春秋戰國後技術 | 確立《海內經》含戰國—秦漢增補層（`later_stratum`），與 4000–1000 BCE 核心層分層處理 | `findings/F-0026-metadata-domain-audit-2026-12.md` |
| **M-08** | `nanci2` 東段 10.5× 壓縮（`F-0014`/`F-0015`） | 鎖定 `#7 浮玉＝天目山（119.45°E）` 時，其東 10 腿 4,300 里（1,505 km）必然衝入太平洋 | 維持舟山島鏈（已補底圖島嶼）或重評起點西移至川西橫斷山（~97°E）／東海—九州跨海延伸 | `findings/F-0027-mileage-reanchoring-and-ocean-audit-2026-12.md` |
| **M-09** | `zhongci2`/`zhongci4` 秦嶺真實里程 vs 伊／洛河源長度 | 原文西行 1,690/1,670 里（~600 km）而現代伊河、洛河直線僅 170–280 km | 地圖已按 0.355 km/里真實里程沿秦嶺西展至天水（~106°E）；若鎖死現代伊/洛源區則須登記 2.2×–3.5× 盤山膨脹係數 | `findings/F-0027-mileage-reanchoring-and-ocean-audit-2026-12.md` |
