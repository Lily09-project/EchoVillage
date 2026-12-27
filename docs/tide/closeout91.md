# 回聲村 9.1 收尾驗收清冊

以 PR #40 的 9.0 和本機港區候選版為基準，保留現有的像素遊戲、經典 Godot、離線單檔與 v14 存檔。

## 實作與驗收範圍

- S01–S120 是收尾核對項。表中列的是驗證方法。測試執行結果須以同一候選版的報告和發布提交核對。
- P90–P229 共 140 筆，保留 [改動前盤點](audit9.md) 裡每筆規格、實作線索和原始缺口。地圖新功能、全新劇情、跨區改造和其他尚未落地的擴充留在舊企劃。已可玩的流程按本表驗收。
- P93–P95、P98、P99、P210、P215、P216 的更新由港區畫面、區塊預載與畫質測試核對。P215 的實作為瀏覽器閒置回呼。P217、P223、P226 增驗「有效備份可讀，但損壞檔的另存配額已滿」。P228、P229 由本次 PR 與 Pages 記錄判定。
- 手機及平板使用模擬視窗。手把如無實體設備，依既有按鍵流程與程式核對。八小時耐久、公開多人主機、跨主機負載及真人試玩維持原定排除。
- 各地圖、劇情與資料系統採現有測試的狀態和分支斷言。全面人工走遍每個配方、角色、物件和故事組合屬未覆蓋範圍。沒有重現缺陷的模組不作無關重寫。

## 重現命令

```powershell
node Tide/pack.cjs
py -3.12 -X utf8 quality/system.py
py -3.12 -X utf8 quality/closeout.py reports/acceptance/tide91-stability
py -3.12 -X utf8 quality/voyage_profile.py reports/acceptance/tide91-profile
```

系統報告包含本機快照、規則、Godot、瀏覽器、打包、負載與復原結果。萬次循環用真實遊戲寫入和解碼，每 500 次重載一次，核對錢包和修訂號。介面延遲以港區地圖開啟為代表。發布後需核對正式 HTML 的 SHA-256、版本清單、遠端與本機提交。

