# 結果換版：只重查受影響的主張

先由作者選出少量重要主張，保存前後兩份彙總結果及各出現位置。不要上傳病例層級資料。不必登記整份稿件，也不要做全文數字取代。

`node scripts/check-result-change.mjs before.json after.json occurrences.json`

- 兩份結果清單形如 `{"run":"v2","results":[{"id":"internal_auc","metric":"AUROC","cohort":"internal-holdout","comparison":"method B","unit":"fraction","protocol":"fixed-split-A/metric-v1","value":0.73}]}`。protocol要反映會影響比較意義的設定，不能只寫當前run名稱。分析切分或指標定義一旦改了，更新該欄；相同數值也要重查。
- 位置清單形如 `[{"id":"internal_auc","location":"submission.pdf p1 Abstract","observed":0.76}]`。看實際稿件，包括要送的PDF；沒看見就填null，不能從來源檔猜。
- 期刊或作者已指定顯示精度時，可在**各位置**加上 `"displayDecimals":2`（0–10的整數）。例：來源AUROC從0.764改為0.734，摘要若還寫0.76，標為`stale-value`；表格寫0.73，標為`updated`。保留原始前後值，另列出四捨五入後的預期值。
- 若來源從0.731改為0.734，但兩版都顯示0.73，標為`display-unchanged`，不列入`needsReview`；這不代表來源沒變。只在制度或作者確認用十進位四捨五入（正負半值皆遠離零）時使用；沒指定就沿用精確數值比對，不猜位數、不套通用容差。此功能不核對末尾補零、百分比換算或特殊排版。範圍改變仍先標為`scope-changed`。
- 舊值仍在、值不合、缺證據、或範圍變動才進needsReview；已改正與原本沒變的值仍留於報告，但不放入待辦。來源清單與稿件不被更換。Exit 2代表有待查，1代表輸入格式有問題。
- 本工具只做定位後的比對，不自動找出所有出現位置，也不驗證稿件文字提取、數據真偽或推論。跨cohort、指標更換或分母改變不能只換數字；回到來源檢查整句是否還成立。
