# 回聲村本機驗證

## 9.1 收尾驗收

準備 Node.js 24、Python 3.12、Microsoft Edge、Godot 4.5.2 與完整 Git 歷史。Godot 可由 `GODOT_EXECUTABLE` 指定。從專案根目錄執行以下命令。

```powershell
py -3.12 -m pip install -r quality/requirements.txt
py -3.12 -m playwright install firefox webkit
py -3.12 -X utf8 quality/final_acceptance.py
```

報告在 `reports/acceptance/final-*/`，包含候選 SHA、清冊計數、系統報告位置、三輪存檔與航海量測及十次釣魚結果。Tide CI 使用 `--web-only`，效能量測執行一輪。系統測試會先隔離資料，失敗時保留日誌與截圖。逐項判定與 Pages 發布另憑清冊、CI 和正式站資料核對。

v13 新增 `Tide/reserve.test.cjs` 及 `quality/reserve.py`。前者驗證職業上限、換職、收納數量及存檔遷移，後者在隔離瀏覽器測試 375 × 667 與 1366 × 768 的最愛保留、部分取回與配額不足回復。兩者都已納入網頁驗證。

版本清單從實際打包頁的格式宣告取得 schema。效能報告的 schema 記錄玩家匯出檔版本，current 為該版本的寫入時間。歷史基準 v7 不代表上一版，直接遷移另用 v12 測試。

8.0 開發版新增 15 種視窗入口檢查與三引擎港區流程。執行 `python -X utf8 quality/harbor_engines.py reports/acceptance/port8` 可單獨重現 Edge、Firefox、WebKit 的搖桿、進入驛站、鍵盤返回與拜訪居民。

quality/frontier.py 以預設進度測試第 1 層，再以進度樣本測試 B101、B102 石印與 B200 寫入失敗復原。quality/mine_run.py 從新存檔逐層讀取畫面按鈕解謎，驗證 200 層、10 組不同壁畫、10 次重載和 600 顆晶石。quality/decade.py 使用遊戲動作模擬十年，每 28 日重載檢查背包、修訂號和七日輪替。另可執行 `python -X utf8 quality/voyage_profile.py reports/acceptance/profile8`，需本機 Edge、Playwright 和 Git 歷史中的 5604dd9、5d6017d、401f742。[判定標準與量測](../docs/tide/frontier.md)。

在 EchoVillage 根目錄執行 `python -X utf8 quality/system.py`。只驗證 Tide、企劃與 PR 規則可加 `--web-only`。每次輸出在 reports/acceptance 下獨立目錄，包含繁中報告、原始日誌、畫面與輸入雜湊。任何一關失敗即回傳非零。測試副本保留在 .test-data 下以便查錯。

完整發版耐久測試可用 `python -X utf8 quality/system.py --endurance`。使用含舊版提交的完整 Git 歷史。一般 PR 會檢查圖集、編輯器、實際遊戲和十年模擬。加上此參數後，另以同一份輸入快照執行 8 小時的離線航行、存檔、重載循環，並核對雜湊、升級前原檔與降版鎖。進行中的 soak-progress.json 只代表進度，必須等到驗證報告內 endurance 通過。幀率是循環開始前的四秒取樣。

Windows 需 PowerShell 7、Windows PowerShell、Git、Node 24、Edge、Python 3.12，先執行 `python -m pip install -r quality/requirements.txt` 及 `python -m playwright install firefox webkit`。若設定 PLAYWRIGHT_BROWSERS_PATH，安裝和執行時應使用相同路徑。完整測試需在 tools/godot 放入 Godot 4.5.2 主程式與 console 執行檔。首次完整測試會從官方來源抓取經固定雜湊驗證的 Web 範本和 npm 鎖檔套件。請在可信任的本機工作目錄執行。

|項目|判定方式|
|---|---|
|原版|明細與總數均符合 137 項，所有結果為真；90 日內 90 次存檔，日數 91 與 90 分別在主檔與備份，原長測門檻全部成立|
|視覺與包裝|四種解析度各 19 張 PNG 尺寸正確，Windows 執行檔可開啟，Web 畫面色彩及亮度達標，手機同意後才載入原版，PCK 中斷會顯示警示並可重載|
|Tide|17 項規則含 100 個種子各跑 112 日生產及讀檔；只計 rules.js 行及函式 100%、分支至少 95%。單檔走完祭典、建設、首航與重讀|
|效能|同裝置原版與快取版 40 組路線逐步相同、每步可走。每版 40 批各 10 次，批均值中位數須改善、P95 低於 16.67 ms。整段測量 GC 後 JS 堆增量小於 8 MiB，不含初始化快取成本|
|復原|離線、權限拒絕、配額耗盡、主檔毀損及未來版本。保留上一筆可用資料，不能覆寫未來版本|
|PR 與資安|候選檔規則零命中，合成敏感值須命中。驗證固定 Actions、唯讀 CI、依賴版本、鎖檔、重建一致、過期內容與格式。這不涵蓋所有已知漏洞或產品權限稽核|
|企劃|40 章、兩張圖合計 12 區、100 次切換、數值上下限及非法輸入、三種寬度|

CI 的 Tide 工作執行快速模式。原版由既有 Windows、Linux 視覺、Nightly 與 Web 工作驗證。效能數值與人機介面仍需目標裝置複驗。壓力測試只針對本機隔離環境。

## 群島來信 5.0

