---
name: framework-books
description: Runbook for adapting Shanhaijing Books 6–18 (海外/海內/大荒 framework books) — regional surveys that reuse Five Mountain Classics geography, register pending anchors and new entities, add relational edges and assoc/ded records, and render patch maps.
---

# 框架書（卷六至十八）適配 runbook（v4.1）

## 與山經的結構差異

卷六至十八為方位區域調查（如「海外自西南陬至東南陬」），不展開里程站點網格，而以「復用山經錨點＋區域方向指向＋新增人文風物實體」構建。

## 基礎判斷與紅隊硬紀律

- **五層名稱證據禁令（§3.9）**：堯舜禹葬地、朝鮮、會稽、番禺、燕、齊、秦等後世地名與先秦戰國文獻名一律標為借名/晚出流變註記，不得作定位證據。
- **水名與河字規則**：性狀類名水體（赤水/黑水/流沙/弱水/泰澤/北海）按 ADJ-005 附性狀依據；「河」按 F-0013 規則 A。
- **範疇、年代分層與節點類型防呆（F-0026）**：系譜人名（「X 之子/之女」）歸 `PER` 非 `WAT`；植物必歸 `PLA`（勿混 `CRE`/`PLT`）、族群邦國歸 `POL`、天象歸 `AST`；否定句不建實體節點。晚於 1000 BCE 的技術或史料層（如牛耕、鐵漿染齒、戰國—漢代音譯層 `天毒=身毒`/`釘靈=丁零`）必標 `later_stratum` 或衝突待裁，不作窗口期定位證據。
- **修改 `kind` 的防靜默重編號鐵律**：`kg_framework_build.py` 按 `(kind, entry)` 順序賦予 `#1, #2...` ID；**凡修改 `bookNN-mappings.jsonl` 任一記錄之 `kind`，必須比對修改前後的 `kg/nodes.jsonl` ID 映射表，同步更新 `bookNN-edges.jsonl` 與 `ledgers/cross-entry-links.jsonl` 的 `src`/`dst`**，防止同條目其餘節點發生靜默錯位！
- **置信度繼承**：復用或依賴某節點者，置信度不得高於被復用/被依賴節點；依賴 `pending_anchor` 者置信度封頂。
- **歷史演變寫實推理**：涉及古海岸、湖泊消長、物種滅絕或人文遷移時須給出窗口期（4000–1000 BCE）獨立依據，不以今果為因。

## 復用與分流規則

1. **查詢最新山經節點**：直接核對 `data/derived/kg/nodes.jsonl`（卷 1–5 節點）與現行 `*-mappings.jsonl`（不再依賴已廢止的舊索引檔）。復用須給出同名＋方位＋屬性相容理由。
2. **無法對齊的地理提及** → `disposition: "pending_anchor"`，由 `kg_framework_build.py` 建立 `status: "pending_anchor"` 佔位節點；只記方向性候選與理由，不得偽造精確坐標。
3. **同名異實衝突**（如昆侖之丘 vs 昆侖虛、鍾山 vs 章尾山）→ 記 `conflicts`，走 `conflict-adjudication` 裁決，不私自合併。
4. **新實體（國/族群/神話/動植物/天象）** → `disposition: "new_entity"`，記錄時代窗口讀法，並在 `bookNN-assoc-ded.jsonl` 補充賦義/功用屬性。

## 產出（每卷）

置於 `projects/shanhaijing/data/derived/era/adaptation/`，`slug = book06 .. book18`：
1. `<slug>-mappings.jsonl`：每條目全實體復用/待錨/新增記錄（必附 `rival_candidates` 或書面說明）。
2. `<slug>-edges.jsonl`：LLM 抽取的關係邊（`rises_at`/`flows_into`/`adjacent_to`+bearing/`located_in`/`produces`/`inhabits`/`worships`/`invented_by`/`same_entity_as`/`motif_of`/`related_to`；動態流向原文保留於 `quote`）。
3. `<slug>-assoc-ded.jsonl`：人文/神話/風物的聯想（`associative.symbolism`）與演繹（`deductive.utility`）記錄。
4. `<slug>-sentence-analysis.md`：四段式逐句分析（新增實體於 §2/§3 標注）。
5. `specs/<slug>-map.json` → `<slug>-map.svg`：補丁地圖（`render_overview_map.py` points 模式；每點須能唯一對應回該卷條目 ID，便於 Web App 1:1 點擊跳轉）。

## 入庫與回歸

執行 `python3 tools/shj/check_all.py --with-webapp && python3 tools/shj/audit_bearings.py --strict-b`，確認 `kg_framework_build`、`kg_edges_build`、`kg_assoc_ded_build`、`kg_validate`、地圖無溢出、草稿零遺漏與 `webapp/check_refs.py` 全部通過。
