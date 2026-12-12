---
name: graph-cross-validation
description: Corpus-agnostic multi-dimensional consistency audit for Mythos knowledge graphs — checks textual fidelity, bearing/scale geometry, hydrological topology, palaeogeographical realism, symmetry and confidence inheritance.
---

# 圖譜交叉驗證 / Graph cross-validation

本 skill 負責通用的一致性檢查與衝突發現；具體語料的裁決落盤與級聯流程見語料專用 runbook（如 SHJ 之 `conflict-adjudication`）。

## 檢查維度

1. **文本與抽取**：逐字引文（防半句截斷）、讀法狀態、提及覆蓋、否定句不建節點、系譜人名與地理水體範疇分清、無裁決合併查處。
2. **推論順序與名稱禁令**：是否遵守「原文 → 靜態形狀/拓撲/走向 → 古代詞義與時代特徵 → 對立候選 → 對稱評估」，排除現代地名、後世文獻名、俗名與音轉比附。
3. **走向與比例尺**：逐腿實際方位是否落於經文容差錐內（核查是否被純算術網格盲區掩蓋）；拼接點與偏差豁免是否有據；比例尺是否三檔帶符號並列、無總帳對沖、無縮水與放大概念混淆。
4. **水文與指稱範圍**：共享水體跨條目連接是否一致；重校準後水體/地標記錄是否已隨山體同步；性狀類名實例是否均有可證偽之實測依據；山丘/山脈/窪地/河段 scope 是否清晰。
5. **古地理與古生態寫實**：候選年代與氣候子窗口是否相容（無早濕晚乾未分層矛盾）；動植物是否屬窗口期原生分布且區分廣布否決種 vs 限定定位種；古河道/古湖有無地質依據；地貌是否地面可視；實錄區有無窗口期人類活動證據。
6. **對稱性與對立候選**：主候選與對立候選是否並列適用相同判據；零對立候選者是否封頂 `low`；晚出層與儀式套語是否雙向排除。
7. **置信度繼承與結構校驗**：復用/依賴節點置信度 ≤ 上游節點；本體 schema、枚舉值、引用與覆蓋檢查全過。

## 衝突上報與裁決邊界

- **程序職責**：schema 校驗、數值計算、覆蓋統計、重複與矛盾偵測、執行已核准之結構寫回。
- **LLM 與人工職責**：基於對立候選與反向證據作出 `merge` / `split` / `accept_variant` / `keep_both` / `revise` / `unresolved` 裁決；人工覆核高於 LLM；所有裁決須附模型、提示版本、輸入雜湊、理由與受影響記錄清單並完成閉環回寫。
