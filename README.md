# Royce Paper Workflow

一個可單獨使用的論文協作Skill，從研究設計、文獻查證一路到撰稿與審稿。核心是讓AI成為會提案、會質疑、也會因證據改變判斷的研究夥伴。

## 三個來源，串成一套流程

- **Royce AI協作方式**：作者定問題與節奏；AI拿出不同方案、挑自己首選的盲點，最後給有理由的建議。
- **WenyuChiou的研究設計思路**：優先追問會改變實驗設計的關鍵，整理成可以開始做的方案。
- **Academic Research Skills的寫作思路**：把文獻查證、撰稿與審稿分開，讓主張找得到證據、修正找得到理由。

## 安裝到Claude Code專案

下載或clone本repo。將 `skills/royce-paper-workflow` 整個資料夾複製到你論文專案的 `.claude/skills/` 底下。專案應有 `.claude/skills/royce-paper-workflow/SKILL.md`。在該專案啟動Claude Code，輸入：

```text
/royce-paper-workflow 我有一個研究想法，先討論。請找出最小的公平比較，並說出哪一項新資訊最可能讓你改方案。
```

不必安裝另外兩套Skill。也可直接說「只審查這段方法，不改檔」或「將實驗紀錄轉成Methods，尚未完成的部分用占位標記」。

## 驗證與來源

[合成驗收題](evals/cases.md)與[實測紀錄](evals/notes.md)可供重跑和比較。驗收題，不需要研究資料或外部工具。Claude Code安裝方式參考[官方Skill文件](https://code.claude.com/docs/en/skills)。

靈感來源：[Academic Research Skills](https://github.com/Imbad0202/academic-research-skills)、[WenyuChiou AI Research Skills](https://github.com/WenyuChiou/ai-research-skills)。本repo以獨立文字實作，不綁定外部套件、不收錄對方的檔案、提示詞或腳本。來源專案的授權各自適用。

## 新版：段落、引文與修稿包

[來源與取捨](SOURCES.md)逐一記錄採用的做法及版本。[擴大實測](evals/writing-comparison.md)包含等條件比較、改版前後結果與仍需人工核對的部分。


## 選用原版Skill

[原版整合與測試範圍](UPSTREAM.md)：可從同一入口具名叫用已安裝的原版，也可獨立使用Royce。