| 編號 | 驗收項目 | 證據或方法 |
| --- | --- | --- |
| S01 | 核對原始 140 筆編號 | audit9 |
| S02 | 列出實際遊戲入口 | tide9 |
| S03 | 測試現有選單與按鈕 | opening days |
| S04 | 對照說明與實際結果 | acceptance9 |
| S05 | 確認既有流程可進可退 | opening shores |
| S06 | 盤點重複入口 | opening days |
| S07 | 確認原有內容可取得 | mine-run frontier |
| S08 | 驗證支援的歷史存檔 | transfer profile |
| S09 | 保留舊企劃與延後項目 | audit9 |
| S10 | 建立本表 | 本表 |
| S11 | 檢查角色建物比例 | visual |
| S12 | 檢查地形交界 | harbor-atlas |
| S13 | 檢查遮擋與碰撞 | harbor.test |
| S14 | 檢查時段與投影 | opening light |
| S15 | 驗證草木動畫 | opening light |
| S16 | 驗證波浪反射 | breeze.test |
| S17 | 檢查四季天氣 | opening light、year |
| S18 | 檢查朝向動作 | opening motion |
| S19 | 驗證省電減少動態 | breeze.test、profile |
| S20 | 保留畫面基準 | visual、opening |
| S21 | 檢查 HUD | layout |
| S22 | 核對按鈕與字型 | layout |
| S23 | 檢查文字溢出 | layout |
| S24 | 檢查視窗重疊 | layout |
| S25 | 驗證關閉或返回 | opening、harbor-engines |
| S26 | 驗證自訂按鍵 | controls.test |
| S27 | 驗證直向手機模擬 | layout |
| S28 | 驗證橫向平板模擬 | layout |
| S29 | 檢查鍵盤焦點 | harbor-engines、opening |
| S30 | 檢查操作結果訊息 | reserve、journey |
| S31 | 核對換裝 | fitting |
| S32 | 驗證移動及騎乘 | opening、life |
| S33 | 核對碰撞與可達路徑 | harbor.test |
| S34 | 測試居民尋路 | harbor.test、town |
| S35 | 核對既有作息 | townsfolk.test |
| S36 | 驗證送禮好感 | town、townsfolk.test |
| S37 | 確認居民記憶 | annals.test |
| S38 | 驗證家人與繼承 | hearth.test、kin.test |
| S39 | 檢查節慶結束狀態 | play、fair.test |
| S40 | 跨日季年回歸 | decade、chronicle.test |
| S41 | 核對收成 | year |
| S42 | 核對灌溉與蟲害 | fields.test、orchard.test |
| S43 | 核對動物照料繁殖 | homestead.test |
| S44 | 測試助手 | enterprise.test |
| S45 | 核對料理扣料 | galley.test |
| S46 | 測試家具放置回收 | year、sanctuary.test |
| S47 | 驗證樓梯出口 | estate.test |
| S48 | 檢查藍圖復原 | journey、estate.test |
| S49 | 檢查水族與館藏 | sanctuary.test、reef.test |
| S50 | 驗證物品數量 | reserve、gallery.test |
| S51 | 核對背包上限 | reserve |
| S52 | 檢查堆疊拆分 | reserve.test |
| S53 | 檢查收納轉移 | reserve |
| S54 | 檢查買賣扣款 | frontier、counter.test |
| S55 | 驗證價格規則 | enterprise.test、townsfolk.test |
| S56 | 檢查店鋪結算 | enterprise.test、tide9 |
| S57 | 驗證排班薪資 | enterprise.test、calling.test |
| S58 | 驗證運輸交付 | enterprise.test |
| S59 | 檢查合約收支 | enterprise.test |
| S60 | 防止重複結算 | reserve、enterprise.test |
| S61 | 確認既有島嶼可達 | shores、odyssey |
| S62 | 驗證返航船位 | frontier、expedition.test |
| S63 | 核對船隻及船員效果 | seafaring.test |
| S64 | 驗證失氧回復 | expedition.test、reef.test |
| S65 | 驗證礦坑洞穴 | mine-run |
| S66 | 測試挑戰失敗重試 | expedition.test |
| S67 | 驗證和平通關 | expedition.test |
| S68 | 驗證寶箱遺物 | mine-run、expedition.test |
| S69 | 核對主線與支線 | opening、saga.test、story.test |
| S70 | 核對結局後繼續 | play |
| S71 | 核對 v14 | closeout、transfer |
| S72 | 驗證舊檔遷移 | profile、transfer |
| S73 | 驗證存檔槽 | transfer |
| S74 | 驗證匯入匯出 | transfer |
| S75 | 核對備份復原 | recovery、closeout |
| S76 | 模擬異常中斷 | recovery |
| S77 | 模擬配額用盡 | reserve、closeout |
| S78 | 模擬毀損 | closeout |
| S79 | 測試多分頁衝突 | transfer |
| S80 | 核對載入後的進度 | decade、profile |
| S81 | 量測畫面載入 | web、opening |
| S82 | 驗證區塊快取 | harbor.test |
| S83 | 測試地圖預載 | harbor.test |
| S84 | 核對重繪工作 | breeze.test、opening light |
| S85 | 量測尋路 | browser |
| S86 | 觀察記憶體 | browser、soak |
| S87 | 核對計時器及事件清理 | opening 100 次切換 |
| S88 | 量測寫入延遲 | closeout |
| S89 | 驗證畫質與省電 | profile、breeze.test |
| S90 | 比較相同條件量測 | profile、browser |
| S91 | 盤點死碼 | 分支差異審閱 |
| S92 | 盤點重複邏輯 | 分支差異審閱 |
| S93 | 核對命名 | 分支差異審閱 |
| S94 | 核對載入順序 | editor-load.test |
| S95 | 驗證失敗路徑 | recovery、closeout |
| S96 | 核對除錯輸出 | 分支差異審閱 |
| S97 | 驗證鎖定依賴 | PR |
| S98 | 核對測試副本 | snapshot |
| S99 | 重建離線 HTML | bundle |
| S100 | 檢查工作流程 | PR、pages-contract |
| S101 | 單元測試 | rules、expansion、godot |
| S102 | 跨模組整合 | journey、rooms |
| S103 | 新玩家 E2E | opening、play |
| S104 | 舊玩家遷移 | profile、transfer |
| S105 | 輸入與資料驗證 | audit、integrity.test |
| S106 | 效能與負載 | expansion、profile、closeout |
| S107 | 中斷與還原 | recovery、closeout |
| S108 | 多引擎與多尺寸 | visual、layout、harbor-engines |
| S109 | 完整回歸 | system.py |
| S110 | 繁中報告 | 驗證報告 |
| S111 | 更新 README | README.md |
| S112 | 更新玩法說明 | acceptance9.md |
| S113 | 更新 CHANGELOG | CHANGELOG.md |
| S114 | 保留並複核 140 項盤點 | audit9.md |
| S115 | 記錄證據及限制 | 本表、驗證報告 |
| S116 | 重建離線頁 | bundle |
| S117 | 提交並建立 PR | 待發布 |
| S118 | 必要 CI 通過並合併 | 待發布 |
| S119 | 部署並試開正式頁 | 待發布 |
| S120 | 同步並核對版本 | 待發布 |
