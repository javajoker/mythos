# 山海經子項目 / Shanhaijing Sub-project

> 第一版時代窗口：**4000–1000 BCE**。以工作文本為證據，透過競爭候選與迭代圖譜檢驗《山海經》可能保存的時代觀測。
> First-version window: 4000–1000 BCE. All real-world correspondences are competing hypotheses.

## 權威規格 / Authoritative specifications

| 文件 / Document | 內容 / Content |
|---|---|
| [docs/methodology-spec.md](docs/methodology-spec.md) | 發起人確認的迭代流程、第一版地理復用、比例尺與地標共識 |
| [docs/data-model.md](docs/data-model.md) | 工作文本、圖譜、屬性、判斷與 LLM 裁決格式 |
| [data/kg-ontology.json](data/kg-ontology.json) | 按實體類型定義的可擴展 predicate 與關係 |
| [docs/era-world.md](docs/era-world.md) | 時代世界庫的範圍、卡片要求與目前缺口 |
| [docs/tasks.md](docs/tasks.md) | 可驗證任務狀態 |
| [docs/checklist.md](docs/checklist.md) | 草稿與交付前檢查 |
| [docs/red-team.md](docs/red-team.md) | 紅隊審查記錄 |
| [docs/source-assessment.md](docs/source-assessment.md) | 見證本、移段、缺頁與讀法政策 |
| [findings/](findings/) | 文本層發現與後續 LLM 衝突日誌 |

公共方法見 [研究框架 v4](../../docs/research-framework.md)，已裁決的項目整理見 [決策記錄](../../docs/project-review.md)。

## 目前狀態 / Current state

> 2026-12-12 更新。全部映射與裁決為競爭假說（`proposed_pending_review`），待發起人終審覆核。

- **文本層**：三見證本快照 manifest、872 條 `working-text.jsonl`（869 base 條目＋3 `witness-only`，base 讀法仍 `unreviewed`）、對勘/移段/異文分類、448 個山經站點與 26 個篇末總數。
- **時代世界庫（`data/era/`）**：全量補齊 4000–1000 BCE `from/to/state/source`，零未定義區域碼；新建 `sites.jsonl`（24 遺址/地標）與 `palaeo-coast.json`（9 組古環境特徵）。
- **適配層**：五臧山經 26 子經五件套（含 2026-10-29 嚴格走向重校準與 2026-12-12 殘留水體/地標全量同步）＋卷六至十八 13 卷框架書三件套＋46 張 SVG 地圖；`audit_bearings.py --strict-b` A/B 層 0 違背。
- **知識圖譜 KG v1**：**4,348 節點／4,620 提及／1,316 邊／13,257 屬性**（含 `spatial.coordinates` 828、`era.period` 1,791、卷 6–18 跨卷邊 11 與聯想/演繹屬性 40；`kg_validate.py` 0 錯）。
- **草稿與配圖**：`deliverables/draft-v1/`（18 卷結構版）與 `deliverables/draft-v2/`（18 卷白話配圖版，114 張本地圖含 11 張古地理/地景復原圖，零斷鏈、零重複、零孤兒圖）。
- **紅隊與裁決**：首輪六路紅隊完成（T-RT04–T-RT21 結案），`findings/` 38 份檔案完成歷史變遷與科學勘誤同步（詳 `docs/audit-report-2026-12.zh-Hant.md`）。
- **Web App**：`webapp/`（世界地圖、卷閱讀、事物庫、關係圖譜、時光地圖、研究檔案、覆核工具；本地 `python3 -m http.server` 於 `webapp/` 運行，亦支援 `file://` 離線開啟）。
- **待完成**：發起人終審覆核全部適配與裁決；17 條純網格鏈方位張力後續專項裁決。

## 一鍵回歸與重現 / Reproduce & validate

```bash
# 文本層（僅原始見證本變動時重跑）
python3 -I tools/shj/fetch_sources.py --manifest-only
python3 -I tools/shj/ingest.py
python3 -I tools/shj/collate.py
python3 -I tools/shj/align_witness.py
python3 -I tools/shj/classify_variants.py
python3 -I tools/shj/extract_routes.py
python3 -I tools/shj/era_frame.py
python3 -I tools/shj/kg_build.py

# 一鍵全量回歸（KG 組裝＋人工覆核帳本＋本體校驗＋走向審計＋46 張 SVG 渲染與溢出審計＋草稿重建＋Web App 導出與引用檢查）
python3 tools/shj/check_all.py --with-webapp
```


只在明確需要更新上游見證本時，不帶 `--manifest-only` 執行 `fetch_sources.py`。更新後必須重新審查所有受影響的對勘、判斷與衍生資料。

## Agent 與 skill

主持者 `shj-lead`，runbook 為 `shj-era-mapping`。文本、實體、時代世界、語義、交叉驗證與紅隊角色見 [架構 v4](../../docs/architecture.md)。公共 agent/skill 不含《山海經》的固定地理答案。
