# 來源與取捨

Royce Paper Workflow由Royce的提問與協作方式主導：先對齊問題，給首選與理由，找會改判的反例，只問最關鍵的一題，再按作者指定的階段收斂。下列來源用來設計各階段工作，無須安裝它們才能使用本Skill。

| 作者／來源（固定版本） | 採用的思路 | 本版怎麼做 |
| --- | --- | --- |
| [Imbad0202／Academic Research Skills](https://github.com/Imbad0202/academic-research-skills/tree/e463920b0d4e04d140369400c1f57b278505891c) | 研究、寫作、審稿分工，以及查證、質疑後修訂 | 同一入口依作者當前工作分流；不移植代理、腳本或整套流程。 |
| [WenyuChiou／research-design-helper](https://github.com/WenyuChiou/research-hub/tree/78bd02eb080f572660d667b2b61b67c4f4c07664) | 用關鍵設計問題把想法收斂成能做的比較 | 優先找會推翻結論的變因，前期測試與正式研究分開。 |
| [WenyuChiou／academic-writing-skills](https://github.com/WenyuChiou/academic-writing-skills/tree/e8bebcef31dcb646a1115b04e1148ef4e90c3469) | 保留作者術語與稿件主線；檢查摘要、圖表、補充資料與審稿回覆 | 讀必要上下文，但只改指定範圍；用原稿與分析紀錄核對每個修訂聲明。 |
| [K-Dense-AI／scientific-writing](https://github.com/K-Dense-AI/claude-scientific-writer/blob/9820740d252800ecf0b8fc066ffb5bf9659f4a51/.claude/skills/scientific-writing/SKILL.md) | 主張有可定位的證據，書目存在與主張受支持分開核對 | 核對表與可貼正文分開，不把內部編號帶進稿件；未使用其外掛或證據工具。 |
| [Gavin Tao／academic-paper-writing](https://github.com/Gavin-Tao/claude-skills/blob/713310bff97dd1901126c2866f4dfa57e95cf08e/academic-paper-writing/SKILL.md) | 以實際數據校正措辭，LaTeX局部改稿要精簡且保留標籤 | 留下作者指定術語、引用鍵與圖表標籤；不照搬作者的全篇改稿偏好。 |

另閱讀[K-Dense citation-management](https://github.com/K-Dense-AI/claude-scientific-writer/blob/main/.claude/skills/citation-management/SKILL.md)和[Clay-HHK ml-paper-writing](https://github.com/Clay-HHK/claude-skills/blob/main/ml-paper-writing/SKILL.md)作為候選，當時沒有執行兩者。這是重新撰寫的獨立實作，未附帶第三方Skill的原文、範例、腳本或資料；各上游之授權以原專案為準。

K-Dense citation-management 已補做原版文字入口的具名呼叫測試；Gavin的局部改稿也完成相同驗證。相關版本與邊界見 [原版整合](UPSTREAM.md)。沒有執行引用查詢腳本。

## 工具箱擴充

- [Academic Research Skills v3.24.5](https://github.com/Imbad0202/academic-research-skills/tree/v3.24.5)，Cheng-I Wu／Imbad0202：工作分階段、搜尋篩選、審稿與複審是本次覆蓋參照。沒有複製或散布上游程式與提示詞；原版按上游方式選裝。參照版本不等於每次本機測試的安裝承諾。
- [Europe PMC REST API](https://dev.europepmc.org/RestfulWebService)，EMBL-EBI：內建公開文獻查詢的資料來源；不打包其資料庫。


## 研究發想、口試與交稿檢查

- [sheilaschoepp/mock-defence](https://github.com/sheilaschoepp/mock-defence)：參考逐題追問與結束講評；本版預設即開始、不寫逐字稿。
- [UCL-ERL LaTeX Submission Checker](https://github.com/UCL-ERL/skills/blob/main/skills/writing/latex-submission-checker/SKILL.md)：參考區分實際編譯與交稿檢查；本版另分提交PDF對版與未驗的證據。
- [aalquwayfili/camera-ready-skills](https://github.com/aalquwayfili/camera-ready-skills)：參考從稿內一致性、圖表到投稿要求的分工。
- [Annals of Nuclear Medicine](https://link.springer.com/journal/12149/submission-guidelines)與[EJNMMI](https://link.springer.com/journal/259/submission-guidelines)：2026-12-08查閱，用於兩個原著初投稿測試設定及校樣分流。並非完整或永久期刊規範。

新增入口、腳本、測試與教學使用本專案原創內容，未複製或打包上述Skill。

## 精簡語句、作者理解與交稿

- 使用者提供的課程簡報 *Tool-Assisted Paper Writing, and Owning the Result*（第1、2份）：參考精簡、作者責任、未決事項及可防衛性檢查。公開實作與合成範例為本專案撰寫，未散布原投影片或講稿。
- William Strunk Jr. 與 E. B. White，*The Elements of Style*：透過上述課程參考精簡和具體表述原則；沒有逐字採錄。
- [Matt Pocock / skills](https://github.com/mattpocock/skills)：課程於寫前訪談提到 grill-me；此版把一問一答用於作者決策及口試，不引入原版指令或程式。

## 素材驅動的研究發想

- [K-Dense-AI / scientific-brainstorming](https://github.com/K-Dense-AI/scientific-agent-skills/blob/main/skills/scientific-brainstorming/SKILL.md)：參考先獨立發想再討論。Royce版讓作者決定停在發散或往下檢驗，不預設正式評分。
- [Si、Yang與Hashimoto，ICLR 2025](https://proceedings.iclr.cc/paper_files/paper/2025/hash/ea94957d81b1c1caf87ef5319fa6b467-Abstract-Conference.html)：參考把創意與可行性分開判斷；本專案的合成題不是對該研究的重現。
- [Google DeepMind／Co-Scientist](https://deepmind.google/blog/co-scientist-a-multi-agent-ai-partner-to-accelerate-research/)：借鏡提出候選後再用反方挑戰和重組。不引入賽制、外部服務或代理架構。
