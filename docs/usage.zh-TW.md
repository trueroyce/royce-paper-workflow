# Royce Paper Workflow｜從安裝到第一份檢查點

這份教學有兩條路。只想討論、寫一段或審幾個主張，從「第一次使用」開始，不需建立工作紀錄。想隔天繼續、保留作者決定或核對交稿版本，再用「做一個檢查點」。

本頁以Claude Code示範；Codex及ChatGPT請看[跨平台安裝與用法](portability.zh-TW.md)。

## 1. 安裝主流程到論文專案

1. 先裝好並登入[Claude Code](https://code.claude.com/docs/en/quickstart)。要跑本機檢查點、篩選或比對工具，再準備Node.js 18以上。若要用下方指令下載，電腦也需要Git。
2. 將本repo的 `skills/royce-paper-workflow` 整個資料夾複製到論文專案的 `.claude/skills/` 下。確認路徑是 `.claude/skills/royce-paper-workflow/SKILL.md`，旁邊應有 `references` 和 `scripts`。不要只複製一個檔，也不必裝另外兩套Skill。
3. 從論文專案根目錄開終端機，輸入 `claude`。已開著舊會話時，可回到正確目錄重開。

如果想先在空白資料夾試用，用PowerShell執行以下指令。建議先確認目前目錄沒有同名資料夾；這個範例遇到同名會停止，不覆蓋。

```powershell
if ((Test-Path 'royce-paper-workflow') -or (Test-Path 'royce-demo')) {
  throw '請換一個沒有同名資料夾的目錄。'
}
git clone https://github.com/trueroyce/royce-paper-workflow.git
if ($LASTEXITCODE -ne 0) { throw '下載失敗，請先確認Git或網路。' }
New-Item -ItemType Directory -Path 'royce-demo/.claude/skills' | Out-Null
Copy-Item -Recurse -LiteralPath 'royce-paper-workflow/skills/royce-paper-workflow' -Destination 'royce-demo/.claude/skills'
Set-Location 'royce-demo'
Test-Path '.claude/skills/royce-paper-workflow/SKILL.md'  # 應為 True
claude
```

在macOS／Linux可下載ZIP解壓縮，再照第2步整個複製進專案。安裝位置可查[Claude Code官方Skill說明](https://code.claude.com/docs/en/skills)。

## 2. 第一次使用：不寫檔的練習

在Claude Code（不是PowerShell提示字元）貼上：

```text
/royce-paper-workflow 比較候選：這是假資料，只討論不改檔。A案用同一人的兩次量測分別訓練和測試，聲稱能推到不同人；B案按人切分，還沒算出結果。請分開哪些主張目前站不住、哪些只是待查，並說什麼資料會讓你改選。
```

你應該看到：A不能聲稱驗證了對新受試者的泛化；B只是比較合適的設計，不能先宣布比較好。這個練習不需要真實研究文件、外部Skill或Node。

日常使用可直接貼相對檔名，不必每次從研究設計開始：

| 想完成的事 | 在Claude Code輸入 |
| --- | --- |
| 想題目，分清短期試跑與正式研究 | `/royce-paper-workflow 研究設計：讀 research.md。先給兩個回答不同問題的方案、最小比較和改選條件，不改檔。` |
| 已有幾案，想先站到反方 | `/royce-paper-workflow 比較候選：讀 options.md。找出最可能推翻首選的理由和最小查核，不改檔。` |
| 擬文獻搜尋 | `/royce-paper-workflow 文獻搜尋：先給查詢式、資料庫和納排條件，不執行查詢。` |
| 整理篩選 | `/royce-paper-workflow 文獻篩選：用我已確認的規則和 decisions.json；列未決件與理由，不代我裁決。` |
| 撰寫章節 | `/royce-paper-workflow 撰稿：依 evidence.md 寫 Methods。只給文字；沒做或沒有來源的地方標待補。` |
| 核對主張與來源 | `/royce-paper-workflow 查證：比對 draft.tex、results.md 與來源，列原句、證據和缺口，不改檔。` |
| 找修稿重點 | `/royce-paper-workflow 審稿：讀 draft.tex，先列前三個會影響結論的問題和原文位置，不改檔。` |
| 核對究竟有沒有修 | `/royce-paper-workflow 複審：逐點比對 draft-old.tex、draft-new.tex 和 response.md，不把回覆信當修訂證據。` |
| 從現有稿件接手 | `/royce-paper-workflow 從 draft.tex 接手，等我確認版本後再登記，下一步查證。` |

需要原版時直接具名，例如「用本專案已裝的原版 academic-paper-reviewer」。找不到原版就會說明並改用內建做法，詳見[選用模組與範圍](../UPSTREAM.md)。

## 3. 做一個檢查點，換會話也接得上

在空白示範專案中開另一個PowerShell視窗（或離開Claude Code後再做），確認 `node --version` 能執行。以下是獨立練習，使用合成內容，不會跑訓練、查網路或投稿：

```powershell
$cp = '.claude/skills/royce-paper-workflow/scripts/checkpoint.mjs'
if (Test-Path '.royce-run/guide-demo') { throw '已有示範紀錄，請換新目錄。' }
New-Item -ItemType Directory -Path '.royce-run' -Force | Out-Null
@'
# Demo research note
Compare two preprocessing methods on the same test units.
No observed performance yet.
'@ | Set-Content -Encoding utf8 '.royce-run/guide-research.md'
node $cp start .royce-run/guide-demo "Compare preprocessing under matched splits"
node $cp record .royce-run/guide-demo research .royce-run/guide-research.md "Confirmed the synthetic plan"
node $cp resume .royce-run/guide-demo
```

最後的輸出應顯示 `latest.stage` 是 `research`、下一步 `next` 是 `screen`。結束會話後，在同一個專案重開Claude Code，輸入：

```text
/royce-paper-workflow 續跑 .royce-run/guide-demo。只讀檢查點，告訴我已完成與下一步，不改檔。
```

實際研究要由作者確認每段產物和決策後再登記。流程是研究設計 → 文獻篩選 → 撰稿 → 查證 → 初審 → 修稿 → 複審 → 終檢 → 匯出。不必把所有工作塞進同一個會話，也不要只憑聊天記憶跳到下一段。請讓 `.royce-run/` 留在版控外，例如事先加入自己專案的 `.gitignore`，勿提交真實稿件、資料或測試紀錄。

## 4. 什麼時候該用進階工具？

- **查公開文獻**：內建可查Europe PMC並記錄查詢式及結果範圍。未公開題目、稿件、個案或識別資料不要放進查詢。出版資料存在不等於支持你的主張。操作見[文獻搜尋與篩選](../skills/royce-paper-workflow/references/providers.md)。
- **初審與複審**：先讓作者確認採用哪些建議，再登記，複審要對照實際新稿。五角色範例需Claude Code能使用相應工具；同一模型的不同角色不是五名獨立審稿人。用法見[README實測](../README.md#五角色初審實測claude-code)和[複審指令](../skills/royce-paper-workflow/references/stages.md#鎖定初審意見確認修稿真的有改)。
- **準備交稿**：作者確認核對過的稿件後，可匯出當前單一Markdown或TeX來源稿與版本清單。核可後又改稿時，先回修稿／複審。**目前不會一起編譯PDF、打包圖表或BibTeX，也不會投稿。**詳見[終檢與匯出](../skills/royce-paper-workflow/references/stages.md#終檢與匯出)。

若找不到指令，先確認Claude Code開在論文專案根目錄，且Skill沒有多套一層資料夾。若Node顯示找不到 `checkpoint.mjs`，請重新確認終端機路徑；若提示版本或檢查點不一致，先停止、保留紀錄，不覆寫也不跳關。


## 獨立指令：從發想到交稿

從包含這些入口的版本開始：更新尚未合併時，切到你正在閱讀的PR分支；合併後使用包含對應功能的`main`。上方初次使用範例只安裝主流程。

在**Skill原始碼根目錄**開PowerShell，以下範例建立新專案並安裝七個入口。只需要部分功能時，從 `$names` 移除不要的項目；只用單一客戶端時，從 `$targets` 移除另一項。遇到同名專案會停止，不覆蓋。

```powershell
$source = (Resolve-Path -LiteralPath './skills').Path
$demo = Join-Path (Get-Location) '../royce-skill-demo'
$names = @('royce-paper-workflow', 'paper-ideas', 'paper-grill', 'camera-ready-check', 'paper-evidence', 'paper-polish', 'paper-outline')
$targets = @('.claude/skills', '.agents/skills')
if (Test-Path -LiteralPath $demo) { throw '測試專案已存在，請換名稱。' }
foreach ($name in $names) {
  if (!(Test-Path -LiteralPath (Join-Path $source "$name/SKILL.md") -PathType Leaf)) {
    throw "目前版本缺少$($name)，先確認是否已切到正確分支。"
  }
}
foreach ($target in $targets) {
  $dir = New-Item -ItemType Directory -Path (Join-Path $demo $target) -Force -ErrorAction Stop
  foreach ($name in $names) {
    Copy-Item -Recurse -LiteralPath (Join-Path $source $name) -Destination $dir.FullName -ErrorAction Stop
    Get-Item -LiteralPath (Join-Path $dir.FullName "$name/SKILL.md") -ErrorAction Stop | Select-Object -ExpandProperty FullName
  }
}
Set-Location -LiteralPath $demo
```

在新專案目錄開啟或重開客戶端。Claude Code用斜線；Codex用美元符號加同名指令。六個獨立入口互不依賴。

- `/paper-ideas 只讀 inventory.md，不查既有題目。給我三個不同的研究問題、各自最小可行比較，以及什麼結果會讓你改選。` 可以在沒有下游結果時使用。
- `/paper-ideas 用 inventory.md 裡的資料、舊模型和失敗結果自由發想。先想我沒想過的問題，保留一個大膽但未必可行的方向，先不定題。` 想進一步收斂時，再請它挑一個現有材料就能驗的問題。
- `/paper-grill 讀 draft.pdf，當核醫審查人，用英文一次問一題。` 回答後等下一題，說 `debrief` 結束並取得講評。預設不改檔或存逐字稿。
- `/camera-ready-check 查 draft.tex、draft.pdf 和 figs/。目標為 Annals of Nuclear Medicine，原著初投稿，只出檢查報告。` 若是接受後校樣，改提供已接受版本、校樣及編輯指示。缺編譯器或規範時相應項目會列未驗，不會代投稿。

選用的Node摘要核對器只核對已抽取的字數、標題與關鍵詞，不會從PDF自動抽取。證據JSON範例：
```json
{"venue":"anm","phase":"initial","articleType":"original","wordCount":300,"headings":["Objective","Methods","Results","Conclusions"],"keywords":["SPECT","DLB","Z-score"]}
```
在repo根目錄執行 `node skills/camera-ready-check/scripts/check-abstract.mjs evidence.json`。另一個測試設定是 `ejnmmi`。Exit 0只代表這三個欄位通過，1代表有明確違規，2代表未驗或輸入錯誤。實際交稿仍須依最新版官方規範和通知。

### 結果剛到或準備修回

- `/paper-evidence 讀 draft.tex 和 summary.csv，只核對 Results 和 Abstract。每條給原句、來源位置、資料切分是否相符，找不到就標未驗。`
- `/paper-polish 精簡 Introduction 第2段，保留限制詞、數值、統計力道和LaTeX標籤。先給可貼文字，不寫檔。`
- 尚未拿到資料：先寫不依賴未知結果的段落，未決事項與修回定位請見[操作範例](../skills/royce-paper-workflow/references/ownership.md)。
- 投稿前：先核對研究主張，再處理語句，最後檢查稿件與附件。如果已經只差版面，可以直接執行`/camera-ready-check`。口試是另選，不把口試當投稿審核。

### 結果未到：先寫不靠猜的骨架

`/paper-outline 讀 study.md，幫我建三頁的LaTeX骨架。結果未到，不填數字。已有決定保留，最後列出我可以先做和仍待查的事。`

想先討論，就改成「先問我一個最會影響設計的問題」。單用此指令不改檔；要跨對話續跑，再用主流程記錄已確認方向和未決事項。

第一次使用不是指第一次安裝軟體：若你**第一次寫論文**，先走[從空白到交稿](first-paper.zh-TW.md)。

已重跑實驗或收到新版報表時，可用[結果換版核對](../skills/paper-evidence/references/result-change.md)標記摘要、表格及圖說哪些還需要重查。它只核對登記過的位置，不改稿。
