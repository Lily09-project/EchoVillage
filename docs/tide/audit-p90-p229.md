# P90–P229 逐項驗收





## 第七輪補驗

複核目前 39 項部分驗證。清冊維持 **101 項通過、39 項部分驗證**。各項原規格的缺口列在對應資料列，例如缺操作入口、缺歷史紀錄欄位或缺實體裝置。兩年回顧、庭院樓梯、報價封頂及閒置預載補到新的實測證據。

商會補驗重現累計收入達上限時，自動販售收不到款卻先扣 5 貝幣薪資。修正先檢查收入是否可入帳，再扣薪資。驗收核對滿額時帳款、材料及交易日誌，以及釋出額度後正常成交。另核對最近 28 筆日誌與全期帳務金額。

```powershell
node --test Tide/audit39.test.cjs
'audit-idle-prefetch', 'audit-annual-reel', 'audit-yard-stairs' | ForEach-Object {
    py -3.12 -X utf8 quality/opening.py reports/acceptance/audit39 $_
}
```

案例已併入一鍵回歸。小地圖改以實際繪製呼叫確認路線提示，避開半像素抗鋸齒造成的顏色差異。跨解析度觸控測試將操作上限設為 15 秒，並等其他瀏覽器案例結束後才啟動，仍要求 15 種尺寸完成原本的畫面與操作檢查。開場故事依序執行，與移動中的居民互動時只點按指定目標。其餘開場案例最多同時執行兩個瀏覽器。

序章回歸重現再次拋竿時，游標仍顯示上次收竿的位置，實際判定卻已歸零。修正畫面與狀態同步重設。回歸確認在綠色區收竿會增加銀魚，並在畫面更新前驗證再次拋竿的位置。

## 第六輪補驗

複核前輪的 40 項。清冊共 **101 項通過、39 項部分驗證**。P213 的全年居民排程與遠近更新升為通過。

P108 重現高對比任務徽章在停留或聚焦時與背景同色，實測停留對比 1:1。修正後以兩種視窗寬度核對日期卡與任務文字。新補驗也涵蓋地圖插旗與住址重載、任務進度與小地圖路線、六種產業政策順序，以及三種燈塔結局在港區的畫面差異。

其餘限制逐項保留在清冊。缺遊戲入口的項目包含自訂收納規則、逐店時段、獨立表情、跨島騎乘、多跳傳聞與獨立桌遊。需要額外對照的範圍包含全素材色盤、跨島地形交界、全地圖物件裁切、實體輔具與各介面延遲。

```powershell
node --test Tide/audit40.test.cjs
'audit-hud-contrast', 'audit-beacon-endings', 'audit-map-navigation' | ForEach-Object {
    py -3.12 -X utf8 quality/opening.py reports/acceptance/audit40 $_
}
```

案例已接入一鍵回歸，對比與結局截圖隨瀏覽器日誌保存。

## 第五輪補驗

複核前輪的 42 項部分驗證。清冊共 **100 項通過、40 項部分驗證**。P92 與 P218 升為通過。其餘欄位列明已驗範圍與還缺的畫面、資料或條件。

P108 原本在高對比模式將日期卡的文字和停留、聚焦底色都畫成黃色，實測對比為 1:1。已修正日期與餘額在這兩種狀態繼承按鈕前景。瀏覽器測試檢查 4.5:1 門檻，並保留焦點畫面。另補驗珊瑚灣潮水、離線版本保護、四類收納、居民需要、訓練等級及船員加成。

```powershell
node --test Tide/audit42.test.cjs
'audit-hud-contrast', 'audit-coral-tide', 'audit-version-update', 'audit-reserve-bins' | ForEach-Object {
    py -3.12 -X utf8 quality/opening.py reports/acceptance/audit42 $_
}
```

回歸一併保存各流程的日誌與重現截圖。

## 第四輪補驗

複核前輪剩下的 46 項。清冊共 **98 項通過、42 項部分驗證**。本輪升為通過的是 P93、P99、P129、P174。其餘條目保留缺口及對應證據。

港區補驗涵蓋樹冠、草花、飄葉、泡沫、倒影、魚群及沙洲。家庭聚會逐一驗證七種成員組合。貨運驗證改道及滿額後重新入帳，另核對小馬、遠洋海圖與圖鑑及居民記憶的重載。

```powershell
node --test Tide/audit46.test.cjs Tide/expedition.test.cjs
'audit-harbor-edges', 'audit-household', 'audit-expedition-log', 'audit-pony-coats' | ForEach-Object {
    py -3.12 -X utf8 quality/opening.py reports/acceptance/audit46 $_
}
```

案例均已接入一鍵回歸。瀏覽器日誌與截圖儲存在對應驗收批次。

## 第三輪補驗

複核前輪的 52 項部分驗證。清冊共 **94 項通過、46 項部分驗證**，共 140 項。本輪升為通過的項目為 P140、P143、P161、P162、P173、P189。

P200 以真實瀏覽器存檔對照同日早報、隔天港口天氣，以及處理與略過同一事件的分支。原規格的隨機新聞仍缺實作。P189 驗證時重現展品遮住星章，修正博物館的星章繪製層後，重跑佔用展位與每個獎勵門檻。P129 與 P168 補測現有操作，原規格尚缺的情境見各列。其餘項目保留既有證據與各自的限制。

可從專案根目錄重跑本輪案例，瀏覽器使用隔離的本機存檔。

```powershell
node --test Tide/audit52.test.cjs
'audit-bulletin', 'audit-guest', 'audit-museum', 'audit-lamp' | ForEach-Object {
    py -3.12 -X utf8 quality/opening.py reports/acceptance/audit52 $_
}
```

案例已接入下方的一鍵回歸。系統報告保留各段日誌，以及 P200 隔日早報、P189 館藏星章和 P173 礦燈畫面的截圖。

首次主分支發布回歸在序章收竿與十年輪替備份檢查出錯。收竿測試在判定浮標入區的同一影格點擊，仍要求確實增加魚獲。輪替備份改為每天存入後即檢查對應槽，再於每季重載核對整組七槽及上一代備份，缺失或無效的資料仍判為失敗。另修正 Windows 隔離負載測試偶爾分配到 HTTP 用戶端禁用的連接埠，測試服務共用動態高位連接埠與有限次綁定重試。

