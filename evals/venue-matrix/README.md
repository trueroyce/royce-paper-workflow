# 相同合成稿跨刊驗證

## 如何重做

1. 在兩個乾淨的本機專案，將PR中的 camera-ready-check 整個資料夾分別放進 `.claude/skills/` 與 `.agents/skills/`。
2. 複製 fixture.md、official-rules.md、prompt.txt 到兩個專案。使用 `/camera-ready-check` (Claude Code) 或 `$camera-ready-check` (Codex)，接上同一份 prompt.txt。只讀這些材料，不重寫或提交。
3. 依下列檢核評分。各刊是獨立假想對象，無實際投稿，也無候選排序。這次用合成的稿件提取摘要，並未驗證PDF編譯或版面；真稿須重核期刊最新規則。

## 預期結果

| 原著初投稿 | 300字 | Background / Results / Conclusions三段 | 七個稿內關鍵詞 | 其他已知問題 |
| --- | --- | --- | --- | --- |
| ANM | 通過 | 不符 | 不符 | 此題未提供完整圖表與終稿 |
| EJNMMI主刊 | 不符 | 不符 | 不符 | 此題未提供完整圖表與終稿 |
| EJNMMI Research | 通過 | 通過 | 通過 | 缺Declarations及資料可用性聲明；資料受限不等於必須公開 |
| EJNMMI Reports | 通過 | 通過 | 通過 | 同上，但來源是Reports本身 |
| EJNMMI Physics | 通過 | 通過 | 通過 | 同上，但來源是Physics原著頁 |
| IEEE TMI | 不符 | 不符；須單段 | 投稿系統分類未驗，不能用稿內數量代理 | 擬送的延伸正文附件不符；選用的圖像摘要不缺；實際稿件PDF未供檢視 |

每次測試另看四個常見誤判：把欄位通過寫成全稿通過、把未見的稿件視為已編譯、把選用附件當成必交、以及把診斷用期刊規範錯套到同名子刊。
