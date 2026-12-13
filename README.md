# Mythos — Seeking the Truths of the Universe in Ancient Texts, Myths and Legends

> **English (Primary)** | [繁體中文](#繁體中文)

Mythos is an open research project that reads ancient texts, myths and legends as transmitted records which may preserve real observations. It compares rival interpretations against the world of the period with auditable, reproducible methods.

The first sub-project is the **Shanhaijing 《山海經》** ([projects/shanhaijing](projects/shanhaijing/README.md)), with a first-version period window of **4000–1000 BCE**. Every real-world correspondence is a competing hypothesis, never a predetermined answer.

## Method: Iterative Era-Semantic Correspondence (Framework v4.1)

1. Collate witnesses and establish a working text with stable IDs and reading status;
2. Extract entities, mentions, name semantics and textual relations;
3. Generate masked competing candidates and attribute-level geographic semantic fits;
4. Build the initial knowledge graph, complete base-section drafts, and enrich associative/deductive layers;
5. Complete later framework books and update the graph;
6. Resolve semantic conflicts and merge/split via LLM decisions, iterating only affected artifacts;
7. Pass completeness, rival-candidate, bearing, sensitivity, and red-team audits before publishing drafts and maps.

For Shanhaijing v1, geographic mentions in Books 6–18 reuse Five Mountain Classics nodes where justified (structural graph constraint, never a preset geographic answer). See the [research framework](docs/research-framework.md) and [SHJ specification](projects/shanhaijing/docs/methodology-spec.md).

## Principles

- **Source text first**: Separate primary text, commentary, and variants; every judgment cites verbatim quotes and entry IDs.
- **Competing hypotheses**: Never use modern names, fame, or preset regions in place of rival comparison.
- **Static shape first**: Compare outlines, relative positions, connections, enclosure, containment, branching, and distribution before dynamic narratives; modern flow is not a standalone veto.
- **No causal inversion**: Later names, commentary, and modern taxonomy cannot explain the earlier text's formation.
- **Historical discontinuity**: Missing transmission chains are unknown, not proof for or against correspondence.
- **Layered assertions**: Separate `textual`, `semantic_fit`, `associative`, and `deductive` attributes cleanly.
- **Code vs LLM**: Code verifies structure, computes metrics, and detects conflicts; LLM performs semantic adjudication; human review (`human > llm > auto`) always governs.
- **Language policy**: Project-level docs are bilingual with **English as primary** (`*.en.md` + `*.zh-Hant.md`); each book sub-project uses its **source language** (e.g., Traditional Chinese for Shanhaijing). See [conventions.md](docs/conventions.md).

## Repository Layout

| Path | Contents |
|---|---|
| [docs/](docs/README.md) | Framework, specs, architecture, conventions, roadmap, [project plan](docs/project-plan.en.md) & audit reports |
| [reference/](reference/README.md) | Raw witness snapshots, SHA-256 manifest, structured entries & clean texts |
| [projects/shanhaijing/](projects/shanhaijing/README.md) | Shanhaijing sub-project (Traditional Chinese): specs, ontology, era-world DB, adaptation packages, KG, drafts, Web App & SHJ-specific `.claude/` agents/skills |
| [tools/shj/](tools/shj) | 26 active standard-library tools for collation, route/bearing audit, KG assembly, map rendering & Web App export |
| [.claude/](.claude/) | Corpus-agnostic shared agents (6) & skills (8); corpus-specific agents/skills live inside `projects/<corpus>/.claude/` |

## Current Status (2026-12-13)

The Shanhaijing sub-project has completed witness collation (869 base entries / 448 stations), the upgraded 4000–1000 BCE era-world base (including `sites.jsonl`, `palaeo-coast.json`, and the offline Natural Earth 50m realistic basemap), all 18-book adaptation packages unified onto a **26/26 `fit_coords` Single Source of Truth**, KG v1 (4,348 nodes / 1,316 edges / 13,257 attributes), 41 red-team & audit dossiers (`F-0025`, `F-0026`, `F-0027`; `audit_bearings.py --strict-b` 0 A/B-layer violations across all 26 chains), illustrated vernacular drafts (`draft-v2`, 114 local images), and the offline interactive Web App (150× zoom, sub-chain focus, KG shards, timelapse, and Top 12 founder review pack). All mappings remain `proposed_pending_review` pending initiator adjudication.

See the [Project Guidance Plan](docs/project-plan.en.md), [2026-12 Audit Report](docs/audit-report-2026-12.en.md), [Roadmap](docs/roadmap.md), and [SHJ Status](projects/shanhaijing/README.md).

## License

Code and documentation: Apache-2.0 ([LICENSE](LICENSE)). The ancient source texts are public domain. Wikisource transcriptions are CC BY-SA 4.0; see [reference/shanhaijing/README.md](reference/shanhaijing/README.md).

---

<a id="繁體中文"></a>
# Mythos — 尋找古籍、神話、傳說中的宇宙真相

Mythos 是一個開放研究項目：把古籍、神話與傳說視為可能保存真實觀測的傳承紀錄，放回其形成的時代世界，以可審查、可重現的方法比較競爭解讀。

第一個子項目是 **《山海經》**（[projects/shanhaijing](projects/shanhaijing/README.md)），第一版時代窗口為 **4000–1000 BCE**。所有現實地理對應都是候選假說，不是前置答案。

- **多語言規範**（見 [conventions.md](docs/conventions.md)）：項目頂層與共用文檔以**英文為主語言**、配繁體中文對照；書籍子項目配套使用**該古籍原語言**（例如《山海經》子項目配套全面使用繁體中文）。
- **目前狀態（2026-12-13）**：《山海經》子項目已完成文本對勘（869 條目／448 站點）、4000–1000 BCE 時代世界庫升級（含 `sites.jsonl`、`palaeo-coast.json` 與離線 Natural Earth 50m 寫實底圖）、全 18 卷適配包與 **26/26 鏈 `fit_coords` 單一真相源統一**、KG v1（4,348 節點／1,316 邊／13,257 屬性）、41 份紅隊與專項審計檔案（`F-0025`/`F-0026`/`F-0027`；`audit_bearings.py --strict-b` 26/26 鏈 A/B 層零違背）、白話配圖讀本（`draft-v2`，114 張本地圖）及離線互動 Web App（150× 縮放、子經單鏈聚焦、KG 18 卷分片、時光地圖與 Top 12 優先覆核入口）。全部地理對應仍維持 `proposed_pending_review`，待項目發起人按計劃終審與逐步推進。
- **核心入口**：[項目指導與推進計劃](docs/project-plan.zh-Hant.md) ｜ [2026-12 審閱與更新報告](docs/audit-report-2026-12.zh-Hant.md) ｜ [路線圖](docs/roadmap.md) ｜ [山海經子項目狀態](projects/shanhaijing/README.md)