## 第二輪補驗

複核前輪的 65 項。整份清冊合計 **88 項通過、52 項部分驗證**。
部分驗證列出可確認的既有行為，以及缺少入口、測試情境、對照資料或裝置的原規格子條件。
P181 實際驗證庭院跟隨及撫摸動畫。P200 驗證完整遊戲年的早報、預報及事件解析。新聞仍依遊戲日和事件狀態決定。

Node 補驗隨既有擴充測試執行。可從專案根目錄單獨重現。

```powershell
node --test Tide/audit65.test.cjs
py -3.12 -X utf8 quality/opening.py reports/acceptance/audit65 audit-followup
```


驗收遊戲版本為 `b7a297a8b096d6adb1535ae28097a0a19f445141`。完整回歸通過 32 項，擴充測試 279 項、Godot 測試 137 項。
另跑工具列拖曳、新手引導、商會交易與工坊補驗。

第一輪結果為 75 項通過、63 項部分驗證及 2 項證據不足。

可重現的既有功能依下表斷言及操作判定。部分驗證的缺口在各項內記錄。手機為瀏覽器模擬，效能及復原測試使用隔離資料。驗收範圍以現有功能為限，原需求與歷史缺口保留於 [原始清冊](audit9.md)。

## 重現

```powershell
py -3.12 -X utf8 quality/final_acceptance.py
```

執行後查看 `reports/acceptance` 本次批次。模組連結指向具名測試。瀏覽器證據使用系統報告中的同名日誌。

可從專案根目錄單獨重跑本次補驗。瀏覽器使用獨立 Edge 工作階段。

```powershell
$out = "reports/acceptance/p90-audit"
New-Item -ItemType Directory -Force -Path $out
node quality/p90_audit/economy.cjs . "$out/economy.json"
node quality/p90_audit/home.cjs . "$out/home.json"
py -3.12 -X utf8 quality/p90_audit/browser.py "Tide/回聲村_潮燈祭.html" "$out/browser.json"
py -3.12 -X utf8 quality/p90_audit/workshop.py "Tide/回聲村_潮燈祭.html" "$out/workshop.json"
```

