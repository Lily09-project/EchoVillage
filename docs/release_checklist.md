# Echo Village 發布檢查表

## 12.5 · 南街生日會

- [x] 本機 Node 354 項、Python 6 項通過。Tide/district.test.cjs 驗證三位居民生日、跨年倒數、雙向防重領與庫存上限。
- [x] quality/street.py 在 Edge 的 1280×720、390×844、844×390、320×568 驗證小禾回訪當日慶生。種子由 2 增至 4，重載後仍為 4，生日卡可回看且無再次領取入口。
- 發布時核對 PR、主分支工作流程、Pages 首頁 SHA-256、說明頁及線上南街流程。外部實機保留待驗。

## 12.4 · 南街野餐日

- [x] 本機 Node 352 項、Python 6 項通過。Tide/district.test.cjs 驗證三種邀約、跨畫面防重領、庫存滿時料理與好感回復原值。
- [x] quality/street.py 在 Edge 的 1280×720、390×844、844×390、320×568 驗證免費野餐、缺料理不可用餐、釣魚邀約、隔日重載與回訪。小禾好感由 2 增至 3，收到一顆雞蛋。
- 發布時核對 PR、主分支工作流程、Pages 首頁 SHA-256、說明頁與線上南街流程。外部實機保留待驗。

## 12.3 · 南街小掌櫃

- [x] 本機 Node 350 項、Python 6 項通過。Tide/district.test.cjs 驗證報價不扣庫存、單價上限、共享庫存、實際入帳及跨日重開。
- [x] quality/street.py 在 Edge 的 1280×720、390×844、844×390、320×568 驗證移架、上架、報價與收據同為 9 貝、售罄撤架、重載後無重複結帳入口與隔日恢復報價。
- 發布時核對 PR、主分支工作流程、Pages 首頁 SHA-256、說明頁與線上南街流程。外部實機保留待驗。

## 12.2 · 溪畔豐收

- [x] 349 項 Node、6 項 Python 通過。跨年作物、庫存上限、部分成熟、年鑑及防重領見 Tide/district.test.cjs。
- [x] quality/street.py 在桌機、手機橫直向及 320px 窄螢幕操作三塊田，驗證單格與批次澆水、睡眠、收成、交易、重載。野餐一份加收成六份，庫存七份且年鑑只增加六份。
- 發布時核對 CI、Web、Pages、主分支、首頁 SHA-256、說明頁與 v20 存檔。外部實機保留待驗。

## 12.1 · 南街尋信

- [x] 本機 347 項 Node 測試通過，涵蓋四種機關進度、兩種潮位、兩種結局與非法索引。
- [x] quality/street.py 於 1280×720、390×844、844×390、320×568 通過招牌、尋信、交信、潮位提示、交易及重載。
- [x] 系統 Python 六項通過。沙箱虛擬環境的逾時清理曾失敗，未變動測試門檻。
- 發布時另核對完整 CI、Pages、主分支 SHA、首頁雜湊與 v20。外部實機保留待驗。

## 12.0 · 島嶼日常

- [x] [P133–P192 對照與重驗](tide/street12.md)及離線包重建。
- [x] 本機網頁驗收通過。港區一般與省電模式量測為 60.02 和 29.99 FPS。存檔與地圖 P95 為 2.3 和 27.9 ms。這些數據來自加入移動貨架前的候選版。
- [x] 補上移動貨架後，南街六組規則、四尺寸觸控與桌機操作、交易及重載通過。
- 最終提交須通過 CI 和 Web 工作流程。合併後核對部署 SHA、首頁雜湊、v20 說明頁與正式站南街操作。
- 實體手機、真人試玩、公開多人主機和異地還原留待外部驗收。未執行八小時耐久。

## 11.0 · 群島物語

