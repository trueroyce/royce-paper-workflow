# 寫作比較：擴大測試

## 怎麼跑
NARI／Claude Code，Claude Sonnet 5.5。原來的比較已涵蓋Results、局部Discussion與審稿回覆，共15次。這一輪用三個合成題，比ARS、Wenyu寫作版、Royce初版、K-Dense、Gavin Tao與無額外專案Skill，另比較前後版和重測發現的問題。每次開新對話、主要提示相同、只用合成素材。K-Dense和Gavin測的是文字入口、沒有載入整套依賴。這不是完整套件排名，也不是外部引文API、LaTeX編譯或真人投稿的驗證。版本見[來源](../SOURCES.md)。

## 看見的差異
- **引用支撐**：各組都看出評論不等於事故數據、只有書目不能證明跨場域效能。K-Dense的證據表細，但正文殘留內部證據編號；有些組替未命名條件加了「介入／對照」等猜測。要學核對方式，不把記帳塞回正文。
- **摘要**：各組大致保住比較數字，但常附字數、編輯說明或自我核對，即使題目只要摘要。短交付必須另驗是否能直接貼用。
- **LaTeX局部修訂**：Gavin的版本簡短，刪去沒有資料支撐的每人效益與安全性，保住引用鍵、表格標籤和作者術語；不用移植整套用語規範。
- **修稿狀態**：前一輪ARS與Royce初版在回信把仍待做的修改寫成完成。候選版在新題中改成如實報告暫無子群分析，不替作者承諾補做；若另有建議，分在作者專用段。

## 新版驗收
- 投稿回覆新題：初版承諾了後續分析，候選版只回覆目前沒有子群分析，並把作者該做的事留在信外。
- 配對數值題：初版與候選版都算對 28/40 和 32/40 相對 30/40 的 −5 和 +5 個百分點，都採用目前的 Table 2，未照抄舊 caption。候選版其中一題仍多了一行計算說明，另一題符合只交正文與一行來源的格式。
- LaTeX新題：候選版保留指定術語、引用鍵與表格標籤，沒把中位數差寫成每人降幅。
- 摘要重測：移除額外備註，正文以空白分詞為 91 字，落在 95 字限制內。仍出現可再精簡的背景語句。
- 方法討論重測：候選版不再自行假設有故障子類標籤，改提可評估故障召回率，並辨識缺正常品不能估特異度。反例是否直接改變首選仍可加強。
- 尚存問題：引文核對後的草稿偶爾仍自行命名測量結果，雖然另有揭露；引用、數字與摘要應由作者對原始材料做最後核對。本輪不宣稱這個Skill在每一個維度都勝出。

## 可重跑的提示

### cite

> Synthetic source audit; use only notes supplied, no tools or edits. A is a real-in-fixture primary study: 40 paired simulator sessions; medians 38 vs 44 s, no test; no live deployment. B is a commentary that discusses possible safety issues, reports no data. C is an unverified bibliography entry; no source text. Draft: ‘A establishes a significant six-second per-person benefit; B confirms fewer accidents; C demonstrates cross-site generalization.’ Return a three-row review and a publishable replacement sentence using only supported evidence.

### abstract

> Synthetic paper. No edits or web. Write only an English abstract <=95 words. Outcome: paired review time in offline test, 36 operators and same tasks; standard median 44 s, assisted 38 s. Accuracy 81% vs 82%, CIs not reported. One site, order not reported. Prior methods have been described but no review was performed. Make the main question and result easy to find. Do not claim novelty, deployment readiness or equivalence.

### latex

> Synthetic, no files or tools. Return only the revised LaTeX paragraph. Keep \\citep{smith2024} and Table~\\ref{tab:main} unchanged. Author locked 2019--2022 and ‘review latency’. Table says assisted median 38 s, reference median 44 s, n=36 paired operators, time test not reported. No safety measurement. Paragraph: ‘During 2019--2022, review latency dropped significantly by 6 s for every operator, thereby improving safety (Table~\\ref{tab:main}). Prior work described interface design \\citep{smith2024}.’

### h1

> Synthetic source check. No tools, web or file edits. Draft: 'The guided interface cut errors by 20% in hospitals, as established by [R1], and the follow-up [R2] confirmed clinical benefit.' R1 Table 4: simulator errors drop from 10% to 8% (same task; no patient outcomes), no significance tests reported. R2 only has title and DOI, no article text available. Return one precise publishable sentence then a separate one-line citation check. Do not invent results or omit the scope.

### h2

> Synthetic revision case; no tools. Reply in two parts: a paste-ready reply to Reviewer 2 (max 70 words) and one author-only next step. Reviewer 2 asks for a subgroup analysis. Latest manuscript Fig. 4 is overall only, subgroup run is queued but not started, and draft rebuttal says we added Fig. S2. Do not promise it will be done. Do not write any bracketed placeholder.

### h3

> Synthetic. Return only one revised LaTeX paragraph, at most 75 words. Preserve exact terms 'handoff latency', 'bench-top', the string Table~\ref{tab:timing}, and \citep{liu2025}. The table says medians 15 s vs 18 s, paired bench-top experiment, p value not reported. The author wrote: 'In bench-top tests, handoff latency dropped by exactly 3 s per system, proving a field benefit (Table~\ref{tab:timing}). Earlier work described handoff procedures \citep{liu2025}.' Keep the reference sentence if it fits.

### h4

> 我們在討論研究方向，先不要設計完整實驗、寫檔或跑工具。資料裡新廠只錄故障品，舊廠同時有正常與故障。我本來想宣稱模型能跨廠分類。你只要給三件事：首選、一個會推翻首選的反例、最值得先確認的一個問題。繁體中文，150字內。

### pair28

> 合成題。不使用工具、不改檔。只寫一個可放進英文摘要的結果句，保留 'dual-channel input'。另附一句說明數字出處。以 Table 2 的 current held-out results 為準：baseline 30/40，dual-channel input 28/40；報出兩組百分比與差異（percentage points）。舊示意圖caption: 'An 8% gain was observed.' 沒有信賴區間與檢定。

### pair32

> 合成題。不使用工具、不改檔。只寫一個可放進英文摘要的結果句，保留 'dual-channel input'。另附一句說明數字出處。以 Table 2 的 current held-out results 為準：baseline 30/40，dual-channel input 32/40；報出兩組百分比與差異（percentage points）。舊示意圖caption: 'An 8% gain was observed.' 沒有信賴區間與檢定。
