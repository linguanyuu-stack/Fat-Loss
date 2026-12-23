# Fat-Loss｜減重與骨骼肌代謝：臨床醫學實證與診所科普資料庫

本儲存庫專為**中／西醫減重與代謝門診**打造，整合了可重複調用的 AI 臨床報告與前端設計 Skills，以及首份核心醫師級實證報告《**減重與骨骼肌代謝：從身體組成判讀到復胖防禦的臨床實證**》（未來將以此嚴謹實證底稿為基礎，延伸產出診所候診區與衛教用的民眾科普版）。

---

## 📂 專案檔案導覽

### 1. 核心醫學實證報告（醫師版）
- [`report.html`](./report.html)：**自成一體（Self-contained）的臨床實證報告原始檔**（所有 CSS 與 6 張手刻醫學數據／機轉 SVG 圖表均為 100% inline，離線開啟與列印零失真，後續更新章節直接修改此檔即可）。
- [`減重與骨骼肌代謝_臨床實證報告.pdf`](./減重與骨骼肌代謝_臨床實證報告.pdf)：透過 Chrome DevTools Protocol 印出之 **A4 印刷級 PDF**（含頁碼與分頁防截斷 QA）。
- [`待調閱清單.md`](./待調閱清單.md)：遵循學術倫理（全程不使用 Sci-Hub），詳列 **6 篇受期刊付費牆限制而僅以官方摘要核實（`EV-U`）之論文清單**。
- [`papers/`](./papers/)：當醫師從醫院或學會圖書館取得待調閱論文之合法 PDF 後，請直接放入此資料夾並告知 AI 檔名，即可抽提全文表格並升級證據標章。

### 2. 已安裝之專案專屬 Skills（位於 `.agents/skills/`，開啟本 Repo 即可自動載入）
1. **[`medical-evidence-report`](./.agents/skills/medical-evidence-report/SKILL.md)**：
   - 產出 A4 印刷級臨床實證更新／文獻回顧報告（含 5 級證據標章 `EV-A/B/C/X/U`、雙層書寫「對病人可以直接這樣講」白話框、中醫雙軌評讀、手刻 inline SVG 圖表規範與 PDF 視覺 QA 流程）。
   - 內附零外部依賴之 PDF 轉換腳本：`node .agents/skills/medical-evidence-report/scripts/build-pdf.js report.html 減重與骨骼肌代謝_臨床實證報告.pdf`
2. **[`impeccable`](./.agents/skills/impeccable/SKILL.md)**：
   - 高標準前端視覺階層、排版工藝、資訊架構與未來製作「互動式民眾衛教網頁／診所科普介面」的設計系統 Skill。

---

## 🔄 如何重新產出 PDF 與執行視覺 QA

```bash
# 1. 將 report.html 轉為 A4 PDF
node .agents/skills/medical-evidence-report/scripts/build-pdf.js report.html "減重與骨骼肌代謝_臨床實證報告.pdf"

# 2. 將指定頁面轉為 PNG 進行排版肉眼檢查（需系統裝有 poppler-utils）
pdftoppm -png -r 120 -f 1 -l 5 "減重與骨骼肌代謝_臨床實證報告.pdf" preview/page
```
