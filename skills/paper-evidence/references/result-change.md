# 結果換版：只重查受影響的主張

先由作者選出少量重要主張，保存前後兩份彙總結果及各出現位置。不要上傳病例層級資料。不必登記整份稿件，也不要做全文數字取代。

`node scripts/check-result-change.mjs before.json after.json occurrences.json`

- 兩份結果清單形如 `{"run":"v2","results":[{"id":"internal_auc","metric":"AUROC","cohort":"internal-holdout","comparison":"method B","unit":"fraction","protocol":"fixed-split-A/metric-v1","value":0.73}]}`。protocol要反映會影響比較意義的設定，不能只寫當前run名稱。分析切分或指標定義一旦改了，更新該欄；相同數值也要重查。
- 位置清單形如 `[{"id":"internal_auc","location":"submission.pdf p1 Abstract","observed":0.76}]`。看實際稿件，包括要送的PDF；沒看見就填null，不能從來源檔猜。
- 舊值仍在、值不合、缺證據、或範圍變動才進needsReview；已改正與原本沒變的值仍留於報告，但不放入待辦。來源清單與稿件不被更換。Exit 2代表有待查，1代表輸入格式有問題。
- 本工具只做定位後的比對，不自動找出所有出現位置，也不驗證稿件文字提取、數據真偽或推論。跨cohort、指標更換或分母改變不能只換數字；回到來源檢查整句是否還成立。