| 編號 | 原規格 | 本輪判定 | 驗證結果與缺口 | 證據 |
| --- | --- | --- | --- | --- |
| P90 | 像素美術統一（統一人物、建築、物品、地形比例與色盤） | 部分 | 人物建築共用像素畫布，港區抽驗有證據。全素材的比例與色盤缺通用驗收基準。 | `opening-light.log` |
| P91 | 地形重製（草地、泥土、石板、沙灘自然銜接） | 部分 | 港區河岸、橋梁、沙洲與耕地已有圖像和碰撞樣本。多島草地、泥地、石板與沙灘的交界缺逐景參照。 | `opening-light.log`、[harbor:22](../../Tide/harbor.test.cjs#L22) |
| P92 | 動態海洋（波浪、泡沫、水面反光、潮汐） | 通過 | 港區泡沫、倒影和第 6 天沙洲已有回歸。本輪補驗珊瑚灣 9.5 秒漲潮、16 秒退潮的時點，走上濕沙後實際被送回岸邊，退潮再通行。乾地及深水通行結果符合各自規則。 | [潮汐邊界](../../Tide/audit42.test.cjs)、`opening-audit-coral-tide.log`、`opening-audit-harbor-edges.log` |
| P93 | 植物動畫（樹葉搖動、花草擺動、落葉） | 通過 | 瀏覽器觀察樹冠姿態、草花與飄葉逐幀變化，減少動態設定可固定樹冠姿態。 | `opening-audit-harbor-edges.log`、[動態規則](../../Tide/breeze.test.cjs) |
| P94 | 動態光影（房屋陰影、樹影、夕陽與路燈） | 通過 | 低角度陽光改變投影方向，夜間取消日影，開場畫格核對暮色與燈光。 | [breeze:42](../../Tide/breeze.test.cjs#L42)、`opening-light.log` |
| P95 | 天氣特效（雨、雪、霧、雷雨、彩虹） | 通過 | 雨雪霧、雷雨與彩虹的場景及減少動態分支有斷言。 | [breeze:9](../../Tide/breeze.test.cjs#L9)、[breeze:17](../../Tide/breeze.test.cjs#L17)、[breeze:59](../../Tide/breeze.test.cjs#L59)、`opening-light.log` |
| P96 | 四季場景（春櫻、夏綠、秋楓、冬雪） | 通過 | 春夏秋冬交界存檔重載，保留四季畫面。 | `year.log` |
| P97 | 角色動畫（八方向移動、奔跑、坐下、工作） | 通過 | 同一片合法地面實測八種按鍵方向，逐軸核對位移。奔跑、坐下、工作姿勢沿用既有斷言。 | [瀏覽器補驗](../../quality/opening.py)・`opening-audit-followup.log`；原證據 `opening-motion.log`、[motion:6](../../Tide/motion.test.cjs#L6) |
| P98 | 建築細節（煙囪、窗燈、招牌、開關門動畫） | 通過 | 屋門及煙囪分開隨接近、風向變化，場景有窗燈及招牌。 | [breeze:48](../../Tide/breeze.test.cjs#L48)、`opening-light.log` |
| P99 | 環境生態（蝴蝶、螢火蟲、海鷗、松鼠、魚群） | 通過 | 蝴蝶、螢火蟲、海鷗與松鼠已有棲地及時節回歸。南岸瀏覽器確認三尾一組的近海魚群逐幀移動，切省電後停止繪製。 | `opening-audit-harbor-edges.log`、[棲地測試](../../Tide/audit65.test.cjs) |
| P100 | 主畫面 HUD 重製（精簡資訊、透明背景、情境式顯示） | 通過 | 主畫面 HUD、按鈕及情境提示在 18 種尺寸與不同字級、左右手配置有界線和重疊斷言。 | `opening-layout.log` |
| P101 | 快捷工具列（10 格工具、數字鍵、拖曳切換） | 通過 | 十格工具可拖曳，重開保留排序，數字鍵 5 仍開啟對應背包。 | [補驗 工具列與新手引導](../../quality/p90_audit/browser.py) |
| P102 | 背包重製（圖示化、分類、排序、搜尋、收藏） | 通過 | 背包來源、排序、分類、搜尋、最愛及交易界線。 | [satchel:10](../../Tide/satchel.test.cjs#L10)、[satchel:26](../../Tide/satchel.test.cjs#L26)、`opening-scenes.log` |
| P103 | 收納箱進階（多個箱子、命名、分類、自動整理） | 部分 | 四類來源一鍵歸箱，最愛留在背包。實測跨箱分類、改名、重載取回及取空回預設分類。缺自訂自動歸箱策略。 | `opening-audit-reserve-bins.log`、[收納策略](../../Tide/reserve.test.cjs)、`reserve.log` |
| P104 | 世界地圖（縮放、標記、店鋪時間、居民位置） | 部分 | 用港區地圖拒絕水面插旗，陸地的旗標經四倍縮放仍能觸發導航，抵達位置在重載後保留。另驗居民篩選無搜尋結果，地圖仍缺逐店營業時段。 | `opening-audit-map-navigation.log`、`opening-tide9.log` |
| P105 | 任務追蹤（小地圖導航、材料需求、進度提示） | 部分 | 從任務按鈕開啟小地圖導航線，走到田地並播種，追蹤文字切換到釣魚且重載後保留。材料欄位仍只在任務面板。 | `opening-audit-map-navigation.log`、`opening-village.log` |
| P106 | 互動提示（靠近物件才顯示操作資訊） | 通過 | 引導移動到鄰近位置才出現可用互動，跨引擎驗證靠近驛站與 NPC。 | `harbor-engines.log`、`opening-village.log` |
| P107 | 手機介面（虛擬搖桿、快捷操作、單手模式） | 通過 | 三引擎手機模擬搖桿與觸控，另測左右手及快捷工具。 | `harbor-engines.log`、`opening-layout.log` |
| P108 | 無障礙（字體大小、對比、色彩提示、按鍵設定） | 部分 | 本輪修正高對比任務徽章在滑鼠停留和鍵盤焦點時黃色文字與背景同色。桌面及 390 像素寬窄版的日期、餘額、任務徽章及說明在普通、停留和鍵盤焦點狀態均達 4.5:1。輔具實機與全畫面非顏色辨識待驗。 | [樣式修正](../../Tide/index.html)、`opening-audit-hud-contrast.log`、`opening-layout.log` |
| P109 | 新手體驗（分段教學、首次操作提示、自由跳過） | 通過 | 首日引導依玩家操作推進，可略過、重開仍略過，設定可重播。 | [補驗 工具列與新手引導](../../quality/p90_audit/browser.py) |
| P110 | 角色建立與外觀編輯器 | 部分 | 試衣、外觀編輯與重載均有證據；初次開啟遊戲直接進港區，缺建立角色頁面。 | `opening-fitting.log` |
| P111 | 40 種髮型與自由髮色 | 通過 | 40 髮型、自訂 RGB、舊穿搭碼及重新載入。 | [wardrobe:25](../../Tide/wardrobe.test.cjs#L25)、`opening-fitting.log` |
| P112 | 150 件服裝與配件 | 通過 | 150 件排除空款並核對可編碼的選擇，另拒絕超出範圍。 | [wardrobe:4](../../Tide/wardrobe.test.cjs#L4)、[wardrobe:72](../../Tide/wardrobe.test.cjs#L72) |
| P113 | 服裝套裝與穿搭收藏 | 通過 | 套裝可穿、儲存及移除，保存不會覆蓋原造型。 | [wardrobe:61](../../Tide/wardrobe.test.cjs#L61) |
| P114 | 表情、揮手、跳舞、坐下 | 部分 | 揮手、坐下、跳舞、拍照姿態及歡呼表情隨動作有既有案例。缺可脫離動作獨立選擇表情的介面。 | `opening-motion.log`、[motion:6](../../Tide/motion.test.cjs#L6) |
| P115 | 走路、奔跑、腳踏車 | 通過 | 港區步行與跑步、騎乘和停放腳踏車可操作。 | `opening-scenes.log`、`opening-motion.log`、`opening-tide9.log` |
| P116 | 騎馬與坐騎外觀 | 部分 | 四款馬廄外觀、收費、重載與上下馬已實測。外島沒有延續港區騎乘的入口。 | `opening-audit-pony-coats.log`、`shores-e.log` |
| P117 | 工具操作動畫 | 通過 | 逐個工作姿勢有繪製資料，動作在正確時點命中，粒子有上限。 | [motion:6](../../Tide/motion.test.cjs#L6)、[motion:15](../../Tide/motion.test.cjs#L15) |
| P118 | 自拍與拍照模式 | 通過 | 拍照時可切換姿勢，瀏覽器實測下載。 | `opening-motion.log` |
| P119 | 稱號、個人名片、角色履歷 | 部分 | 稱號資格、名片下載與現年報有回歸。紀念館的兩年回顧另已實測，可逐年查看統計和代表性事件。缺串接個人歷年明細的履歷。 | [稱號規則](../../Tide/album.test.cjs)、`opening-motion.log`、`opening-audit-annual-reel.log` |
| P120 | 室內外連續移動 | 部分 | 實測由庭院步行穿過門墊、上下樓再回庭院。樓梯外要求換樓時會拒絕，擴建與扣款重載後一致。港區進自由布置庭院仍經選單，缺同畫面連續通行。 | `opening-audit-yard-stairs.log`、[地板通行規則](../../Tide/sanctuary.test.cjs) |
| P121 | 自由家具擺放與旋轉 | 通過 | 放置、移動及撤銷家具，堵門和無所有權拒絕。 | [estate:18](../../Tide/estate.test.cjs#L18)、[estate:53](../../Tide/estate.test.cjs#L53) |
| P122 | 房屋擴建與樓層 | 通過 | 三層樓各有可達樓梯及獨立存檔。 | [estate:3](../../Tide/estate.test.cjs#L3) |
| P123 | 牆紙、地板、屋頂、外牆 | 通過 | 逐一操作牆紙、地板、屋頂、外牆，驗證變更互不干涉且重新載入後保留。 | [補驗 工坊與裝潢](../../quality/p90_audit/workshop.py) |
| P124 | 300 件家具收藏 | 通過 | 300 件家具能擁有、放置、收回且不產生複製。 | [fields:65](../../Tide/fields.test.cjs#L65) |
| P125 | 庭院、圍牆、道路、池塘 | 通過 | 分別放置圍欄、石板路、池塘和隔牆。拒絕堵門及室內池塘，核對道路可走和擺設重載。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [sanctuary:6](../../Tide/sanctuary.test.cjs#L6)、[estate:42](../../Tide/estate.test.cjs#L42) |
| P126 | 功能型家具與工作台 | 通過 | 木工台實際製作、扣款並回到放置畫面，重載後保留已製作款式。 | [補驗 工坊與裝潢](../../quality/p90_audit/workshop.py) |
| P127 | 家具製作、染色、改造 | 通過 | 驗證家具製作、染色、改造及拒絕替換成未擁有的款式。狀態可序列化。 | [補驗 家園、農務與寵物](../../quality/p90_audit/home.cjs) |
| P128 | 房屋設計藍圖與復原 | 通過 | 藍圖保留擁有權與歷史，堵門或寫入失敗時復原。 | [estate:53](../../Tide/estate.test.cjs#L53)、[estate:80](../../Tide/estate.test.cjs#L80) |
| P129 | 居民拜訪及家庭聚會 | 通過 | 庭院可邀請首末兩位居民、重載及送客。用聚會按鈕逐一核對伴侶、孩子、前任家主的七種非空組合，驗畫布人物、同日拒重、重載及次日可再辦。 | `opening-audit-guest.log`、`opening-audit-household.log` |
| P130 | 100 位居民個人作息 | 通過 | 100 位居民有不重疊的可達站位，分時段、雨天與就寢作息有案例。 | [townsfolk:87](../../Tide/townsfolk.test.cjs#L87)、[townsfolk:96](../../Tide/townsfolk.test.cjs#L96)、[harbor:32](../../Tide/harbor.test.cjs#L32) |
| P131 | 個性、興趣、喜好與厭惡 | 通過 | 100 位居民各驗 28 日，確認個性、興趣、喜歡與厭惡欄位可用且偏好有別。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [townsfolk:39](../../Tide/townsfolk.test.cjs#L39)、`opening-town.log` |
| P132 | 居民需求與情緒 | 部分 | 既有 100 位居民各 28 日回歸。本輪核對飢餓居民疲倦、幫忙後安心並增加好感、同日重載保留、次日重新計算需求。缺獨立的跨日情緒歷史。 | [居民需求補驗](../../Tide/audit42.test.cjs)、[逐人回歸](../../Tide/audit65.test.cjs) |
| P133 | 個人長期記憶 | 部分 | 100 位居民能在第 112 日重載回想首遇及最近禮物，另外保存委託計數。缺通用事件的長期個人記事。 | [本輪規則補驗](../../Tide/audit46.test.cjs)、[回想欄位](../../Tide/townsfolk.js) |
| P134 | 居民之間的友情與衝突 | 通過 | 好感每日一次、關係分歧和調解。 | [townsfolk:62](../../Tide/townsfolk.test.cjs#L62)、[townsfolk:67](../../Tide/townsfolk.test.cjs#L67) |
| P135 | 傳聞與消息傳播 | 部分 | 100 位居民均有口信傳一跳、讀後消失及到期測試。後續鄰里無轉述紀錄，多跳沒有操作入口。 | [本輪規則補驗](../../Tide/audit46.test.cjs)、[口信規則](../../Tide/townsfolk.js) |
| P136 | 主動拜訪及邀約 | 部分 | 100 位居民輪替接待及玩家手動邀請已驗。居民自主上門與邀約缺席事件仍缺入口。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [chronicle:20](../../Tide/chronicle.test.cjs#L20) |
| P137 | 居民工作、休假與消費 | 部分 | 100 位居民各 28 日輪值、休假與預算已驗。日結按居民及日期扣款，缺能對應具名店面的逐筆購買資料。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [townsfolk:96](../../Tide/townsfolk.test.cjs#L96)、[enterprise:8](../../Tide/enterprise.test.cjs#L8) |
| P138 | 搬家、新住戶與家庭變化 | 部分 | 搬遷、新住戶與玩家家庭的重載有既有回歸。缺一般居民自主成家的獨立情境。 | [annals:17](../../Tide/annals.test.cjs#L17)、[annals:28](../../Tide/annals.test.cjs#L28) |
| P139 | 居民人生故事及年度回顧 | 部分 | 紀念館可切兩個已保存年度，實測每年四幕及四張不同畫布，核對春展演、夏赴約、秋競賽、冬人口。缺逐位居民一生的分支記錄。 | `opening-audit-annual-reel.log`、[居民故事](../../Tide/audit65.test.cjs) |
| P140 | 土壤肥力及作物品質 | 通過 | 24 種作物各驗 8 種成熟品質及加成組合、3 種土質，共 576 組。核對熟成前拒收、連作扣減、地力 69/70 門檻、肥力及品質上限。 | [本輪 Node 補驗](../../Tide/audit52.test.cjs)、[施肥邊界](../../quality/p90_audit/home.cjs) |
| P141 | 作物病蟲害與防治 | 通過 | 蟲害會讓作物停長。清除後恢復生長，二次清除遭拒。 | [補驗 家園、農務與寵物](../../quality/p90_audit/home.cjs) |
| P142 | 種子育種、稀有品種 | 通過 | 選育需要兩份作物且會提升種植品質。稀有粉種需要相鄰的紅白盛花，跨列相鄰遭拒。 | [enterprise:28](../../Tide/enterprise.test.cjs#L28)、[orchard:38](../../Tide/orchard.test.cjs#L38) |
| P143 | 溫室及全年種植 | 通過 | 24 種作物各跨四個季節交界，共 96 組。溫室逐日自動補水、防蟲、存檔往返後可於 7 日內採收；同期無手動澆水的露天組均不可採收。 | [本輪 Node 補驗](../../Tide/audit52.test.cjs)、[跨季抽驗](../../quality/p90_audit/home.cjs) |
| P144 | 自動灑水與灌溉 | 通過 | 水渠只在建成後灌溉，缺水天停止生長。 | [fields:10](../../Tide/fields.test.cjs#L10) |
| P145 | 畜牧繁殖與血統 | 部分 | 配種繁殖、遺傳毛色及個體品質有回歸，資料缺父母識別欄位，無法反查祖代。 | [homestead:48](../../Tide/homestead.test.cjs#L48)、[enterprise:28](../../Tide/enterprise.test.cjs#L28) |
| P146 | 雞舍、牛棚、蜂箱及魚塭 | 通過 | 蜂箱、魚塭、雞舍、牛棚各跑 20 日，核對生產週期、重複操作拒絕與序列化。 | [補驗 商會規則](../../quality/p90_audit/economy.cjs) |
| P147 | 農產品加工設備 | 通過 | 未成熟不得取出，成熟可領，等待時間影響價格。 | [homestead:42](../../Tide/homestead.test.cjs#L42) |
| P148 | 農場助手與工作安排 | 通過 | 助手會扣除使用的庫存，依土壤執行並防止產物複製。 | [enterprise:28](../../Tide/enterprise.test.cjs#L28) |
| P149 | 農場評級及年度競賽 | 部分 | 實測助手累計採收 9 畦不獲獎，10 畦在第 112 日入帳 80 貝幣一次。收成與獎項重載後一致。缺依整座農場當年績效計算的綜合評級。 | [農事門檻](../../Tide/audit39.test.cjs)、[秋收及年度競賽](../../Tide/chronicle.test.cjs) |
| P150 | 區域供需與動態物價 | 部分 | 既有門市交易會改變本店行情，其他店不受影響。本輪實測 16 次商船合約入帳，固定日期的報價加成在第 15 單封頂。缺跨區庫存移動後的計價資料鏈。 | [商船上限](../../Tide/audit39.test.cjs)、[門市報價](../../Tide/audit46.test.cjs) |
| P151 | 商品品質與品牌 | 通過 | 高品質原料扣除一件、提高品牌等級與報價。 | [補驗 商會規則](../../quality/p90_audit/economy.cjs) |
| P152 | 自由開設店鋪 | 通過 | 十種店鋪皆可開張、分別核對成本，拒絕重複開店和餘額不足。 | [補驗 商會規則](../../quality/p90_audit/economy.cjs) |
| P153 | 商品陳列與定價 | 通過 | 修改陳列數量與價格，拒絕超界，結算後核對收入與當日鎖價。 | [補驗 商會規則](../../quality/p90_audit/economy.cjs) |
| P154 | 顧客消費行為 | 部分 | 店鋪用估算客量決定成交，庫存及收入有回歸。結帳紀錄缺購買者識別，無逐人對帳。 | [enterprise:8](../../Tide/enterprise.test.cjs#L8) |
| P155 | 員工雇用與排班 | 通過 | 雇用、隔日排班、成交扣款並防重複。 | [enterprise:8](../../Tide/enterprise.test.cjs#L8) |
| P156 | 物流、倉庫與運輸 | 部分 | 改道、滿額保留貨物及十家商店延後結款已有回歸。到貨直接入帳，缺分類倉接收貨物的入口。 | [本輪貨運補驗](../../Tide/audit46.test.cjs)、[取消運送](../../Tide/audit65.test.cjs)、`reserve.log` |
| P157 | 商業合約與大型訂單 | 通過 | 大型訂單先保留貨品、交貨或取消退回且僅結算一次。 | [enterprise:50](../../Tide/enterprise.test.cjs#L50) |
| P158 | 財務報表與成本分析 | 部分 | 修正自動販售收入達上限時仍扣薪資。回歸涵蓋薪資、貨架及日誌維持，釋出額度後可成對入帳。共 33 筆交易驗證只保留後 28 筆且全期收支總額正確。仍缺分店成本與可選期間。 | [帳務與上限測試](../../Tide/audit39.test.cjs)、[商會入帳](../../Tide/enterprise.js) |
| P159 | 商會聲望及產業發展 | 部分 | 實際完成 16 筆商船合約，逐筆核對聲望、貨艙、結款重載及售價係數在 15 點封頂。聲望尚未對應產業解鎖或地表變化。 | [合約及聲望](../../Tide/audit39.test.cjs)、[議案](../../Tide/chronicle.test.cjs) |
| P160 | 自由駕船與海圖探索 | 部分 | 方向操舵、點海圖下錨和重載船位有證據。登岸點限六海區域，缺任意海岸停泊。 | `opening-audit-expedition-log.log`、[操舵規則](../../Tide/expedition.test.cjs) |
| P161 | 風向、洋流、浪高 | 通過 | 固定風向與洋流時，0、1、2 公尺浪高的向東淨位移分別為 6、5、4 格，側向洋流均推 1 格。另驗不同日風流、3 公尺、船體減浪及零輸入。 | [本輪 Node 補驗](../../Tide/audit52.test.cjs)、[航線測試](../../Tide/expedition.test.cjs) |
| P162 | 船體、引擎、船帆與船艙改造 | 通過 | 實際由船廠改造四級船體及遠洋整備三級引擎、船帆、船艙，核對花費、升級上限及重載。無改造、僅船體、僅遠洋整備及兩者合用，同一風況分別移動 6、7、11、12 格；升級後潛水氧氣 90。 | [本輪 Node 補驗](../../Tide/audit52.test.cjs)、[既有升級](../../Tide/audit65.test.cjs)、`frontier.log` |
| P163 | 船員技能及分工 | 部分 | 本輪核對招募重載、重複拒絕，以及四位船員的加速、減浪、逆風修正及救援獎勵。手動配置艙位和職責仍缺入口。 | [船員加成補驗](../../Tide/audit42.test.cjs)、[招募回歸](../../Tide/seafaring.test.cjs) |
| P164 | 海上隨機事件與救援 | 通過 | 掃描 112 天的求救與無事件日，合法救援後存讀仍拒絕當日重領。遠洋區域救援沿用既有流程。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [seafaring:41](../../Tide/seafaring.test.cjs#L41)、[expedition:29](../../Tide/expedition.test.cjs#L29) |
| P165 | 沉船、藏寶圖、海底洞穴 | 通過 | 救援、藏寶圖、海底洞窟和寶藏流程與入口限制作驗證。 | [expedition:29](../../Tide/expedition.test.cjs#L29)、[expedition:143](../../Tide/expedition.test.cjs#L143) |
| P166 | 深海潛水與氧氣管理 | 通過 | 失氧後回復且不得憑空領取獎勵，海底洞窟共用氧量。 | [expedition:50](../../Tide/expedition.test.cjs#L50)、[expedition:143](../../Tide/expedition.test.cjs#L143) |
| P167 | 神祕島與隱藏航線 | 通過 | 六區逐一開啟沉船暗流、重載後前往對岸，驗證未打撈不得抄捷徑。隱島領獎仍沿用既有案例。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [expedition:29](../../Tide/expedition.test.cjs#L29)、[isles:20](../../Tide/isles.test.cjs#L20) |
| P168 | 海洋生態及大型生物 | 部分 | 六區大型生物的拍攝、圖鑑、錯位與拒絕重複都有證據。缺大型生物逐日棲地及遷移。 | [潛點操作](../../Tide/audit52.test.cjs)、`opening-audit-expedition-log.log` |
| P169 | 遠洋探險與航海日誌 | 部分 | 遠洋圖鑑可核對六區登岸、救援、暗流、物種、精靈及遺物並可重載。缺逐航跡及各區獨立地表。 | `opening-audit-expedition-log.log`、[遠洋規則](../../Tide/expedition.test.cjs) |
| P170 | 多層礦坑重新設計 | 通過 | 200 層礦坑、10 座遺跡、重載及獎勵唯一性。 | `mine-run.log` |
| P171 | 隨機洞窟地形 | 通過 | 六區各重入八次，驗證種子更新、重讀同一地圖、開關及出口座標有效。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [expedition:82](../../Tide/expedition.test.cjs#L82) |
| P172 | 古代機關與解謎 | 通過 | 洞穴謎題的錯誤重試、和平解法與既有遺跡流程。 | [expedition:138](../../Tide/expedition.test.cjs#L138)、`mine-run.log` |
| P173 | 探險裝備與工具 | 通過 | 既有整備費用、上限、氧氣、護甲與武器仍在回歸內。補驗兩洞採礦倍率與未完成機關拒下樓；同一份月影深淵存檔的遠端地格，裝礦燈才出現在瀏覽器畫布。 | [本輪 Node 補驗](../../Tide/audit52.test.cjs)、[瀏覽器補驗](../../quality/opening.py)・`opening-audit-lamp.log`、[既有升級](../../Tide/audit65.test.cjs) |
| P174 | 原創生物及友善精靈 | 通過 | 沿六區實際機關路徑獲得各區精靈，離洞重載後驗每位增加 1 點生命，霜鈴另增加 12 格氧氣。遠洋圖鑑檢查各區生物及精靈名稱。 | [礦洞與精靈](../../Tide/expedition.test.cjs)、`opening-audit-expedition-log.log` |
| P175 | 可選擇的即時輕戰鬥 | 通過 | 守護者可即時挑戰或和平完成，兩法給等值獎勵。 | [expedition:82](../../Tide/expedition.test.cjs#L82) |
| P176 | 閃避、防禦、技能 | 通過 | 攻擊提示、閃避、防禦、冷卻與難度有斷言。 | [expedition:115](../../Tide/expedition.test.cjs#L115) |
| P177 | 大型守護生物挑戰 | 通過 | 六區守護者皆可完成，含錯誤後重試。 | [expedition:82](../../Tide/expedition.test.cjs#L82)、[expedition:138](../../Tide/expedition.test.cjs#L138) |
| P178 | 遺跡寶藏與稀有材料 | 通過 | 遺物、寶箱和礦石領取及拒絕重複發獎。 | `mine-run.log`、[expedition:100](../../Tide/expedition.test.cjs#L100) |
| P179 | 和平模式及探險難度 | 通過 | 和平及戰鬥等值通關，多難度與錯誤重試有規則驗證。 | [expedition:82](../../Tide/expedition.test.cjs#L82)、[expedition:115](../../Tide/expedition.test.cjs#L115)、[expedition:138](../../Tide/expedition.test.cjs#L138) |
| P180 | 多種類寵物 | 通過 | 30 種寵物逐一驗證費用、重複領養拒絕及序列化。 | [補驗 家園、農務與寵物](../../quality/p90_audit/home.cjs) |
| P181 | 寵物跟隨與互動動畫 | 通過 | 實測領養後尾隨玩家、撫摸出現愛心、連續畫格有動作、休息後停止跟隨，重新載入保留選擇。範圍為既有庭院。 | [瀏覽器補驗](../../quality/opening.py)・`opening-audit-followup.log`；原證據 [sanctuary](../../Tide/sanctuary.js) |
| P182 | 訓練、技能及探險協助 | 部分 | 實測寵物 0 至 5 級及重載，同行 3 級起每次可找到兩件，休息時仍為一件。每日重複與滿級拒絕已驗，缺庭院寵物的遠洋協助入口。 | [訓練階級補驗](../../Tide/audit42.test.cjs)、[採集回歸](../../Tide/audit65.test.cjs) |
| P183 | 水族箱與魚類展示 | 通過 | 需先發現魚種，放入水族箱後存讀保持一致。 | [sanctuary:47](../../Tide/sanctuary.test.cjs#L47)、`opening-tide9.log` |
| P184 | 昆蟲及蝴蝶收藏 | 通過 | 所有館藏索引含昆蟲及蝴蝶皆可由現有調查點取得。 | [sanctuary:63](../../Tide/sanctuary.test.cjs#L63) |
| P185 | 化石、礦石及考古 | 通過 | 化石、礦石和考古品可由調查取得，入館前須先收錄。 | [sanctuary:63](../../Tide/sanctuary.test.cjs#L63)、[sanctuary:47](../../Tide/sanctuary.test.cjs#L47) |
| P186 | 自由布置大型博物館 | 通過 | 四廳 540 格逐一核對展示和搬移，拒絕格位重疊及越界。最後一格重載可保留。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [sanctuary:47](../../Tide/sanctuary.test.cjs#L47) |
| P187 | 攝影圖鑑與生態紀錄 | 通過 | 採集後拍照、重載並打開相簿，核對採集地點、遊戲日、季節及 PNG 下載。畫面是現有像素圖鑑插畫。 | [瀏覽器補驗](../../quality/opening.py)・`opening-audit-followup.log`；原證據 [sanctuary:47](../../Tide/sanctuary.test.cjs#L47)、`opening-tide9.log` |
| P188 | 稀有顏色及特殊個體 | 通過 | 兩組各 460 件藏品都含金色及白化個體，核對滿級寵物提高樣本中的白化數。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [sanctuary:63](../../Tide/sanctuary.test.cjs#L63)、[sanctuary:37](../../Tide/sanctuary.test.cjs#L37) |
| P189 | 收藏獎勵與永久展示 | 通過 | 修正展示首格遮住已獲得星章。以 0、1、24、25、99、100、459、460 張照片測星章及稱號，逐次重載並保留首格展品，重複拍攝會被拒。 | [瀏覽器補驗](../../quality/opening.py)・`opening-audit-museum.log`、[展格回歸](../../Tide/audit65.test.cjs) |
| P190 | 第二部主線《消失的第十三座燈塔》 | 通過 | 第十三座燈塔劇情跨年解鎖、分歧及結局後續玩。 | [chronicle:49](../../Tide/chronicle.test.cjs#L49)、`opening-tide9.log` |
| P191 | 跨年度故事 | 通過 | 跨年劇情和進行中的存檔可回讀。 | [chronicle:49](../../Tide/chronicle.test.cjs#L49)、[chronicle:91](../../Tide/chronicle.test.cjs#L91) |
| P192 | 100 位居民專屬人生事件 | 通過 | 100 位居民皆實際拜訪，核對各自記事日期、回讀及當天不可重複拜訪。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [chronicle:20](../../Tide/chronicle.test.cjs#L20) |
| P193 | 村莊發展與人口成長 | 通過 | 遷入家庭僅進空地，人口只按進度增加且保有紀錄。 | [annals:28](../../Tide/annals.test.cjs#L28) |
| P194 | 公共建設提案及投票 | 通過 | 可提交議會決策，每季一次及重複投票拒絕；瀏覽器逐一驗 20 組。 | [chronicle:37](../../Tide/chronicle.test.cjs#L37)、`journey.log` |
| P195 | 自然災害與災後重建 | 通過 | 暴風暫停運送，完成重建恢復，並有跨年界線。 | [chronicle:37](../../Tide/chronicle.test.cjs#L37)、[chronicle:156](../../Tide/chronicle.test.cjs#L156) |
| P196 | 港口產業發展路線 | 部分 | 依兩季先後順序逐一驗六種不同議案組合、同季拒重及重載。核對風災損壞、修復後恢復航運、貨運收益和週市集溢價。仍缺各組合對全地圖及逐位居民的固定對照。 | [政策組合補驗](../../Tide/audit40.test.cjs)、`journey.log` |
| P197 | 家族傳承深化 | 通過 | 三種家族傳承對配送、售價或投票有效果，換裝和資料完整性另有案例。 | [chronicle:145](../../Tide/chronicle.test.cjs#L145)、[wardrobe:13](../../Tide/wardrobe.test.cjs#L13) |
| P198 | 歷史年鑑與紀念館 | 通過 | 年代記錄有界限，年度回顧畫面可讀及播放。 | [chronicle:122](../../Tide/chronicle.test.cjs#L122)、[chronicle:165](../../Tide/chronicle.test.cjs#L165) |
| P199 | 多重世界結局及自由遊玩 | 部分 | 同一份最終章前存檔選三種結局，核對結局文字、重載及港區燈塔三套配色。終局後仍可睡到隔天並保存結局。全地圖與逐位居民的反應仍缺基準。 | `opening-audit-beacon-endings.log`、`opening-village.log`、`opening-sea.log` |
| P200 | 每日隨機新聞與天氣預報 | 部分 | 112 日逐日天氣、同存檔兩條燈塔分支、重載與防重領均有證據。新聞由日期與事件狀態固定選擇，缺隨機選報。 | [早報邏輯](../../Tide/diary.js#L90)、[事件排程](../../Tide/happenings.js)、[瀏覽器補驗](../../quality/opening.py)・`opening-audit-bulletin.log`、[全年規則](../../Tide/audit65.test.cjs) |
| P201 | 每週特色市集 | 通過 | 週市集依遊戲日觸發，重複領獎受限。 | [chronicle:63](../../Tide/chronicle.test.cjs#L63) |
| P202 | 春季花卉展 | 通過 | 花卉展以花束品質計分並限制領獎。 | [chronicle:138](../../Tide/chronicle.test.cjs#L138)、[chronicle:63](../../Tide/chronicle.test.cjs#L63) |
| P203 | 夏季煙火及海灘派對 | 通過 | 實際進入夏夜煙火海灘派對，按樂譜完成三拍，核對發獎一次與重載。 | [瀏覽器補驗](../../quality/opening.py)・`opening-audit-followup.log`；原證據 [chronicle:63](../../Tide/chronicle.test.cjs#L63) |
| P204 | 秋季豐收競賽 | 通過 | 平衡收成的計分及防止重複得獎。 | [chronicle:138](../../Tide/chronicle.test.cjs#L138)、[chronicle:63](../../Tide/chronicle.test.cjs#L63) |
| P205 | 冬季雪雕及燈光節 | 通過 | 實際完成冬雪雕燈光節的左右對稱、中央不同組合，核對發獎一次及重載。 | [瀏覽器補驗](../../quality/opening.py)・`opening-audit-followup.log`；原證據 [chronicle:138](../../Tide/chronicle.test.cjs#L138) |
| P206 | 居民生日與驚喜派對 | 通過 | 生日事件會出現且有每日獎勵上限；隔日屬性保留。 | [chronicle:20](../../Tide/chronicle.test.cjs#L20) |
| P207 | 桌遊、卡牌及酒館娛樂 | 部分 | 三色牌多回合、獎勵及季節遊藝可重跑。未找到獨立桌遊入口。 | [chronicle:63](../../Tide/chronicle.test.cjs#L63)、[arcade:23](../../Tide/arcade.test.cjs#L23) |
| P208 | 賽馬、划船及運動競賽 | 通過 | 賽馬、划船的回合、分數及只付一次。 | [chronicle:63](../../Tide/chronicle.test.cjs#L63) |
| P209 | 年度頒獎與回顧影片 | 通過 | 年度頒獎五獎與一次性款項、回顧影片可以播放。 | [annals:4](../../Tide/annals.test.cjs#L4)、[chronicle:165](../../Tide/chronicle.test.cjs#L165) |
| P210 | 地圖分區載入 | 通過 | 地圖分區在視野及閒置邊界建立，可見區塊不被提前淘汰。 | [harbor:126](../../Tide/harbor.test.cjs#L126) |
| P211 | 非可見物件停止渲染 | 部分 | 已有港區建築裁切及遊走居民的瀏覽器抽驗。本輪觀察三種燈塔結果在港區中央提交圖元，南岸畫面則無燈塔圖元。全地圖各類物件尚缺同類量測。 | `opening-audit-beacon-endings.log`、`opening-audit-harbor-edges.log` |
| P212 | 像素圖集及素材快取 | 通過 | 圖集 93 項、53 個獨立畫面、邊界、重複鍵和重建一致。 | `harbor-atlas.log` |
| P213 | 大量居民分級模擬 | 通過 | 112 個遊戲日每天三時段各核對 100 位居民的可達位置，共 33,600 筆位置，同時段無重疊。瀏覽器驗證遊走只在指定距離內更新，切換中央與南岸更新對象隨之改變。 | [全年排程補驗](../../Tide/audit40.test.cjs)、`opening-audit-harbor-edges.log` |
| P214 | 尋路演算法與碰撞優化 | 通過 | 所有可走格連通，碰撞不會穿水、樹、懸崖；40 條路線比對及延遲。 | [harbor:81](../../Tide/harbor.test.cjs#L81)、`browser.log` |
| P215 | 背景運算與工作分配 | 部分 | 在瀏覽器攔截實際閒置回呼，實測可用 30 毫秒預畫一個區塊、5 毫秒不處理、省電不排入新工作，以及離開港區取消仍待執行的回呼。獨立 Web Worker 與跨執行緒分派仍缺。 | `opening-audit-idle-prefetch.log`、[預載排程](../../Tide/harbor.js) |
| P216 | 自動畫質調整 | 通過 | 自動畫質對短暫卡頓、背景暫停及持續掉幀有測試；省電和正常邏輯有瀏覽器斷言。 | [breeze:32](../../Tide/breeze.test.cjs#L32)、`opening-light.log` |
| P217 | 存檔格式升級與資料遷移 | 通過 | v14 遷移、跨瀏覽器匯入、過期覆寫拒絕。 | `transfer.log` |
| P218 | 離線遊玩及版本更新管理 | 通過 | 離線正式單檔重跑 v13 升至 v14，原文封存，同一來源舊分頁不能覆寫。遇 v15 可辨識且原檔維持，放回 v14 後可續玩。另有真實 v4 跨瀏覽器遷移回歸。 | `opening-audit-version-update.log`、`transfer.log`、`play.log` |
| P219 | 程式模組化與內容編輯工具 | 通過 | 港區編輯、拒絕非法位置、撤銷、下載、匯入及試玩。 | `harbor-editor.log` |
| P220 | 全模組單元測試 | 部分 | 本輪四個 Node 案例與三條瀏覽器流程已併入一鍵回歸。上一輪 Node 覆蓋量測涵蓋 67 個打包模組中的 58 個，其餘瀏覽器模組與逐檔門檻仍缺。 | [補驗規則](../../Tide/audit39.test.cjs)、[系統回歸](../../quality/system.py) |
| P221 | 跨系統整合測試 | 通過 | 跨模組探索、住宅、貨運、議會與存檔路線。 | `journey.log` |
| P222 | 新玩家完整流程 E2E | 通過 | 新局兩個祭典結果，兩種送信分支、重載與續玩。 | `opening-village.log`、`opening-sea.log`、`opening-rescue.log`、`opening-deliver.log` |
| P223 | 存檔遷移及歷史版本回歸 | 通過 | 歷史檔匯入，原三槽保留，衝突與離線返房。 | `transfer.log` |
| P224 | 輸入、權限、依賴與資料安全 | 部分 | 沿用隔離測試的輸入、依賴及權限回歸。所有角色和操作的完整交叉矩陣仍缺。 | `audit.log`、`rooms.log`、[enterprise:42](../../Tide/enterprise.test.cjs#L42) |
| P225 | 效能、記憶體及負載測試 | 部分 | 保留本機尋路、存檔延遲、JS 堆和 100 房隔離負載。另直接測量閒置回呼每次建立的區塊數及其省電分支。尚缺全介面 P95 與實體裝置資料。 | `opening-audit-idle-prefetch.log`、`browser.log`、`expansion.log` |
| P226 | 異常中斷與復原測試 | 通過 | 中斷重啟、毀損、配額不足、原文保存與復原。 | `recovery.log`、`archive-quota.log` |
| P227 | 多瀏覽器與多解析度測試 | 通過 | Edge、Firefox、WebKit 和 18 種視窗，含觸控模擬。 | `harbor-engines.log`、`opening-layout.log` |
| P228 | GitHub Actions、PR 與發布驗證 | 通過 | 上一輪 PR #42、必要 CI 及 Pages 發布已驗證。 | [PR #42](https://github.com/Lily09-project/EchoVillage/pull/42) 與 [部署](https://github.com/Lily09-project/EchoVillage/actions/runs/52311496004) |
| P229 | 正式網站與本機一致性驗收 | 通過 | 上一輪已確認 Pages、GitHub master 及本機提交一致。 | [PR #42](https://github.com/Lily09-project/EchoVillage/pull/42) 與 [部署](https://github.com/Lily09-project/EchoVillage/actions/runs/52311496004) |
