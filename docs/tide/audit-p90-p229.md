# P90–P229 逐項驗收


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
| P90 | 像素美術統一（統一人物、建築、物品、地形比例與色盤） | 部分 | 保留港區的角色、屋門及建物比例抽驗。企劃未定義全素材色盤容許差，缺少可重現的全圖判定標準。 | `opening-light.log` |
| P91 | 地形重製（草地、泥土、石板、沙灘自然銜接） | 部分 | 以現有港區河、橋、耕地、石板與岸線驗收。地圖美術涉及多島交界，現有圖集快照與碰撞僅涵蓋部分區域。 | `opening-light.log`、[harbor:22](../../Tide/harbor.test.cjs#L22) |
| P92 | 動態海洋（波浪、泡沫、水面反光、潮汐） | 部分 | 已驗證水陸遮罩及水面繪製。潮汐會改變特定沙洲，尚無每段岸線隨潮位的樣本與基準。 | [breeze:25](../../Tide/breeze.test.cjs#L25)、`opening-light.log` |
| P93 | 植物動畫（樹葉搖動、花草擺動、落葉） | 部分 | 港區樹冠原有風向、時段及省電分支；測試核對動態繪製與低動態分支，未逐種比對葉片離樹及落地。 | `opening-light.log`、[breeze:9](../../Tide/breeze.test.cjs#L9) |
| P94 | 動態光影（房屋陰影、樹影、夕陽與路燈） | 通過 | 低角度陽光改變投影方向，夜間取消日影，開場畫格核對暮色與燈光。 | [breeze:42](../../Tide/breeze.test.cjs#L42)、`opening-light.log` |
| P95 | 天氣特效（雨、雪、霧、雷雨、彩虹） | 通過 | 雨雪霧、雷雨與彩虹的場景及減少動態分支有斷言。 | [breeze:9](../../Tide/breeze.test.cjs#L9)、[breeze:17](../../Tide/breeze.test.cjs#L17)、[breeze:59](../../Tide/breeze.test.cjs#L59)、`opening-light.log` |
| P96 | 四季場景（春櫻、夏綠、秋楓、冬雪） | 通過 | 春夏秋冬交界存檔重載，保留四季畫面。 | `year.log` |
| P97 | 角色動畫（八方向移動、奔跑、坐下、工作） | 通過 | 同一片合法地面實測八種按鍵方向，逐軸核對位移。奔跑、坐下、工作姿勢沿用既有斷言。 | [瀏覽器補驗](../../quality/opening.py)・`opening-audit-followup.log`；原證據 `opening-motion.log`、[motion:6](../../Tide/motion.test.cjs#L6) |
| P98 | 建築細節（煙囪、窗燈、招牌、開關門動畫） | 通過 | 屋門及煙囪分開隨接近、風向變化，場景有窗燈及招牌。 | [breeze:48](../../Tide/breeze.test.cjs#L48)、`opening-light.log` |
| P99 | 環境生態（蝴蝶、螢火蟲、海鷗、松鼠、魚群） | 部分 | 陸上四種生物及其棲地、日夜與季節已抽驗。遠洋有各區水下生物，六種大型生物已實測拍攝。港區生態表缺魚群資料，無群游樣本可驗。 | [棲地測試](../../Tide/audit65.test.cjs)、[遠洋拍攝](../../Tide/audit52.test.cjs)、`opening-light.log` |
| P100 | 主畫面 HUD 重製（精簡資訊、透明背景、情境式顯示） | 通過 | 主畫面 HUD、按鈕及情境提示在 18 種尺寸與不同字級、左右手配置有界線和重疊斷言。 | `opening-layout.log` |
| P101 | 快捷工具列（10 格工具、數字鍵、拖曳切換） | 通過 | 十格工具可拖曳，重開保留排序，數字鍵 5 仍開啟對應背包。 | [補驗 工具列與新手引導](../../quality/p90_audit/browser.py) |
| P102 | 背包重製（圖示化、分類、排序、搜尋、收藏） | 通過 | 背包來源、排序、分類、搜尋、最愛及交易界線。 | [satchel:10](../../Tide/satchel.test.cjs#L10)、[satchel:26](../../Tide/satchel.test.cjs#L26)、`opening-scenes.log` |
| P103 | 收納箱進階（多個箱子、命名、分類、自動整理） | 部分 | 命名箱透過分類與共同容量管理庫存，批次存入可保留最愛。未見依貨品規則自動分箱的驗收入口。 | [reserve:78](../../Tide/reserve.test.cjs#L78)、`reserve.log` |
| P104 | 世界地圖（縮放、標記、店鋪時間、居民位置） | 部分 | 現有地圖可縮放、找人、插旗及導覽。各店的營業時間並非這張地圖已核對的資料欄位。 | `opening-tide9.log` |
| P105 | 任務追蹤（小地圖導航、材料需求、進度提示） | 部分 | 手帳帶路和近距離互動有實測。材料需求也出現在對應任務介面，未找到同步到小地圖的可驗證入口。 | `opening-village.log` |
| P106 | 互動提示（靠近物件才顯示操作資訊） | 通過 | 引導移動到鄰近位置才出現可用互動，跨引擎驗證靠近驛站與 NPC。 | `harbor-engines.log`、`opening-village.log` |
| P107 | 手機介面（虛擬搖桿、快捷操作、單手模式） | 通過 | 三引擎手機模擬搖桿與觸控，另測左右手及快捷工具。 | `harbor-engines.log`、`opening-layout.log` |
| P108 | 無障礙（字體大小、對比、色彩提示、按鍵設定） | 部分 | 字級、改鍵、左右手和高對比有既有測試。尚未完成全畫面逐色或使用輔具的可用性驗證。 | [controls:11](../../Tide/controls.test.cjs#L11)、`opening-layout.log` |
| P109 | 新手體驗（分段教學、首次操作提示、自由跳過） | 通過 | 首日引導依玩家操作推進，可略過、重開仍略過，設定可重播。 | [補驗 工具列與新手引導](../../quality/p90_audit/browser.py) |
| P110 | 角色建立與外觀編輯器 | 部分 | 試衣間變更、回讀及配色已覆蓋。首次開啟遊戲直接進港區，沒有獨立的新角色建立流程可測。 | `opening-fitting.log` |
| P111 | 40 種髮型與自由髮色 | 通過 | 40 髮型、自訂 RGB、舊穿搭碼及重新載入。 | [wardrobe:25](../../Tide/wardrobe.test.cjs#L25)、`opening-fitting.log` |
| P112 | 150 件服裝與配件 | 通過 | 150 件排除空款並核對可編碼的選擇，另拒絕超出範圍。 | [wardrobe:4](../../Tide/wardrobe.test.cjs#L4)、[wardrobe:72](../../Tide/wardrobe.test.cjs#L72) |
| P113 | 服裝套裝與穿搭收藏 | 通過 | 套裝可穿、儲存及移除，保存不會覆蓋原造型。 | [wardrobe:61](../../Tide/wardrobe.test.cjs#L61) |
| P114 | 表情、揮手、跳舞、坐下 | 部分 | 揮手、跳舞、坐下和拍照姿勢有既有介面與繪製樣本，原規格的獨立表情需求無對應編輯流程。 | `opening-motion.log`、[motion:6](../../Tide/motion.test.cjs#L6) |
| P115 | 走路、奔跑、腳踏車 | 通過 | 港區步行與跑步、騎乘和停放腳踏車可操作。 | `opening-scenes.log`、`opening-motion.log`、`opening-tide9.log` |
| P116 | 騎馬與坐騎外觀 | 部分 | 既有小馬可上馬、移動與重載。缺多款坐騎造型及跨地圖延續的測試入口。 | `shores-e.log` |
| P117 | 工具操作動畫 | 通過 | 逐個工作姿勢有繪製資料，動作在正確時點命中，粒子有上限。 | [motion:6](../../Tide/motion.test.cjs#L6)、[motion:15](../../Tide/motion.test.cjs#L15) |
| P118 | 自拍與拍照模式 | 通過 | 拍照時可切換姿勢，瀏覽器實測下載。 | `opening-motion.log` |
| P119 | 稱號、個人名片、角色履歷 | 部分 | 驗證稱號資格及名片下載。年誌保存居民故事與年度紀錄，尚無可把各年資料串成個人履歷的介面案例。 | [album:10](../../Tide/album.test.cjs#L10)、`opening-motion.log` |
| P120 | 室內外連續移動 | 部分 | 室內、庭院和樓梯之間能步行且防堵門。從港區到庭院目前仍經選單切換，沒有連續通行入口。 | [sanctuary:6](../../Tide/sanctuary.test.cjs#L6) |
| P121 | 自由家具擺放與旋轉 | 通過 | 放置、移動及撤銷家具，堵門和無所有權拒絕。 | [estate:18](../../Tide/estate.test.cjs#L18)、[estate:53](../../Tide/estate.test.cjs#L53) |
| P122 | 房屋擴建與樓層 | 通過 | 三層樓各有可達樓梯及獨立存檔。 | [estate:3](../../Tide/estate.test.cjs#L3) |
| P123 | 牆紙、地板、屋頂、外牆 | 通過 | 逐一操作牆紙、地板、屋頂、外牆，驗證變更互不干涉且重新載入後保留。 | [補驗 工坊與裝潢](../../quality/p90_audit/workshop.py) |
| P124 | 300 件家具收藏 | 通過 | 300 件家具能擁有、放置、收回且不產生複製。 | [fields:65](../../Tide/fields.test.cjs#L65) |
| P125 | 庭院、圍牆、道路、池塘 | 通過 | 分別放置圍欄、石板路、池塘和隔牆。拒絕堵門及室內池塘，核對道路可走和擺設重載。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [sanctuary:6](../../Tide/sanctuary.test.cjs#L6)、[estate:42](../../Tide/estate.test.cjs#L42) |
| P126 | 功能型家具與工作台 | 通過 | 木工台實際製作、扣款並回到放置畫面，重載後保留已製作款式。 | [補驗 工坊與裝潢](../../quality/p90_audit/workshop.py) |
| P127 | 家具製作、染色、改造 | 通過 | 驗證家具製作、染色、改造及拒絕替換成未擁有的款式。狀態可序列化。 | [補驗 家園、農務與寵物](../../quality/p90_audit/home.cjs) |
| P128 | 房屋設計藍圖與復原 | 通過 | 藍圖保留擁有權與歷史，堵門或寫入失敗時復原。 | [estate:53](../../Tide/estate.test.cjs#L53)、[estate:80](../../Tide/estate.test.cjs#L80) |
| P129 | 居民拜訪及家庭聚會 | 部分 | 庭院用選單邀請首末兩位居民，重載仍有對話及畫面，送客後恢復空景；無家庭成員時聚會按鈕停用。既有資料測試也覆蓋合資格聚會與同日拒重，家人各種到場組合未逐一實測。 | [瀏覽器補驗](../../quality/opening.py)・`opening-audit-guest.log`、[聚會規則](../../quality/p90_audit/home.cjs) |
| P130 | 100 位居民個人作息 | 通過 | 100 位居民有不重疊的可達站位，分時段、雨天與就寢作息有案例。 | [townsfolk:87](../../Tide/townsfolk.test.cjs#L87)、[townsfolk:96](../../Tide/townsfolk.test.cjs#L96)、[harbor:32](../../Tide/harbor.test.cjs#L32) |
| P131 | 個性、興趣、喜好與厭惡 | 通過 | 100 位居民各驗 28 日，確認個性、興趣、喜歡與厭惡欄位可用且偏好有別。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [townsfolk:39](../../Tide/townsfolk.test.cjs#L39)、`opening-town.log` |
| P132 | 居民需求與情緒 | 部分 | 100 位居民各驗 28 日需求與情緒欄位、休假行程及錢包。情緒依當日事件與關係計算，未證實有獨立跨日情緒狀態。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [chronicle:103](../../Tide/chronicle.test.cjs#L103) |
| P133 | 個人長期記憶 | 部分 | 已覆蓋首次接觸、送禮、見聞及第 40 天回想；目前未建立能驗證任意事件都形成個別長期記事的對照。 | [townsfolk:6](../../Tide/townsfolk.test.cjs#L6) |
| P134 | 居民之間的友情與衝突 | 通過 | 好感每日一次、關係分歧和調解。 | [townsfolk:62](../../Tide/townsfolk.test.cjs#L62)、[townsfolk:67](../../Tide/townsfolk.test.cjs#L67) |
| P135 | 傳聞與消息傳播 | 部分 | 既有測試核對沿一條關係傳播及見聞過期。未見可逐跳追蹤的多跳傳播案例。 | [townsfolk:6](../../Tide/townsfolk.test.cjs#L6)、[arch:109](../../Tide/arch.test.cjs#L109) |
| P136 | 主動拜訪及邀約 | 部分 | 年誌依日期輪替接待與記憶，100 位皆實測。未見 NPC 自主跨區上門或玩家缺席邀約的獨立流程。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [chronicle:20](../../Tide/chronicle.test.cjs#L20) |
| P137 | 居民工作、休假與消費 | 部分 | 100 位居民各驗 28 日的輪值、休假與錢包上下限。角色預算由日結規則模擬，無具名店鋪逐筆消費可對帳。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [townsfolk:96](../../Tide/townsfolk.test.cjs#L96)、[enterprise:8](../../Tide/enterprise.test.cjs#L8) |
| P138 | 搬家、新住戶與家庭變化 | 部分 | 搬遷、新住戶空地及玩家伴侶、家庭狀態已有測試；一般居民各自成家與家庭狀態遷移缺可操作案例。 | [annals:17](../../Tide/annals.test.cjs#L17)、[annals:28](../../Tide/annals.test.cjs#L28) |
| P139 | 居民人生故事及年度回顧 | 部分 | 逐一訪問 100 位居民並重新讀回各自事件。年鑑有回顧，沒有每人每年完整的分支組合可對照。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [chronicle:20](../../Tide/chronicle.test.cjs#L20)、[chronicle:165](../../Tide/chronicle.test.cjs#L165) |
| P140 | 土壤肥力及作物品質 | 通過 | 24 種作物各驗 8 種成熟品質及加成組合、3 種土質，共 576 組。核對熟成前拒收、連作扣減、地力 69/70 門檻、肥力及品質上限。 | [本輪 Node 補驗](../../Tide/audit52.test.cjs)、[施肥邊界](../../quality/p90_audit/home.cjs) |
| P141 | 作物病蟲害與防治 | 通過 | 蟲害會讓作物停長。清除後恢復生長，二次清除遭拒。 | [補驗 家園、農務與寵物](../../quality/p90_audit/home.cjs) |
| P142 | 種子育種、稀有品種 | 通過 | 選育需要兩份作物且會提升種植品質。稀有粉種需要相鄰的紅白盛花，跨列相鄰遭拒。 | [enterprise:28](../../Tide/enterprise.test.cjs#L28)、[orchard:38](../../Tide/orchard.test.cjs#L38) |
| P143 | 溫室及全年種植 | 通過 | 24 種作物各跨四個季節交界，共 96 組。溫室逐日自動補水、防蟲、存檔往返後可於 7 日內採收；同期無手動澆水的露天組均不可採收。 | [本輪 Node 補驗](../../Tide/audit52.test.cjs)、[跨季抽驗](../../quality/p90_audit/home.cjs) |
| P144 | 自動灑水與灌溉 | 通過 | 水渠只在建成後灌溉，缺水天停止生長。 | [fields:10](../../Tide/fields.test.cjs#L10) |
| P145 | 畜牧繁殖與血統 | 部分 | 可實測配種繁殖及產物，現有資料著重個體品質，缺用來對父母、祖代逐筆追溯的血統清冊。 | [homestead:48](../../Tide/homestead.test.cjs#L48)、[enterprise:28](../../Tide/enterprise.test.cjs#L28) |
| P146 | 雞舍、牛棚、蜂箱及魚塭 | 通過 | 蜂箱、魚塭、雞舍、牛棚各跑 20 日，核對生產週期、重複操作拒絕與序列化。 | [補驗 商會規則](../../quality/p90_audit/economy.cjs) |
| P147 | 農產品加工設備 | 通過 | 未成熟不得取出，成熟可領，等待時間影響價格。 | [homestead:42](../../Tide/homestead.test.cjs#L42) |
| P148 | 農場助手與工作安排 | 通過 | 助手會扣除使用的庫存，依土壤執行並防止產物複製。 | [enterprise:28](../../Tide/enterprise.test.cjs#L28) |
| P149 | 農場評級及年度競賽 | 部分 | 現有秋收競賽與年度獎勵有獲勝、日界和重領斷言。沒有全年農場績效評級的獨立對照。 | [chronicle:138](../../Tide/chronicle.test.cjs#L138)、[annals:4](../../Tide/annals.test.cjs#L4) |
| P150 | 區域供需與動態物價 | 部分 | 區域、季節、新聞與交易會計入價格或需求。未取得跨區庫存移動後的獨立供需回饋資料。 | [townsfolk:71](../../Tide/townsfolk.test.cjs#L71) |
| P151 | 商品品質與品牌 | 通過 | 高品質原料扣除一件、提高品牌等級與報價。 | [補驗 商會規則](../../quality/p90_audit/economy.cjs) |
| P152 | 自由開設店鋪 | 通過 | 十種店鋪皆可開張、分別核對成本，拒絕重複開店和餘額不足。 | [補驗 商會規則](../../quality/p90_audit/economy.cjs) |
| P153 | 商品陳列與定價 | 通過 | 修改陳列數量與價格，拒絕超界，結算後核對收入與當日鎖價。 | [補驗 商會規則](../../quality/p90_audit/economy.cjs) |
| P154 | 顧客消費行為 | 部分 | 店鋪以估算客量和實際成交扣庫存。未見逐位居民的購買明細可供追蹤。 | [enterprise:8](../../Tide/enterprise.test.cjs#L8) |
| P155 | 員工雇用與排班 | 通過 | 雇用、隔日排班、成交扣款並防重複。 | [enterprise:8](../../Tide/enterprise.test.cjs#L8) |
| P156 | 物流、倉庫與運輸 | 部分 | 新驗背包滿時取消貨運保留貨物，空出容量才全額退回且不重領。各倉庫滿時到貨仍缺一一對照。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [arch:138](../../Tide/arch.test.cjs#L138)、[enterprise:8](../../Tide/enterprise.test.cjs#L8)、`reserve.log` |
| P157 | 商業合約與大型訂單 | 通過 | 大型訂單先保留貨品、交貨或取消退回且僅結算一次。 | [enterprise:50](../../Tide/enterprise.test.cjs#L50) |
| P158 | 財務報表與成本分析 | 部分 | 既有獨立帳本顯示收入、成本、淨流量及最近 28 筆。尚無分店與跨期報表可比較。 | [enterprise:8](../../Tide/enterprise.test.cjs#L8) |
| P159 | 商會聲望及產業發展 | 部分 | 合約、運送及政策進度都有資料斷言。未找到產業聲望改變地表之後的固定畫面可比較。 | [enterprise:50](../../Tide/enterprise.test.cjs#L50)、[chronicle:37](../../Tide/chronicle.test.cjs#L37) |
| P160 | 自由駕船與海圖探索 | 部分 | 海圖可操舵，目的地有位置與距離判定。現有登岸點受區域限制，無任意海岸停泊及每航程追蹤的完整證據。 | [expedition:16](../../Tide/expedition.test.cjs#L16) |
| P161 | 風向、洋流、浪高 | 通過 | 固定風向與洋流時，0、1、2 公尺浪高的向東淨位移分別為 6、5、4 格，側向洋流均推 1 格。另驗不同日風流、3 公尺、船體減浪及零輸入。 | [本輪 Node 補驗](../../Tide/audit52.test.cjs)、[航線測試](../../Tide/expedition.test.cjs) |
| P162 | 船體、引擎、船帆與船艙改造 | 通過 | 實際由船廠改造四級船體及遠洋整備三級引擎、船帆、船艙，核對花費、升級上限及重載。無改造、僅船體、僅遠洋整備及兩者合用，同一風況分別移動 6、7、11、12 格；升級後潛水氧氣 90。 | [本輪 Node 補驗](../../Tide/audit52.test.cjs)、[既有升級](../../Tide/audit65.test.cjs)、`frontier.log` |
| P163 | 船員技能及分工 | 部分 | 能雇用船員、限制名額並驗證角色對航行效果。未見可手動分派艙位與職責的既有入口。 | [seafaring:25](../../Tide/seafaring.test.cjs#L25)、[expedition:16](../../Tide/expedition.test.cjs#L16) |
| P164 | 海上隨機事件與救援 | 通過 | 掃描 112 天的求救與無事件日，合法救援後存讀仍拒絕當日重領。遠洋區域救援沿用既有流程。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [seafaring:41](../../Tide/seafaring.test.cjs#L41)、[expedition:29](../../Tide/expedition.test.cjs#L29) |
| P165 | 沉船、藏寶圖、海底洞穴 | 通過 | 救援、藏寶圖、海底洞窟和寶藏流程與入口限制作驗證。 | [expedition:29](../../Tide/expedition.test.cjs#L29)、[expedition:143](../../Tide/expedition.test.cjs#L143) |
| P166 | 深海潛水與氧氣管理 | 通過 | 失氧後回復且不得憑空領取獎勵，海底洞窟共用氧量。 | [expedition:50](../../Tide/expedition.test.cjs#L50)、[expedition:143](../../Tide/expedition.test.cjs#L143) |
| P167 | 神祕島與隱藏航線 | 通過 | 六區逐一開啟沉船暗流、重載後前往對岸，驗證未打撈不得抄捷徑。隱島領獎仍沿用既有案例。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [expedition:29](../../Tide/expedition.test.cjs#L29)、[isles:20](../../Tide/isles.test.cjs#L20) |
| P168 | 海洋生態及大型生物 | 部分 | 六區各自步行至正確潛點拍攝大型生物，核對不同物種、錯位拒收、重複拍攝拒收及上浮保存。缺大型生物逐日的棲地與遷移資料。 | [本輪 Node 補驗](../../Tide/audit52.test.cjs)、[季節魚種](../../Tide/deep.test.cjs#L13) |
| P169 | 遠洋探險與航海日誌 | 部分 | 六區登岸、暗流、救援和採集具有保存紀錄。現有航海日誌主要顯示累計項目，無完整逐航跡可核對。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [seafaring:25](../../Tide/seafaring.test.cjs#L25)、`opening-tide9.log` |
| P170 | 多層礦坑重新設計 | 通過 | 200 層礦坑、10 座遺跡、重載及獎勵唯一性。 | `mine-run.log` |
| P171 | 隨機洞窟地形 | 通過 | 六區各重入八次，驗證種子更新、重讀同一地圖、開關及出口座標有效。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [expedition:82](../../Tide/expedition.test.cjs#L82) |
| P172 | 古代機關與解謎 | 通過 | 洞穴謎題的錯誤重試、和平解法與既有遺跡流程。 | [expedition:138](../../Tide/expedition.test.cjs#L138)、`mine-run.log` |
| P173 | 探險裝備與工具 | 通過 | 既有整備費用、上限、氧氣、護甲與武器仍在回歸內。補驗兩洞採礦倍率與未完成機關拒下樓；同一份月影深淵存檔的遠端地格，裝礦燈才出現在瀏覽器畫布。 | [本輪 Node 補驗](../../Tide/audit52.test.cjs)、[瀏覽器補驗](../../quality/opening.py)・`opening-audit-lamp.log`、[既有升級](../../Tide/audit65.test.cjs) |
| P174 | 原創生物及友善精靈 | 部分 | 六區可以取得各自精靈，收藏及部分航行加成有測試；未覆蓋每個精靈跨區同行與表現。 | [reef:5](../../Tide/reef.test.cjs#L5) |
| P175 | 可選擇的即時輕戰鬥 | 通過 | 守護者可即時挑戰或和平完成，兩法給等值獎勵。 | [expedition:82](../../Tide/expedition.test.cjs#L82) |
| P176 | 閃避、防禦、技能 | 通過 | 攻擊提示、閃避、防禦、冷卻與難度有斷言。 | [expedition:115](../../Tide/expedition.test.cjs#L115) |
| P177 | 大型守護生物挑戰 | 通過 | 六區守護者皆可完成，含錯誤後重試。 | [expedition:82](../../Tide/expedition.test.cjs#L82)、[expedition:138](../../Tide/expedition.test.cjs#L138) |
| P178 | 遺跡寶藏與稀有材料 | 通過 | 遺物、寶箱和礦石領取及拒絕重複發獎。 | `mine-run.log`、[expedition:100](../../Tide/expedition.test.cjs#L100) |
| P179 | 和平模式及探險難度 | 通過 | 和平及戰鬥等值通關，多難度與錯誤重試有規則驗證。 | [expedition:82](../../Tide/expedition.test.cjs#L82)、[expedition:115](../../Tide/expedition.test.cjs#L115)、[expedition:138](../../Tide/expedition.test.cjs#L138) |
| P180 | 多種類寵物 | 通過 | 30 種寵物逐一驗證費用、重複領養拒絕及序列化。 | [補驗 家園、農務與寵物](../../quality/p90_audit/home.cjs) |
| P181 | 寵物跟隨與互動動畫 | 通過 | 實測領養後尾隨玩家、撫摸出現愛心、連續畫格有動作、休息後停止跟隨，重新載入保留選擇。範圍為既有庭院。 | [瀏覽器補驗](../../quality/opening.py)・`opening-audit-followup.log`；原證據 [sanctuary](../../Tide/sanctuary.js) |
| P182 | 訓練、技能及探險協助 | 部分 | 既有訓練限每日一次，滿級寵物在整套採集樣本增加白化個體。未見這套庭院寵物技能和遠洋整備的連動。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [sanctuary:37](../../Tide/sanctuary.test.cjs#L37) |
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
| P196 | 港口產業發展路線 | 部分 | 議會結果、季節結算、運送及風災有既有案例。居民與地圖對每一種混合產業發展的反應缺固定對照。 | `journey.log`、[chronicle:156](../../Tide/chronicle.test.cjs#L156) |
| P197 | 家族傳承深化 | 通過 | 三種家族傳承對配送、售價或投票有效果，換裝和資料完整性另有案例。 | [chronicle:145](../../Tide/chronicle.test.cjs#L145)、[wardrobe:13](../../Tide/wardrobe.test.cjs#L13) |
| P198 | 歷史年鑑與紀念館 | 通過 | 年代記錄有界限，年度回顧畫面可讀及播放。 | [chronicle:122](../../Tide/chronicle.test.cjs#L122)、[chronicle:165](../../Tide/chronicle.test.cjs#L165) |
| P199 | 多重世界結局及自由遊玩 | 部分 | 祭典與燈塔結局、續玩均有驗證。每組結局在全地圖及每位居民身上的差異未逐一比對。 | [chronicle:49](../../Tide/chronicle.test.cjs#L49)、`opening-village.log`、`opening-sea.log` |
| P200 | 每日隨機新聞與天氣預報 | 部分 | 保留 112 日預報與讀取無副作用測試。瀏覽器從同一第 4 天存檔重玩解決與略過燈塔兩條路，驗第 5 天不同標題，重載後實測預報與港口 HUD 一致，且已解的事件不再可領。新聞固定按日期和事件決定，缺隨機選報。 | [早報邏輯](../../Tide/diary.js#L90)、[事件排程](../../Tide/happenings.js)、[瀏覽器補驗](../../quality/opening.py)・`opening-audit-bulletin.log`、[全年規則](../../Tide/audit65.test.cjs) |
| P201 | 每週特色市集 | 通過 | 週市集依遊戲日觸發，重複領獎受限。 | [chronicle:63](../../Tide/chronicle.test.cjs#L63) |
| P202 | 春季花卉展 | 通過 | 花卉展以花束品質計分並限制領獎。 | [chronicle:138](../../Tide/chronicle.test.cjs#L138)、[chronicle:63](../../Tide/chronicle.test.cjs#L63) |
| P203 | 夏季煙火及海灘派對 | 通過 | 實際進入夏夜煙火海灘派對，按樂譜完成三拍，核對發獎一次與重載。 | [瀏覽器補驗](../../quality/opening.py)・`opening-audit-followup.log`；原證據 [chronicle:63](../../Tide/chronicle.test.cjs#L63) |
| P204 | 秋季豐收競賽 | 通過 | 平衡收成的計分及防止重複得獎。 | [chronicle:138](../../Tide/chronicle.test.cjs#L138)、[chronicle:63](../../Tide/chronicle.test.cjs#L63) |
| P205 | 冬季雪雕及燈光節 | 通過 | 實際完成冬雪雕燈光節的左右對稱、中央不同組合，核對發獎一次及重載。 | [瀏覽器補驗](../../quality/opening.py)・`opening-audit-followup.log`；原證據 [chronicle:138](../../Tide/chronicle.test.cjs#L138) |
| P206 | 居民生日與驚喜派對 | 通過 | 生日事件會出現且有每日獎勵上限；隔日屬性保留。 | [chronicle:20](../../Tide/chronicle.test.cjs#L20) |
| P207 | 桌遊、卡牌及酒館娛樂 | 部分 | 既有酒館三色牌支援多回合、手牌限制與獎勵，未定位獨立桌遊的可玩入口。 | [chronicle:63](../../Tide/chronicle.test.cjs#L63)、[arcade:23](../../Tide/arcade.test.cjs#L23) |
| P208 | 賽馬、划船及運動競賽 | 通過 | 賽馬、划船的回合、分數及只付一次。 | [chronicle:63](../../Tide/chronicle.test.cjs#L63) |
| P209 | 年度頒獎與回顧影片 | 通過 | 年度頒獎五獎與一次性款項、回顧影片可以播放。 | [annals:4](../../Tide/annals.test.cjs#L4)、[chronicle:165](../../Tide/chronicle.test.cjs#L165) |
| P210 | 地圖分區載入 | 通過 | 地圖分區在視野及閒置邊界建立，可見區塊不被提前淘汰。 | [harbor:126](../../Tide/harbor.test.cjs#L126) |
| P211 | 非可見物件停止渲染 | 部分 | 港區只為可見範圍及周邊緩衝帶提交繪製，分區淘汰有既有測試。未逐類量測不同位置與層級物件的繪製次數。 | `opening-light.log` |
| P212 | 像素圖集及素材快取 | 通過 | 圖集 93 項、53 個獨立畫面、邊界、重複鍵和重建一致。 | `harbor-atlas.log` |
| P213 | 大量居民分級模擬 | 部分 | 全體 100 位居民各驗 28 日的輪值、休假與可讀狀態，既有測試也有可達性。未量測遠近模擬更新頻率。 | [Node 補驗](../../Tide/audit65.test.cjs)；原證據 [harbor:32](../../Tide/harbor.test.cjs#L32)、`opening-tide9.log` |
| P214 | 尋路演算法與碰撞優化 | 通過 | 所有可走格連通，碰撞不會穿水、樹、懸崖；40 條路線比對及延遲。 | [harbor:81](../../Tide/harbor.test.cjs#L81)、`browser.log` |
| P215 | 背景運算與工作分配 | 部分 | 存在瀏覽器閒置預載與分區快取，主執行緒可驗證。未找到可獨立驗證的背景工作執行緒或跨工作排程。 | [harbor:126](../../Tide/harbor.test.cjs#L126) |
| P216 | 自動畫質調整 | 通過 | 自動畫質對短暫卡頓、背景暫停及持續掉幀有測試；省電和正常邏輯有瀏覽器斷言。 | [breeze:32](../../Tide/breeze.test.cjs#L32)、`opening-light.log` |
| P217 | 存檔格式升級與資料遷移 | 通過 | v14 遷移、跨瀏覽器匯入、過期覆寫拒絕。 | `transfer.log` |
| P218 | 離線遊玩及版本更新管理 | 部分 | 離線單檔、真實舊版存檔轉移及禁止舊分頁覆寫有既有實測。未泛化到每一舊版本和所有瀏覽器快取情境。 | `play.log`、`transfer.log` |
| P219 | 程式模組化與內容編輯工具 | 通過 | 港區編輯、拒絕非法位置、撤銷、下載、匯入及試玩。 | `harbor-editor.log` |
| P220 | 全模組單元測試 | 部分 | 六個新 Node 案例已併入既有擴充測試，另加四條瀏覽器路徑。全模組的分支覆蓋率與門檻仍缺。 | [本輪 Node 補驗](../../Tide/audit52.test.cjs)、[系統回歸](../../quality/system.py)・`expansion.log`、`rules.log` |
| P221 | 跨系統整合測試 | 通過 | 跨模組探索、住宅、貨運、議會與存檔路線。 | `journey.log` |
| P222 | 新玩家完整流程 E2E | 通過 | 新局兩個祭典結果，兩種送信分支、重載與續玩。 | `opening-village.log`、`opening-sea.log`、`opening-rescue.log`、`opening-deliver.log` |
| P223 | 存檔遷移及歷史版本回歸 | 通過 | 歷史檔匯入，原三槽保留，衝突與離線返房。 | `transfer.log` |
| P224 | 輸入、權限、依賴與資料安全 | 部分 | 既有輸入校驗、依賴版本與隔離服務規則經回歸確認。完整權限矩陣超出這輪已實測的角色與操作組合。 | `audit.log`、`rooms.log`、[enterprise:42](../../Tide/enterprise.test.cjs#L42) |
| P225 | 效能、記憶體及負載測試 | 部分 | 回歸涵蓋尋路、記憶體、存讀檔及本機房間負載。未量測所有介面的 P95，也缺實機比較。 | `browser.log`、`expansion.log` |
| P226 | 異常中斷與復原測試 | 通過 | 中斷重啟、毀損、配額不足、原文保存與復原。 | `recovery.log`、`archive-quota.log` |
| P227 | 多瀏覽器與多解析度測試 | 通過 | Edge、Firefox、WebKit 和 18 種視窗，含觸控模擬。 | `harbor-engines.log`、`opening-layout.log` |
| P228 | GitHub Actions、PR 與發布驗證 | 通過 | 上一輪 PR #42、必要 CI 及 Pages 發布已驗證。 | [PR #42](https://github.com/Lily09-project/EchoVillage/pull/42) 與 [部署](https://github.com/Lily09-project/EchoVillage/actions/runs/52311496004) |
| P229 | 正式網站與本機一致性驗收 | 通過 | 上一輪已確認 Pages、GitHub master 及本機提交一致。 | [PR #42](https://github.com/Lily09-project/EchoVillage/pull/42) 與 [部署](https://github.com/Lily09-project/EchoVillage/actions/runs/52311496004) |
