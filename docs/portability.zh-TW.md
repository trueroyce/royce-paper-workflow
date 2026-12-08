# 在Codex與ChatGPT使用Royce Paper Workflow

## Codex：裝在單一論文專案

下方單一資料夾範例只安裝主流程。要安裝 `$paper-ideas`、`$paper-grill` 或 `$camera-ready-check`，請用[獨立指令安裝範例](usage.zh-TW.md#獨立指令從發想到交稿)；Codex專案內選擇 `.agents/skills/`。

把本repo的 `skills/royce-paper-workflow` **整個資料夾**複製到你的論文專案下的 `.agents/skills/`。不要只複製入口檔；同層要保留 `references/` 和 `scripts/`。這不會修改其他專案，也不需要先安裝Claude Code。

例如，在已經開啟的論文專案根目錄中執行PowerShell。把來源路徑換成你解壓縮或clone後的位置：

```powershell
$source = 'C:/path/to/royce-paper-workflow/skills/royce-paper-workflow'
$destination = '.agents/skills/royce-paper-workflow'
if (!(Test-Path -LiteralPath "$source/SKILL.md")) { throw '找不到來源Skill' }
if (Test-Path -LiteralPath $destination) { throw '已安裝同名Skill，請另開測試專案或先備份' }
New-Item -ItemType Directory -Path '.agents/skills' -Force | Out-Null
Copy-Item -LiteralPath $source -Destination $destination -Recurse -ErrorAction Stop
```

從同一專案開啟Codex。先試不改檔的例子：

```text
$royce-paper-workflow 審稿：讀 draft.md，指出最可能推翻主要結論的問題、原文行號及最小修法。不改檔。
```

要換對話接續，用已經建立的進度資料夾：

```text
$royce-paper-workflow 續跑 .royce-run/paper1，只讀檢查點，告訴我最新階段和下一步。
```

本機工具需Node.js 18以上。以此安裝位置為例，在論文專案根目錄執行 `node .agents/skills/royce-paper-workflow/scripts/checkpoint.mjs resume .royce-run/paper1`。續跑只讀現有紀錄，並不會替你開始下一階段。沒有進度資料夾時，先照[檢查點教學](usage.zh-TW.md#3-做一個檢查點換會話也接得上)建立，再改用Codex的路徑。Claude Code和Codex使用的是同一個本機記錄格式；如要接同一個run，請用同一個專案／相同檔案，而不是只複製聊天內容。

## ChatGPT：先確認帳號有Skills入口

如果選單有 **Plugins → Skills → Add → Upload from your computer**，可嘗試上傳本repo內完整的Skill資料夾所封裝的ZIP。只封裝 `skills/royce-paper-workflow`，不要把自己的稿件、`.royce-run/`、審稿紀錄，也不要把整個GitHub repo加進去。上傳後，在對話的Skill選單選取它，先用合成資料測試。

ChatGPT的上傳、掃描及實際執行能力需依帳號驗證；本專案未宣稱已通過ChatGPT上傳或公開上架。若對話沒有可執行的Node工具或拿不到完整進度目錄，改用明列「已確認、仍待查、下一步」的手動交接。這不等於已驗證雜湊，不能稱作鎖定稿或終檢通過。完整本機流程請在有工具的Codex或Claude Code專案操作。

## 審稿不是各平台都相同

- **單次審稿**：讀稿、引用原文位置、區分會推翻結論的問題與寫法建議，不需要第三方Skill。
- **初審清單與複審**：有本機Node與作者確認的清單時，可用共用的 `review-round`／`rereview-round`；不用先跑五角色。
- **原生五角色實測**：現版的 `panel-review-round` 驗證真實Claude CLI的JSONL。Codex／ChatGPT不把同一對話模擬五種觀點當成五席執行，也不生成假紀錄。若Claude CLI證據不可用，先給單次審稿；經作者同意才走一般初審登記。

參考：[Codex官方Skill說明](https://developers.openai.com/codex/skills)、[ChatGPT官方Skill說明](https://help.openai.com/en/articles/20001066-skills-in-chatgpt)。