- [x] 本機 340 項 Tide 測試、6 項 Python 測試與完整網頁驗收通過。
- [x] 九分頁 × 四種視窗，舊選單 35 入口 × 四種視窗。統一換行後重跑九分頁操作與重載。
- [x] 隔離環境驗證 v18 升級、拒絕損壞資料、交易回滾、復原與 100 房負載。
- [x] 核對 [P73–P132 範圍](tide/islandlife11.md)，更新離線包、說明頁、地圖編輯器及伺服器映像依賴。
- 合併前以當次 PR 的 CI 與 Web 檢查為準。發布後核對 master、部署 SHA、首頁 SHA-256、version.json、說明頁與舊網址。
- 外部手機、真人試玩、公開多人主機、異地復原留待外部驗收。依約不跑八小時耐久。

## 10.0 · 群島煥新

開啟手帳，從「今天」前往四季小院與暗礁郵路，或在「這一週」查看週獎勵。當天完成一個每日小目標、採香草及垂釣，即可領取 15 貝幣，季末一週加碼為 24 貝幣。每解開四條暗礁航道可再獲得 12 貝幣。

[查看十二階段內容與驗收紀錄](tide/renewal10.md)

P61–P72 本機通過 332 項 Node 測試、6 項 Python 測試、11 組 opening 流程、35 個離線入口 × 4 種視窗、三引擎港區測試、跨瀏覽器 v4 至 v18 復原與議會驗證。外部實機與真人驗收待驗，未跑八小時耐久。

## 9.9 · 暗礁郵路

從「手帳 → 暗礁郵路」進入藏寶圖。回聲港直接開放，其餘 11 區依登岸調查解鎖。讀出暗礁上的記號，找齊當地海藏，決定三封居民回信的走向。村民隔日寄回謝禮，港區景物也會留下你的選擇。支線記錄使用 v18，可讀取 v16 與 v17。

P49–P60 本機通過 330 項 Node 測試、cove、allotment、old、audit-version-update 與 Pages 清單測試。外部實機與真人驗收待驗，未跑八小時耐久。

## 9.8 · 四季小院

從「手帳 → 四季小院」種當季作物、野採、釣稀有魚、烹調與布置家園。每三天可收成，海釣、料理與農作專長會影響收穫。家具首次擺放花費 8 貝幣，移動免費。小院可下載明信片。舊存檔可升級到 v17，舊版本無法讀回新進度，跨裝置前請匯出備份。

P37–P48 本機通過 327 項 Node 測試、allotment、old、daily-life、audit-version-update、Pages 清單測試。外部實機與真人驗收待驗，未跑八小時耐久。

## 9.7 · 海港導覽

地圖同步標記主要目標與移動路線。背包搜尋可同時查看分類數量、已勾選品項和總價。手帳、商會、庭院、航海及居民面板使用不同配色，工具列提供用途提示。

P25–P36 本機通過 323 項 Node 測試、layout、menu-review、audit-map-navigation、audit-hud-contrast、scenes 和 140 次入口點擊。外部實機與真人驗收待驗，未跑八小時耐久。

## 9.6 · 晴雨之間

回聲港新增分層天色、雲影、屋簷滴水、水窪和季末彩燈。街角植物依季節換色。居民拜訪時會揮手或回應，步伐、農作、採集與釣魚也加入新的動作細節。

P13–P24 本機通過 323 項 Node 測試及 light、motion、town、daily-life、fitting。外部實機與真人驗收待驗，未跑八小時耐久。

## 9.5 · 石板街與海港郵戳

開場加入燈塔郵戳與像素進度紋。回聲港鋪上錯縫石板，屋瓦、路燈和海面增加細節。玩家走到房屋後方時，屋頂會淡出。動態蝴蝶和秋葉會在減少動態或省電模式下停用。

P01–P12 驗收範圍涵蓋 322 項 Node 測試、layout、light、audit-idle-prefetch、menu-review。外部實機與真人驗收待驗，未跑八小時耐久。

## 9.4 · 潮線來信與海港郵局介面

### 前端收尾的六段規劃與驗收

