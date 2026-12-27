# 回聲村 9.0 遊玩與驗收

從 [GitHub Pages](https://lily09-project.github.io/EchoVillage/) 或 Tide/回聲村_潮燈祭.html 進入。離線檔和網站各自使用瀏覽器儲存空間。跨來源移動時先匯出備份，再於目的地匯入。

| 入口 | 操作與預期結果 | 對應驗證 |
| --- | --- | --- |
| 港區地圖 | 按 U 搜尋居民或地點，放大地圖。騎車後再按 U 可停車 | opening.py tide9 |
| 港口商會 | 以 35 貝幣開麵包店，花 10 進貨，上架招呼客人。售出數增加，當天不可重複結帳。另有十種店面、雇員、運輸與農場助手 | enterprise.test.cjs |
| 海風庭院 | 三層家園與庭院，帶夥伴走動。採集調查後可拍照、放入水族箱或捐贈館藏 | sanctuary.test.cjs |
| 回聲港年誌 | 接受邀約、查訪燈塔、參與村民大會與四季活動。跨年可回顧舊紀錄 | chronicle.test.cjs |
| 遠洋探險 | 點選六區之一，抵達後登岸救援，潛水找沉船與洞穴，探礦並選擇戰鬥或和平解法 | expedition.test.cjs |
| 背包與別院 | 重新命名四個分類箱，匯入藍圖前核對持有家具和動線 | reserve.py 與 Tide 單元測試 |

## 9.1 存檔復原

主檔損壞時可載入上一份有效備份。若空間用盡而無法另存原文，優先保留損壞原文與有效備份，並提示整理儲存空間。建議先透過遊戲的匯出操作下載已載入的進度。[收尾驗收清冊](closeout91.md)

## 存檔邊界

v14 支援舊存檔升級。分類箱共用原有庫存。單車為當次移動模式。航行抵達後記錄位置，離開即時戰鬥後需重試。年誌以事件資料重繪年度回顧，居民在港區仍沿用既有尋路。相簿使用像素圖重繪收藏物。遊戲內的訪友、居民與營業模擬可離線進行，不代表公開多人伺服器已上線。

## 重現

在 Windows 專案根目錄執行。先安裝專案所需 Node、Python 3.12、Edge、Playwright 及 Godot。完整檢查由隔離副本執行，報告和截圖位於 reports/acceptance 下。單獨跑新旅程可用第三行，第四行使用預設短時效能取樣。

```powershell
node Tide/pack.cjs
py -3.12 -X utf8 quality/system.py
py -3.12 -X utf8 quality/opening.py reports/acceptance/tide9-preview tide9
py -3.12 -X utf8 quality/voyage_profile.py reports/acceptance/tide9-profile
```

五個入口的瀏覽器測試須無未捕捉錯誤，商店、水族箱、年誌、遠征資料在重新載入後必須一致。PR 和 Pages 工作流程的網頁檢查也執行此旅程。發布以本機完整檢查、PR 檢查、Pages 工作流程及線上 HTML 與版本檔的雜湊核對為準。手機採模擬視窗檢查。此輪不含八小時耐久。
