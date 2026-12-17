# Royce Paper Workflow

一個可單獨使用的論文協作Skill，從研究設計、文獻查證一路到撰稿與審稿。核心是讓AI成為會提案、會質疑、也會因證據改變判斷的研究夥伴。

## 三個來源，串成一套流程

- **Royce AI協作方式**：作者定問題與節奏；AI拿出不同方案、挑自己首選的盲點，最後給有理由的建議。
- **WenyuChiou的研究設計思路**：優先追問會改變實驗設計的關鍵，整理成可以開始做的方案。
- **Academic Research Skills的寫作思路**：把文獻查證、撰稿與審稿分開，讓主張找得到證據、修正找得到理由。

**第一次用？看[繁體中文使用教學](docs/usage.zh-TW.md)**：從安裝、功能指令到跑完第一份檢查點。

想先試發想與改稿？看[研究應用短手冊](docs/research-workflow.zh-TW.md)，內含兩份小論文測例與前後對照。

**用Codex或ChatGPT？看[跨平台安裝與用法](docs/portability.zh-TW.md)**，包含Codex指令和ChatGPT的功能限制。

## 安裝到Claude Code專案

下載或clone本repo。將 `skills/royce-paper-workflow` 整個資料夾複製到你論文專案的 `.claude/skills/` 底下。專案應有 `.claude/skills/royce-paper-workflow/SKILL.md`。在該專案啟動Claude Code，輸入：

```text
/royce-paper-workflow 我有一個研究想法，先討論。請找出最小的公平比較，並說出哪一項新資訊最可能讓你改方案。
```

不必安裝另外兩套Skill。也可直接說「只審查這段方法，不改檔」或「將實驗紀錄轉成Methods，尚未完成的部分用占位標記」。

## 驗證與來源