在根目錄執行 `python -X utf8 quality/system.py`。要縮短開發迴圈可加 `--web-only`，會略過 Godot、發行包與十二島長流程。完整模式另以 odyssey.py 走訪十二區與二十四處室內，逐島重開並核對結算。報告位於 reports/acceptance/各次執行目錄。請對照 inputs.json 確認測試版本，失敗保留原紀錄。實機、人工與公開服務依企劃第 39、40 章另行驗收。

## 第 39 章港口回環測試

系統測試將 HARBOR_LOAD 設為 yes。以記憶體 SQLite、同程序 HTTP 客戶端、每批最多 24 筆請求，依次建立 1、10、100 房。每房 12 個獨立測試帳號，各查詢三次且必須看到 12 人。每級 P95 < 250 ms、P99 < 500 ms、程序 RSS 增量 ≤ 256 MiB。每次延遲保存於 expansion.log，成功後另輸出 load.json。測試包含門檻相等、超額與合法邊界反例。若有其他高負載作業，仍保留失敗結果並分開重測。

本機首輪百房 P95 189.17 ms、P99 496.24 ms。加嚴判定後另一次十房 P95 828.24 ms 失敗。重用 SQLite 陳述式，改為查詢時檢查指定房間期限、建房時清理過期資料，重跑百房 P95 137.39 ms、P99 284.85 ms，RSS 增量 142888960 B。當時機器負載不同，這些數據僅為觀測值，不能單獨歸因於程式修改。此測試不代表 1200 條同時連線、磁碟寫入效能或獨立服務程序的常駐記憶體。

### 本次新增案例

journey 將 20 組議會狀態逐一存檔、重載、檢查年鑑及截圖，並對 12 組待議補投。rooms 使用兩個獨立 Edge 工作階段，涵蓋復原、備份、加入房間、共用船位及協力點燈。expansion 另驗證 112 日改班與退貨、期限、重複結算、維護期間帳號可用、復原碼撤銷與過期船位拒絕。這些測試使用隔離資料，不接觸線上帳號。

## 跨瀏覽器、故障與雙程序負載

網頁與完整模式都會執行 transfer、recovery 和獨立程序負載。transfer 以隔離 Edge 第五天舊檔匯出，再以 Firefox 在三槽全滿時匯入，逐欄比對新槽、原檔、IndexedDB、拒絕過期上傳、斷線後重返同一房。它只測桌面瀏覽器。

recovery 先停用對外監聽，用臨時資料強制中止伺服器和未提交交易的寫入程序。完好的檔案要能重啟，主庫截斷後以備份和最新紀錄還原至新目錄。要求拒絕不同來源、版本倒退、缺檔、損壞、重用輸出路徑，撤銷仍然生效，雲端檔逐欄相同、郵戳僅一份。以毫秒記錄從截斷主庫到重啟並查核完成的時間，要求低於一小時。小型合成資料未涵蓋跨機房硬體故障。

load.json 為同程序結果，server-load.json 為獨立程序結果。兩組使用相同門檻與記憶體 SQLite，報告顯示第二組伺服器 RSS。測試只綁定本機，不向公開站發送壓力或故障流量。

### 跨年家園操作

year 以全新、離線的 Edge 設定檔進行。只有玩家操作可改變遊戲狀態，程式讀取日數、體力、庫存、貨幣和家具座標作為比對。前十天每天取木六次，第十一天以每兩份 12 貝幣賣完 60 份。期初 60 加上 360，扣掉 300 擴建後應餘 120。三套布局各放置一件家具，收納再撤銷，下載並驗證 PNG 標頭。第 1、29、57、85、113 天重載檢查季節，最後核對三套布局與餘額。輸出 year.log、year-*.png。這是自動操作，真人辨識與實機手感另行記錄。

## 6.0 島嶼生活

在根目錄執行 `python -X utf8 quality/system.py`。既有 GitHub Actions 的 `--web-only` 也會跑四組新模組測試和 `quality/life.py`。測試用隔離快照、臨時瀏覽器及本機電臺，報告在 `reports/acceptance/<執行編號>/驗證報告.md`。

- 以 v5 無新欄位存檔作正例。部分遺失、未登岸印章、超出 31 的旗標及未來資料必須拒讀。逐日檢查 1,120 次 JSON 往返完全相等。此項量測存檔，沒有模擬十年連續渲染。
- 960×540、390×844、844×390 必須能點選新入口，完成播種、回信、調查與蓋印，重新載入後四項結果一致且無未處理例外。截圖以 new、walk 開頭。瀏覽器模擬無法替代實機。
- 舊規則覆蓋門檻仍限 rules.js。擴充模組以資料全集、非法參數、重複操作、金額上限與寫入失敗回復等斷言驗證。裝置 FPS 和真人試玩另計。

## 8.0 開場與首信

執行 `python -X utf8 quality/opening.py <輸出資料夾> [village|sea|rescue|deliver|old|scenes|layout]`。各部分使用獨立瀏覽器，可同時執行。內容包含新檔、教學、途中重載、兩結局、兩種送信選擇、儲存失敗復原、v4 舊檔、背包出售、地道往返、100 次畫面切換及版面檢查。system.py 將互不影響的操作測試分四組並行，路徑延遲與百房負載仍單獨量測。

執行 `python -X utf8 quality/shores.py [a|b|c|d|e|f]`。a 至 c 走完十一座島並完成一次跨島買賣，d 為潛水，e 為住宅、地下室與騎馬，f 為跨年盛會、新村、釣魚大賽與相簿，結束時重新載入並比對存檔。釣魚大賽在釣到第一條魚後會把計時快轉到最後兩秒，不代表九十秒的完整體驗。
