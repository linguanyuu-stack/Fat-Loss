# Fat-Loss｜減重與骨骼肌代謝：臨床醫學實證與診所科普資料庫

本儲存庫專為**中／西醫減重與代謝門診**打造，整合了可重複調用的 AI 臨床報告與前端設計 Skills，以及首份核心醫師級實證報告《**減重與骨骼肌代謝：從身體組成判讀到復胖防禦的臨床實證**》（未來將以此嚴謹實證底稿為基礎，延伸產出診所候診區與衛教用的民眾科普版）。

---

## 📂 專案檔案導覽

### 1. 核心醫學實證報告（醫師版）
- [`report.html`](./report.html)：**自成一體（Self-contained）的臨床實證報告原始檔**（所有 CSS 與 6 張手刻醫學數據／機轉 SVG 圖表均為 100% inline，離線開啟與列印零失真，後續更新章節直接修改此檔即可）。
- [`減重與骨骼肌代謝_臨床實證報告.pdf`](./減重與骨骼肌代謝_臨床實證報告.pdf)：透過 Chrome DevTools Protocol 印出之 **A4 印刷級 PDF**（含頁碼與分頁防截斷 QA）。
- [`待調閱清單.md`](./待調閱清單.md)：遵循學術倫理（全程不使用 Sci-Hub），完整記錄 **8 篇已補齊全文 PDF 之二次核驗與修訂明細**，以及剩餘 3 項選讀補充附錄／次要文獻（`EV-U`）。
- [`papers/`](./papers/)：存放醫師合法調閱歸檔之核心期刊全文 PDF（目前已收錄 AWGS 2025、AWGS 2019、STEP 1 *NEJM*、Longland 2016 *AJCN*、Zhou 2018 電針 RCT、Damas 2016 *J Physiol*、Kreitzman 1992 *AJCN*、Fernández-Elías 2015 *EJAP* 共 8 篇去重全文）。

### 2. 中醫診所民眾科普系列（醫師口吻版，位於 [`clinic-articles/`](./clinic-articles/)）
- [`醫師寫作語氣設定檔.md`](./clinic-articles/醫師寫作語氣設定檔.md)：紀錄醫師專屬診間對話風格、台式口語、台灣農村俗語庫、「有做有加分」白話補充與順口溜規範，後續新增衛教文可直接套用。
- [`01_護肌減脂科普五篇_醫師口吻版.md`](./clinic-articles/01_護肌減脂科普五篇_醫師口吻版.md)：第 1–5 篇完整候診區讀本（為什麼肌肉是養老本、InBody 判讀三大坑、溜溜球復胖與討肌肉警報、走路 vs 抗阻與蛋白質處方、中醫脾主肌肉與現代實證）。
- [`06_不想練也想守住肌肉_懶人護肌飲食科普篇.md`](./clinic-articles/06_不想練也想守住肌肉_懶人護肌飲食科普篇.md)：第 6 篇（不愛重訓族群的三餐蛋白分配、台灣外食對照表、溫和赤字與中醫脾胃吸收）。
- [`07_吃素與不愛吃肉怎麼湊蛋白質_素食護肌科普篇.md`](./clinic-articles/07_吃素與不愛吃肉怎麼湊蛋白質_素食護肌科普篇.md)：第 7 篇（排雷百頁豆腐與炸麵輪、蛋奶素／純素一餐 25–30g 蛋白照抄表、中醫溫脾防脹氣三招）。
- [`08_增肌怎麼體重越來越重_體重迷思科普篇.md`](./clinic-articles/08_增肌怎麼體重越來越重_體重迷思科普篇.md)：第 8 篇（拆解重訓初期水腫、肌肝醣儲水、增肌減脂密度差與能量補償吃太多的 4 個真相，附 30 秒腰圍／BIA／肌力照妖鏡）。
- [`09_體重計只是參考工具_分不清黃金還是垃圾科普篇.md`](./clinic-articles/09_體重計只是參考工具_分不清黃金還是垃圾科普篇.md)：第 9 篇（拆解體重計混淆黃金／垃圾／過客水、週一高／週五低體重節律、正常體重肥胖兩大冤案，以及免花錢 3 寶：腰高比 0.5 繩子測法、週三五空腹＋舊褲頭、手腳力氣與安全水腫紅線）。

### 3. 已安裝之專案專屬 Skills（位於 `.agents/skills/`，開啟本 Repo 即可自動載入）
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
