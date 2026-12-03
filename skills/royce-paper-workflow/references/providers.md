
# 專家模組：文獻與審稿

以下原版名稱先以 Claude Code 實際顯示為準。使用者具名指定或要走明確的模組路徑時，用 Skill 呼叫；不要複製上游提示詞來模擬呼叫。使用原版來源不授權自動安裝、執行上游腳本、將私稿送到其他服務、開啟外部工具或投稿。需要發公開查詢時只使用合適的公開文字與已獲准的來源。

| 任務 | 候選路徑 | 必要產物 |
|---|---|---|
| 文獻搜尋／核對搜尋計畫 | ARS deep-research | 資料庫、日期、可重跑的查詢式、去重與限制；區分來源存在和主張支持 |
| 系統性文獻篩選 | ARS sr-screener | 主題篩選規則、排除碼、標題摘要／全文分開、待裁決紀錄、前後總數、可交接的文獻台帳 |
| 多視角稿件審查／複審 | ARS academic-paper-reviewer | 獨立檢查方法、主張和期刊適配；用文字位置支持關鍵問題；複審以真實差異而非作者回覆判定是否解決 |

找不到指定的原版，依 SKILL.md 顯示未載入並退回內建，且只交付實際做得到的結果：未查詢的計畫不是搜尋結果、單次AI判讀不是雙人盲篩、單一模型的多視角分析不是獨立審查。資料缺失或作者未批准納排規則時，保留待確認，不自行宣布定案。每次只有一小段需要改時，不啟動完整流程。

## 內建篩選台帳（計票與檢查，不替你找資料）

在使用者確認納排規則後，從同一份已去重清單取得兩路評讀；若用同一模型，只稱為兩路評讀。不要給第二路第一路的答案。每筆保留原始來源與判斷依據，缺少一票時不裁決。兩路不一致、排除原因不同或對證據不確定，保留待裁決；全數確認後才輸出納入清單。詳見 repo 的 `evals/screening.example.json`。

    node .claude/skills/royce-paper-workflow/scripts/screening.mjs decisions.json --require-complete

程式驗證紀錄、二階段順序和票數，保留未決項，不檢驗評讀者是否真的獨立、理由是否符合原文。登記 screen 階段前由作者確認結果；搜尋結果仍須另行取得。可將上游輸出轉成同樣的台帳格式，但目前不是自動匯入上游內部狀態。

## 複審對照

先列每條評論的要求、原文位置、預期變動和作者回覆，再讀新舊版本。像補件數、刪原句、換術語，可用內建工具核對實際字串；方法是否站得住腳、是否仍在別處超稱，必須實讀稿件。不要因為回覆信寫了「已修」就通過。

    node .claude/skills/royce-paper-workflow/scripts/review-trace.mjs issues.json old.tex revised.tex

`issues.json` 是陣列，每筆用 `id`、`request`、`type`（add/remove/replace/manual），另附 `oldQuote`（remove/replace）、`newQuote`（add/replace）與選填的 `response`。例：
```json
[{"id":"R1.2","request":"限縮外部泛化的主張","type":"replace","oldQuote":"It transfers to all sites.","newQuote":"We evaluated the model at the original site only.","response":"已收窄結論。"}]
```
工具只能確認文字的增加、刪除與替換；`text-change-confirmed` 不等於通過複審，`needs-manual-review` 必須由人處理。用戶批准複審結果以後才記入檢查點。

## 內建公開文獻搜尋

在使用者要求查公開文獻，且已確認這個查詢可以送到公開服務時，用 Europe PMC 的[公開API](https://dev.europepmc.org/RestfulWebService)帶回候選文獻。不要把個資、病人資訊、未公開稿件、機密研究內容或識別資料放入查詢。只做查詢規劃時不執行。

    node .claude/skills/royce-paper-workflow/scripts/literature.mjs --public-query 'TITLE_ABS:"typing accuracy"' 2

保留查詢式、日期時間、資料庫、跳頁紀錄、回報筆數、截斷原因與 DOI/資料庫識別碼。輸出是候選書目，不代表看過摘要／全文，更不能當作引用已查證；不把單一資料庫的短搜尋稱作系統性文獻回顧。需完整回顧時另外列檢索策略、依資料庫的搜尋結果和人工補查，再接篩選台帳。
