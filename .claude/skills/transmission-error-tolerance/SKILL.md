---
name: transmission-error-tolerance
description: Handle textual gaps, variant readings, numeral drift, concatenation seams and exaggeration without permitting unfalsifiable fitting. Code detects anomalies; LLM or human adjudicates with evidence.
---

# 傳承錯誤的容許 / Transmission-error tolerance

| 情況 / Case | 處理 / Treatment |
|---|---|
| 原文未提 | 不計分、不扣分，也不自動視為矛盾 |
| 單項不符 | 記錄矛盾與影響，納入整體候選比較，不得隱藏 |
| 多項吻合 | 只在獨立特徵與關係上累積支持，避免重複計算同一證據 |
| 形近字 | 形成替代讀法候選，須有見證本或明確字形錯誤類型 |
| 數字與里程差異 | 保留各見證本讀數與分段合計；**層累只解釋文本里數放大（注水），不解釋縮水**——縮水須記為反例或錨點錯誤信號 |
| 錯簡與多源拼接 | 以最早見證本次序為工作次序；多源拼接造成的鏈條跳躍顯式登記 `breaks` 並保留校勘記錄，不偽裝成單一連續路線 |
| 誇張 | 可降為量級比較，但須標明轉換規則並對所有候選一致適用 |

程序負責發現差異、計算合計與標記異常，不得決定讀法對錯。LLM 或人工裁決須記錄證據、錯誤類型、理由與審核狀態；優先級為 **human > llm > auto**。

不得為遷就候選自創讀法，也不得將容錯變成免責條款。文化與歷史斷層下，遠距傳播鏈缺失既非正證亦非反證，未知機制保持未知，不編造接觸者或路線。
