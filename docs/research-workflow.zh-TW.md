# Royce論文協作：先用發想與改稿兩個短例

這份手冊不要求裝整套工具。先安裝 `paper-ideas` 與 `paper-polish`；需要逐項查證時，再加 `paper-evidence`。

## 1. 固定版本，再安裝

從**你要交付或重跑的提交頁**下載ZIP，保留提交SHA。請勿用浮動的 `main` 代替當次版本。在新的論文專案根目錄建立 `.claude/skills/`（Claude Code）或 `.agents/skills/`（Codex），複製上述整個Skill資料夾；不要只複製 `SKILL.md`。在該專案開新會話。完整步驟見[使用教學](usage.zh-TW.md)及[跨平台教學](portability.zh-TW.md)。

## 2. 用現成結果發想，不從模型名字開始

- Claude Code：`/paper-ideas 只讀 ideas-input.md，不連網、不改檔。`
- Codex：`$paper-ideas 只讀 ideas-input.md，不連網、不改檔。`
- 可直接複製[發想測例](../evals/research-workflow/ideas-input.md)。實際使用時，替換成你手上的已完成觀察、既定設計與仍缺的資料。

看輸出有沒有三個真的不同的問題。再挑最有意思的一案，只追問「兩種解釋各自預測什麼？現有資料哪個比較能分開它們？」如果只有投影或彙總，先說明資訊缺口。不要把這輪提案塞回已定稿研究。

## 3. 逐段改稿：作者先選要不要動科學主張

- Claude Code：`/paper-polish 只讀 revision-input.md，依已核對的資料改寫Results，先給文字。`
- Codex：`$paper-polish 只讀 revision-input.md，依已核對的資料改寫Results，先給文字。`
- 可直接複製[改稿測例](../evals/research-workflow/revision-input.md)。要做純潤稿時，明說「不改任何論述或數字」；同時要查證、糾正時，提供結果檔和允許修改的範圍。

實際逐段使用：給段落功能和來源版本；審閱改稿及少量論述變更；逐一核對數字、分母、引用鍵、圖表引用與限制。沒有結果就明列待補。對重要變更，到私人工作紀錄寫下採用理由、證據和誰核可。最後自己用白話說出為何這樣寫、換一個條件會怎樣，以及這段不能宣稱什麼。

## 4. 兩個取自小論文改稿的公開短例

**投影與原空間。** 改前：*At epoch 500, clipped Z-score showed stronger diagnostic separation in a two-dimensional visualization, but not in the original 512-dimensional space.*改後：*At epoch 500, the clipped Z-score projection had a higher silhouette than the perfusion SPECT projection, while the original-space silhouettes were close.* 保留能量到的指標，不把投影延伸成分類表現。

**可重現的範圍。** 改前：*These aggregates support verification of the reported summaries and regeneration of the corresponding figures.*改後：*The aggregate files allow readers to regenerate supported tables and figures without retraining or rerunning t-SNE.* 可重建彙總圖表與重新評估模型要分開。

[公開的實驗彙總](https://github.com/trueroyce/ecd-spect-zscore-supcon)供核對數字。GitHub範例只保留已公開課題與短段落；整份草稿、病人資料、逐筆預測、未公開工作紀錄不跟著放上repo。

設計參照：課堂「Tool-Assisted Paper Writing, and Owning the Result」兩個單元的寫作節制與作者查核原則。手冊為本專案的獨立整理，沒有收錄上課投影片。
