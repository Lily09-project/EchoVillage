# Echo Village 發布檢查表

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