| 順序 | 範圍與處理 | 通過標準 |
| --- | --- | --- |
| 1 | 盤點離線選單的 5 個目的地、18 張圖卡與 12 個其他入口 | 320×568、568×320、390×844、1280×720 逐一開啟，分別留圖與索引 |
| 2 | 港區選單、職業天賦、原版潮燈祭 | 選單捷徑和天賦按鈕至少 44×44 CSS px，日期列金字有深色底 |
| 3 | 手帳、心事本、貓咪委託與相簿 | 未解鎖的心事不透露人物，未養貓與空相簿有插圖及可操作入口 |
| 4 | 家園、船艙、展示廳與試衣間 | 窄螢幕標題可換行，試衣間分類可橫滑，試穿未套用時不變更衣著 |
| 5 | 存檔管理與重新遊玩 | 只有目前槽位標記為使用中。開啟重新遊玩後直接按 Enter 會取消，記憶體狀態與瀏覽器存檔均不變 |
| 6 | 回歸及發布 | 本機測試、PR 檢查、合併後發布工作流程依序通過，最後核對線上與本機入口檔案 |

本輪本機驗收通過 35 個入口 × 4 種尺寸，共 140 次開啟。初測職業天賦在三種尺寸共出現 60 個低於 44 px 的按鈕，橫向重新遊玩有 2 個。修正後這兩組均為 0。

入口測試每次建立獨立的離線瀏覽器環境，避免原版畫面偏好影響下一個案例。執行後可依 JSON 索引對照 PNG。已知試衣間分頁列允許橫向滑動，外層對話框不得水平溢出。此檢查涵蓋各入口首屏，不代表所有劇情分支、已解鎖狀態或實機都已驗收。

```powershell
python -X utf8 quality/menu_matrix.py reports/acceptance/screens/matrix
```

本機回歸涵蓋 320 項 Node 測試與以下六個瀏覽器流程。選單防誤觸測試也由 `quality/system.py` 在 CI 自動執行。

```powershell
foreach ($part in 'menu-review','fitting','layout','audit-hud-contrast','scenes','old') {
    python -X utf8 quality/opening.py reports/acceptance/screens $part
    if ($LASTEXITCODE) { throw $part }
}
```

### 潮線來信功能驗收

| 範圍 | 驗收依據 | 本機結果 |
| --- | --- | --- |
| 漂流瓶 | 從手帳追蹤、拾取、印章答錯再試、讀信及重讀，檢查當天狀態 | 通過 |
| 共用介面 | 1100×690 與 390×844 檢視港區、主選單、手帳。確認燈塔標題、捷徑間距、手機關閉鍵與工具列 | Edge 模擬視窗通過 |
| 既有功能 | 每日目標、HUD 對比、版面、兩條祭典路線 | 通過 |
| 跨引擎 | 港口移動、導覽、拜訪與關閉 | Chromium、Firefox、WebKit 通過 |

重跑時先用 `node Tide/pack.cjs` 打包，再執行以下 PowerShell 指令。此次 Node 測試 320 項通過。

```powershell
node --test Tide/*.test.cjs
foreach ($part in 'drift-letter','daily-life','audit-hud-contrast','layout','village','sea') {
    python -X utf8 quality/opening.py reports/acceptance/ui94 $part
    if ($LASTEXITCODE) { throw $part }
}
python -X utf8 quality/harbor_engines.py reports/acceptance/ui94
```

發布前需確認 PR 工作流程成功。合併後核對 master、Pages 部署 SHA、version.json 與入口 HTML 的 SHA-256，並確認 v16 存檔可重載。
外部驗收仍待驗，包含實體手機、真人試玩、輔具與公開多人環境。未執行八小時耐久測試。

## 9.3 · 會呼吸的回聲港

### 功能與驗收

