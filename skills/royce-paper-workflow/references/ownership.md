# 未決事項與修回定位

## 先問什麼

作者若要求訪談，先讀手上材料，把關鍵項目分已述、推測、未定、有矛盾。每次只問一個會改變研究或寫法的問題，可給建議但允許跳過或回答不知道。整理出作者確認的決定及未決事項才寫入，不逐條逼作者回答。可以做尚不依賴結論的文章骨架；未得到結果之前，摘要結果句、表格與圖按待補處理。

## 可續跑的未決事項

以下是已建立的run，且作者已批准紀錄時才執行：

```powershell
node skills/royce-paper-workflow/scripts/checkpoint.mjs open-item .royce-run/paper1 norm-source "常模是否用到留出站點？" "核對常模建立清單" "作者確認目前未知"
node skills/royce-paper-workflow/scripts/checkpoint.mjs resume .royce-run/paper1
node skills/royce-paper-workflow/scripts/checkpoint.mjs resolve-item .royce-run/paper1 norm-source "已按獨立清單核對，無重疊個案" "作者確認的常模清單與比對紀錄" "作者確認結案"
```

resume同時列出階段和未決事項。結案不代表工具自行驗證；只保存作者的確認與位置。這套紀錄不阻擋其他工作，也不隨終檢匯出，勿上傳整個run。不要在未決事項填病例或稿件的私密識別資訊。

## 凍結修回的段落範圍

修回清單中，一條指定Methods的改寫可以這樣表示：

```json
{"id":"R2","request":"限定Methods中的驗證對象","target":["Methods","Evaluation"],"type":"replace","oldQuote":"External validation","newQuote":"Internal holdout"}
```

若全稿只有一個Methods，可用`["Methods"]`。支援ATX Markdown及單行常見LaTeX章節標題，大小寫須一致。重名、改名、跨檔或複雜自訂巨集無法安全對版時，請使用人工核對並附實際位置證據，不放寬成全稿搜尋。舊的無target紀錄仍可讀，持續保守核對全稿。文字核對不等於重跑實驗的證據；這類條目用manual，清楚交代哪個輸出、資料版本及由誰確認。

## 稿件與實驗各有來源，不要求付費同步

可把Git版控的實驗與稿件放在同一工作區的不同目錄；用摘要表或結果清單注明資料切分、設定、程式版本及輸出檔。Overleaf可用作者指定版本的ZIP或已核准的Git同步，不要求付費方案，也不替作者更動設定。匯出時用明確檔案清單，研究日誌、AI逐字稿及未公開內部資料不隨來源包交出。
