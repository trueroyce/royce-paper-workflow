# 選用原版Skill

Royce的入口可以單獨使用，也能呼叫同一個Claude Code專案裡已可用的原版Skill。這不是一鍵安裝套件；原版由作者的發行管道安裝，原指令仍可個別使用。打包整套插件及自動選路徑尚未驗證。

| 任務 | 原版Skill | 來源 |
| --- | --- | --- |
| 研究設計 | research-design-helper | [WenyuChiou / research-hub](https://github.com/WenyuChiou/research-hub/tree/78bd02eb080f572660d667b2b61b67c4f4c07664) |
| 段落與章節寫作 | academic-writing-skills | [WenyuChiou / academic-writing-skills](https://github.com/WenyuChiou/academic-writing-skills/tree/e8bebcef31dcb646a1115b04e1148ef4e90c3469) |
| 論文寫作與修訂 | academic-paper | [Imbad0202 / Academic Research Skills](https://github.com/Imbad0202/academic-research-skills/tree/e463920b0d4e04d140369400c1f57b278505891c) |
| LaTeX局部改稿 | academic-paper-writing | [Gavin Tao](https://github.com/Gavin-Tao/claude-skills/blob/713310bff97dd1901126c2866f4dfa57e95cf08e/academic-paper-writing/SKILL.md) |
| 核對手頭資料能否支持引文 | citation-management | [K-Dense-AI](https://github.com/K-Dense-AI/claude-scientific-writer/blob/9820740d252800ecf0b8fc066ffb5bf9659f4a51/.claude/skills/citation-management/SKILL.md) |

在同一個專案啟用你選的原版，確認Claude Code可見的名稱（插件可能顯示命名空間）；明確指定要用哪個，例如：

`/royce-paper-workflow 用原版 academic-paper，把這段討論改得更精準。只給我一段，不改檔。`

操作順序：Royce先讀清楚題目，叫用原版；再依作者的限制把結果整理成可用交付。不自動裝外掛、跑上游腳本、查網或送稿。缺少原版時，提示並繼續走內建流程。各原版的作者、版本及授權保留，未收錄其檔案。

## 實測邊界

在NARI以Claude Code用合成案例確認三個具名原版的Skill呼叫，以及刻意不安裝時的提示與回退。測的是專案內原版Skill入口，不是整個插件的全功能驗收。ARS測試句保住中位數和「不能證明最優」，但仍把未知指標方向推成可能較好；作者須回看證據。沒有測外部工具、上游腳本、投稿、插件命名空間或跨市場相依安裝。

## Gavin與K-Dense原版路徑

在NARI用Claude Code及純合成測資，確認從Royce入口具名呼叫上述兩項原版。第一輪發現改稿會把「前人描述」改成「我們採用」，也會把「未報告」擴成「未評估」。加入交付前核對後重跑：Gavin保住兩個 LaTeX 標籤及原來語意；K-Dense把 DOI 未查證、原文沒提供與主張不受支持分開。沒有執行K-Dense的搜尋API、驗證程式或第三方腳本。未安裝的 scientific-writing 測試走內建回退。此處新增的是可選原版呼叫，不把第三方檔案打包進本repo。

### 擴充候選：文獻與審稿

ARS 的 `deep-research`、`sr-screener` 與 `academic-paper-reviewer` 是額外模組，請依作者的[安裝指南](https://github.com/Imbad0202/academic-research-skills/blob/v3.24.5/docs/SETUP.md)安裝，再核對 Claude Code 顯示的名稱。工作流只呼叫已可用的原版，不打包其檔案。工作階段保存是 Royce 的本機工具，並非匯入或執行 ARS 的內部狀態。適用範圍、實測結果與尚未驗證的情況須分開記錄。