| 項目 | 通過條件 |
| --- | --- |
| P230 居民互動 | 每天的居民固定，靠近時可見招手。回應後當天無法再次領取小禮物。儲存失敗可重試且貝幣不變。 |
| P231 海灘尋寶 | 每天三個不同的漂流物出現在可達沙灘。拾物後重新載入，同日不得再領取。 |
| P232 每日小目標 | 每天正好有三項，成功操作才記錄進度。已領取的目標重新載入後不得再領，隔天重新計算。 |
| P233 居民偏好 | 送禮介面和關係紀錄共用既有偏好。送中最愛顯示專屬回應。同日第二次送禮停用。 |
| P234 暖色燈光 | 桌面與觸控模擬確認廣場路燈、窗戶染光與夜間地圖可讀性，維持原有像素畫。 |
| P235 環境動態 | 各季節套用對應環境，啟用降低動態後可辨識潮線和生物。 |
| P236 角色表情 | 對話和送禮後顯示像素表情，祝福或提示仍有文字可讀。 |
| P237 介面 | 窄版目標、送禮按鈕與文字不超出視窗，送禮按鈕至少高 44 像素。 |
| 存檔 | v15 可升級至 v16，首次成功儲存保留舊檔原文，拒絕損壞和未來版本紀錄。 |

### 重現與發布

