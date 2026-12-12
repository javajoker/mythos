---
name: entity-graph-extraction
description: Extract entities, mentions, name traits, static topology and textual relations from working text into a typed, extensible knowledge graph while preserving unresolved states and strict layer separation.
---

# 實體與文本圖譜抽取 / Entity and text-graph extraction

## 輸入與順序

只從現行 working text 與語料本體（ontology）工作。先建立文本事實圖，再於上層附加解釋屬性；不得從未校驗的解釋草稿反向製造原文實體。

## 核心規則

1. **逐段抽取與穩定 ID**：以 `TYPE:ENTRY#n` 建首發節點，以 `MEN:ENTRY#n` 建提及，保留 `entry`、`surface`、逐字引文與出現序；名稱、異體與坐標不進 ID。
2. **靜態形狀與文本關係**：先抽取 `static.shape` 與 `static.topology`；原文明示之發源、注入、相鄰、出產、棲居、祭祀、發明等寫入 `textual` 層；動態流向保留原文，候選比較另於 `interpretive` 層建有來源的無方向 `connected_to`。
3. **否定句不建節點**：「無水」「無草木」等否定表述僅記為所在站屬性，不得抽成獨立實體節點。
4. **範疇核查**：系譜人名（如「某水之子/之女」）歸人物 `PER`，不得誤歸水體 `WAT`。
5. **未決狀態顯式保留**：類型不明用 `UNK`；未定錨提及依語料規格標 `unresolved` 或 `pending_anchor`；忽略必附理由。覆蓋檢查不可用自動補齊掩蓋漏抽。
6. **四層屬性分立與開放註冊**：`textual`、`semantic_fit`、`associative`、`deductive` 嚴格分離；所有 predicate 與 relation type 必須先在語料本體註冊再入庫，不為遷就舊詞表而丟棄有效 LLM 讀法。
7. **合併紀律**：程序只發現同名/重疊候選，所有合併與拆分必須引用正式 LLM 或人工裁決記錄；合併保留首發節點 ID 與全部歷史提及。
8. **共享水體 vs 類名水體**：相鄰站共享之實體水體保留為跨山單一錨點；性狀描述性類名水體依語料類名規則處理，不以重名強行合併。

輸出為 `nodes.jsonl`、`mentions.jsonl`、`edges.jsonl`、`attributes.jsonl`。語料專用工具與復用規則見各自語料規格，不寫死於本公共 skill。
