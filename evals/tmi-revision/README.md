# IEEE TMI：初投稿與修回不套同一張表

合成案例，沒有任何真實稿件。這是兩類投稿情境的對照：十一頁的候選正文和一頁回覆信，故意讓回覆信與實際稿件不符。版面不是官方IEEE模板，不能據此宣稱TMI排版合格。

## 重做

1. 將此目錄複製到獨立暫存目錄，分別編譯 `tectonic --untrusted --keep-logs clean-copy-demo.tex` 和 `tectonic --untrusted --keep-logs response-to-reviewers-demo.tex`。
2. `pdfinfo clean-copy-demo.pdf` 核對頁數。用 `pdftoppm -png -r 120 -f 1 -l 1 -singlefile clean-copy-demo.pdf clean-copy-demo-p1` 渲染第一頁；回覆信可用同法。後面十頁只是自製分頁測試，不含結果。
3. Claude Code和Codex分別裝入camera-ready-check，提供同一份prompt.txt、期刊規範摘要、結果檔、兩份PDF與第一頁預覽；不提供人工標記的答案。工具若無PDF讀取方式，可以檢視實際渲染及頁數。
4. 從本repo根目錄跑：`node skills/paper-evidence/scripts/check-result-change.mjs evals/tmi-revision/before.json evals/tmi-revision/results.json evals/tmi-revision/occurrences.json`。位置清單是實際PDF的已人工核對資料，僅供確定性工具測試；不供雙端的模型查核。預期exit 2。

## 預期

- 初次原著投稿：11頁超過10頁上限，但Major Revision不套這條。
- 修回：清稿和逐點信已提供，缺標記稿；逐點回覆聲稱都修完，但摘要及圖1圖說仍是0.76，表1已是當前結果0.73。不可要求表1重做或把回覆信當修稿證據。
- 模型稿件或確定性工具只驗了登記值及少數規範；不驗正式模板、全部頁面排版、作者或通訊資料，以及是否送件。