1. 執行 `node --test Tide/*.test.cjs`，再用 `python -X utf8 quality/opening.py reports/acceptance/tide93 daily-life` 驗證港區操作，於 `reports/acceptance/tide93` 檢查窄版截圖。完整套件執行 `python -X utf8 quality/final_acceptance.py`。
2. 核對候選 PR 的 Echo Village CI 與 Echo Village Web。合併後核對 master 的回歸、Web 匯出和 [Pages 部署工作流程](https://github.com/Lily09-project/EchoVillage/actions/workflows/web.yml)。
3. 比對本機 master、GitHub master 和成功部署的提交，並比對正式站 `version.json` 的 Tide 入口、v16 格式及遊戲 HTML 的 SHA-256。以桌面與觸控模擬打開遊戲，檢查手帳、拜訪、存讀檔和舊 `/tide/` 入口轉址。

### 本機測試紀錄

在程式提交 `17c6d32` 驗證 318 項 Tide 測試、33 個開場與港區流程及 137 項 Godot 測試。32 道系統關卡中，31 道在整輪執行通過。Windows 封裝關卡首次未指定視窗執行檔，補上 `GODOT_RUNTIME` 後以同一提交在隔離副本完成封裝並通過啟動測試。隔離多人服務 P95 為 8.33 ms，共 100 房與 3,600 次操作。三輪各 10,000 次存讀檔與 20 次重載、三輪航行量測及 10 次釣魚都通過。存讀檔 P95 的三輪中位數為 1.90 ms。 PR 的首輪礦坑測試在平行瀏覽器啟動時載入逾時。後續獨立執行該測試，保留原有逾時限制與 200 層驗收。

### 外部驗收

- [ ] 待驗 · Android 與 iPhone 實機操作及輔具。
- [ ] 待驗 · 公開多人主機、跨主機負載及異地復原。
- [ ] 待驗 · 真人試玩及外部審查。

## 9.2 · 回聲港日常

本輪以 [PR #51](https://github.com/Lily09-project/EchoVillage/pull/51) 的最新提交為準。合併後核對 [正式站](https://lily09-project.github.io/EchoVillage/) 實際回傳的遊戲頁與本機單檔，發布結果以該次 [Pages 工作流程](https://github.com/Lily09-project/EchoVillage/actions/workflows/web.yml) 和部署紀錄為準。

### 版本與回歸

- [x] 確認早報短聞、居民來訪與跨日記事，重新載入後核對來訪紀錄。
- [x] 從庭門進入別院漫步、查看家具，在旅人名片選取表情，從港區地圖搜尋店舖與查看材料進度。
- [x] 自訂收納來源，重載後核對目的箱。檢查非法分類、重設、勝負、平局、禁止重複落子及窄版棋盤。
- [x] v14 升級至 v15 時保留原文，拒絕未來版本與損壞紀錄。
- [x] 核對離線單檔重建、版本清單、規則覆蓋、隔離復原及 100 房 3,600 次操作。延遲門檻為 P95 < 250 ms、P99 < 500 ms。

[網頁版測試](https://github.com/Lily09-project/EchoVillage/actions/runs/52541659752) 與 [完整 CI](https://github.com/Lily09-project/EchoVillage/actions/runs/52541659602) 對應程式提交 0a5646c。正式發布需再次核對含文件的最新提交。

### 發布流程

1. 從乾淨工作副本執行 `python -X utf8 quality/final_acceptance.py`，檢查 `reports/acceptance/final-*/result.json` 的提交、完整測試結果與工作目錄狀態。新增流程可用 `python -X utf8 quality/opening.py reports/acceptance/tide92 harbor-life` 重現。
2. 核對 PR 最新提交的 Echo Village CI 與 Echo Village Web。兩者通過後合併，核對 master 的檔案樹與測試內容。
3. 確認 master 的 Web 匯出、發布回歸及 Deploy to GitHub Pages 成功。比對本機 master、origin/master、GitHub master 與 Pages 部署的提交編號，再核對本機遊戲檔、version.json 及正式站 HTML 的 SHA-256。
4. 用獨立瀏覽器在 1280 × 720 與 390 × 844 觸控模擬下檢查進入港區、存讀檔、地圖、桌遊及舊入口轉址。核對 version.json 的 Tide 入口與 v15 格式。

### 外部驗收

- [ ] 待驗 · Android 與 iPhone 實機操作及輔具。
- [ ] 待驗 · 公開多人主機、跨主機負載與異地復原。
- [ ] 待驗 · 真人試玩及外部審查。

## 歷史紀錄 · Echo Village v1.4.0 Release Checklist

這份 checklist 用於可重現的版本交付。v1.4.0 的驗收已完成；下方保留勾選結果作為 release evidence。GitHub Release 與 deployment 不包含在本機驗收範圍內。

## Source readiness

- [x] `project.godot`、README、CHANGELOG、`RELEASE_README.txt` 版本一致為 `1.4.0`。
- [x] 新資料、scene、script、UID、測試與文件都已納入 v1.4.0 Git commit。
- [x] 沒有 `.env`、真實存檔、`.godot`、release 或 engine binary。
- [x] `git diff --check` 通過。

## Quality gate

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools\validate_project.ps1
.\run_echo_village.bat --test
powershell -NoProfile -ExecutionPolicy Bypass -File quality\run_acceptance.ps1 release
powershell -NoProfile -ExecutionPolicy Bypass -File quality\run_acceptance.ps1 nightly
```

驗收門檻：99 tests、0 failures、security audit 0 findings、無 `SCRIPT ERROR`；release profile 5/5 gates 通過，nightly 的 90 日 soak 全部門檻通過。

## User-facing QA

```bat
set ECHO_VILLAGE_VISUAL_QA=1
tools\godot\Godot_v4.5.2-stable_win64.exe --path .
```

檢查主選單、首次導覽、探索、交易、村落手札、故事線、關係歷程、NPC 決策說明、任務、危險事件與設定；15 張圖片必須為 1280×720，且沒有重疊、截斷或低對比文字。

## Portable QA

```bat
build_release.bat
```

確認 `release/EchoVillage/` 內有 `EchoVillage.exe`、`EchoVillage.pck`、`README.txt` 與 `THIRD_PARTY_NOTICES.txt`，再執行 packaged smoke test。不要把 `release/` 加入 Git。

## Reviewer handoff

審查者應先看：

1. `README.md`：產品定位、操作、截圖與可重現命令。
2. `docs/architecture.md`：NPC、故事線、存檔與服務邊界。
3. `docs/story_system.md`：Living Stories 資料契約與後果模型。
4. `tests/simulation_test_report.json`：最新測試證據。
5. `CONTRIBUTING.md`／`SECURITY.md`：後續維護與漏洞回報流程。
