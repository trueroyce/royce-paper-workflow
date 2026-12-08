# 數值檢查

用 Node.js 讀取使用者準備的 JSON：`node scripts/check-evidence.mjs evidence.json`。本工具比對已整理的一對稿件聲明與彙總來源，不會抽取PDF、驗證來源真偽或判斷科學推論。回報聲明位置及來源位置；來源相符後仍須回原始表或紀錄核對。

```json
[
  {"id":"R1","location":"Results L12","claim":{"metric":"AUROC","cohort":"internal-test","comparison":"B vs A","value":0.76,"unit":"fraction"},"source":{"location":"results.csv B/test row","metric":"AUROC","cohort":"internal-test","comparison":"B vs A","value":0.76,"unit":"fraction"}}
]
```

`metric`、`cohort`、`comparison`、`unit`須明確填寫；同名但值不同會回報差異。值必須是JSON數字；沒有來源可略去`source`，不要用0或空字串代填。四個文字欄使用相同命名，不會換算百分比、四捨五入或推論配對關係；如需換算，先記錄可重做的轉換，再整理同單位的來源。不要把病例層級資料或真稿的證據清單推上公開GitHub。