[合成驗收題](evals/cases.md)、[研究設計對照測試](evals/design/README.md)與[實測紀錄](evals/notes.md)可供重跑和比較。測試不需要真實研究資料；各範例標示所需工具。Claude Code安裝方式參考[官方Skill文件](https://code.claude.com/docs/en/skills)。

靈感來源：[Academic Research Skills](https://github.com/Imbad0202/academic-research-skills)、[WenyuChiou AI Research Skills](https://github.com/WenyuChiou/ai-research-skills)。本repo以獨立文字實作，不綁定外部套件、不收錄對方的檔案、提示詞或腳本。來源專案的授權各自適用。

## 新版：段落、引文與修稿包

[來源與取捨](SOURCES.md)逐一記錄採用的做法及版本。[擴大實測](evals/writing-comparison.md)包含等條件比較、改版前後結果與仍需人工核對的部分。


## 選用原版Skill

[原版整合與測試範圍](UPSTREAM.md)：可從同一入口具名叫用已安裝的原版，也可獨立使用Royce。

## 分階段使用與續跑

啟動Claude Code後，使用 `/royce-paper-workflow`。不必從頭跑；單段工作可以只讀不改檔。要中斷後續跑時，指定一個新的執行資料夾，待你確認每段產物才建立檢查點。

| 目的 | 在Claude Code輸入 |
|---|---|
| 研究設計 | `/royce-paper-workflow 研究設計：先讀原規劃與最新盤點，分開短期試跑與期刊選題。各方案需要什麼證據？先討論，不改檔。` |
| 比較候選 | `/royce-paper-workflow 比較候選：先說哪個主張站不住、哪個只是待查，反駁後再給首選與改選條件。只討論，不改檔。` |
| 文獻搜尋 | `/royce-paper-workflow 文獻搜尋：先規劃資料庫、查詢式、日期範圍及納入條件，不先寫結論。` |
| 文獻篩選 | `/royce-paper-workflow 文獻篩選：依已批准的規則，從 candidates.csv 做初篩，保留排除原因和待裁決紀錄。` |
| 撰稿 | `/royce-paper-workflow 撰稿：只依 evidence.md 寫 Methods，保留 LaTeX 引用鍵；先給文字。` |
| 查證 | `/royce-paper-workflow 查證：逐項核對主要主張、引文與圖表，未支持的列出原句和缺口。` |
| 獨立審稿 | `/royce-paper-workflow 審稿：用已安裝的原版 academic-paper-reviewer，只讀 draft.tex，先給主要問題及原文位置。` |
| 修回與複審 | `/royce-paper-workflow 複審：對照 review.md、response.md 及新舊稿，逐項標示已修、未修與無法確認。` |
| 啟動或續跑 | `/royce-paper-workflow 開始分階段流程，工作放在 .royce-run/paper1，先討論研究題，不開始寫稿。`；新開Claude Code可輸入 `/royce-paper-workflow 續跑 .royce-run/paper1，告訴我目前階段，不改檔。` |
| 中途接手 | `/royce-paper-workflow 從現有 draft.tex 接手；經我確認後登記為已提供的草稿，下一步查證。` |
| 完稿 | `/royce-paper-workflow 交稿檢查：依已確認版本列出待交檔與未解問題，不送件。` |

原版模組需另裝；沒有原版時，可用Royce的單項流程，但不會把內建替代稱為原版。檢查點工具需要Node.js 18以上；使用前先將本 repo 的 `skills/royce-paper-workflow/` 整個複製到Claude Code專案的 `.claude/skills/`。不要將 `.royce-run/` 或其中稿件推上GitHub。詳細流程與命令見[階段接續](skills/royce-paper-workflow/references/stages.md)。

進階功能詳見[文獻、篩選與複審工具](skills/royce-paper-workflow/references/providers.md)及[第一批驗收紀錄](evals/suite-expansion.md)。原版可叫用、內建可操作、完整流程已驗收是三種不同狀態；驗收表分開列出。

### 匯出已核對的稿件

`/royce-paper-workflow 續跑 .royce-run/paper1。用 draft.tex 對照上次複審版本；等我確認終檢後，再匯出來源稿到 paper1-release，不要投稿。`

稿件若在終檢後改動，預設先回到修訂與複審；不會把改過的工作稿當成已核對的版本。請見[終檢與匯出指令](skills/royce-paper-workflow/references/stages.md#終檢與匯出)。目前輸出Markdown或TeX來源稿與雜湊清單，尚不編譯PDF。


### 留住初審意見，逐點查新稿

`/royce-paper-workflow 有初審意見與修稿。先讓我確認 criteria.json 與稿件版本；核可後照稿件核對，不要把 reply.json 的已修改當成證據。未解項目回到修稿。`

[初審、修稿、複審指令與JSON範例](skills/royce-paper-workflow/references/stages.md#鎖定初審意見確認修稿真的有改)。

### 五角色初審實測（Claude Code）

這是Royce原生初審原型，不是呼叫ARS原版。五個審稿角色分別看研究方法、結果報告、可重現性、證據與主張、稿件結構；每席個別回報，再由主持人整理。不同角色仍可能使用同一模型，不能當作五個不同模型或五名真人的同儕審查。

Windows PowerShell，在專案根目錄執行（範例只送出合成稿）：

```powershell
Get-Content -Raw evals/panel/panel.prompt.txt |
  claude -p --model opus --agents evals/panel/agents.json --tools Agent --allowedTools Agent --strict-mcp-config --no-session-persistence --output-format stream-json --verbose |
  Set-Content -Encoding UTF8 panel.local.jsonl
node skills/royce-paper-workflow/scripts/verify-panel.mjs panel.local.jsonl
```

Claude Code 2.1.334的初始化列表可顯示Task，實際呼叫則是Agent。驗證器按同一場JSONL的工具呼叫、開始、完成狀態與實際回傳逐席核對，不讀主持人「全部完成」的自述；缺席、重複或未回傳會以非零結束。把原始輸出留在本機，不提交真實稿件的紀錄。格式驗證不等於審稿結論正確，仍需回到稿件逐條核對。這個範例目前不會自動將建議寫入作者確認的初審決議。

### 把五角色初審接到修稿與複審

先讀五席回傳和原稿，整理建議給作者選，**未收到明確確認不執行登記**。已經有外部審稿人的清單，可走上面的 `review-round`，不需要先重跑五角色。若走本Skill的五席流程，使用 `panel-review-round` 核對真實CLI紀錄以及每個角色看到的稿件。五席提示都必須含完整、逐行用 `L1 `、`L2 ` 編號的同一份原稿；此流程只接受已登記在write的Markdown或TeX。審真實稿件前請先確認可傳給選定服務；下例只用合成稿。

```text
/royce-paper-workflow 五角色初審：這輪先整理五席建議、角色和原文行號，不改檔、不登記。等我確認採用哪些，再用 panel-review-round。
```

`author-selected.json` 是作者確認採用的條目陣列。每筆沿用 `review-round` 的 `id`、`request`、`type`、`oldQuote`／`newQuote`，另外填 `role`、`line`、`evidenceQuote`。例如，方法席的L2建議選用 `"role":"royce-methods","line":2`，`evidenceQuote` 填L2的原句。只偵測稿件改字不足以證明重跑實驗；這類條目用 `manual`，由實際負責人查證後再確認。區分「作者同意這一條修稿」和「這一條已經修好」。

```powershell
node skills/royce-paper-workflow/scripts/checkpoint.mjs panel-review-round .royce-run/paper1 panel.local.jsonl author-selected.json "作者確認清單後記下原話"
```

下一步在同一個run登記Markdown或TeX新稿，執行 `rereview-round`，不改用一般的 `record rereview ... pass`。五席是否實際回報、原稿與所引用行號是否對上會核對，這不證明審稿意見正確，也不是身分驗證。


## 研究發想、口試、交稿：獨立指令

各Skill可單獨安裝，不必先跑完整論文流程。複製各自資料夾到Claude Code專案的 `.claude/skills/`，或Codex專案的 `.agents/skills/`。

| 要做什麼 | Claude Code | Codex |
|---|---|---|
| 用手上資料發想研究 | `/paper-ideas` | `$paper-ideas` |
| 寫前訪談或先做論文骨架 | `/paper-outline` | `$paper-outline` |
| 核對主張與原始證據 | `/paper-evidence` | `$paper-evidence` |
| 精簡文字並保留原意 | `/paper-polish` | `$paper-polish` |
| 用完稿練口試 | `/paper-grill` | `$paper-grill` |
| 核對要交的稿件與附件 | `/camera-ready-check` | `$camera-ready-check` |

使用方式、期刊測試和限制見[繁中教學](docs/usage.zh-TW.md#獨立指令從發想到交稿)。原有 `royce-paper-workflow` 指令和續跑紀錄不變。

第一次寫論文，可先看[新手指引](docs/first-paper.zh-TW.md)，或用主指令的「新手帶寫」從目前進度開始。
