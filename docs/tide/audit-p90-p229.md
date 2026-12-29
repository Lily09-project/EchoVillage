# P90–P229 逐項驗收

驗收遊戲版本為 `b7a297a8b096d6adb1535ae28097a0a19f445141`。完整回歸通過 32 項，擴充測試 279 項、Godot 測試 137 項。
另跑工具列拖曳、新手引導、商會交易與工坊補驗。

原企劃 140 項逐一審閱。通過 **75** 項，部分驗證 **63** 項，證據不足 **2** 項。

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
| P90 | 像素美術統一（統一人物、建築、物品、地形比例與色盤） | 部分 | 港區角色、屋門和建物比例目視抽驗。全素材色盤未量測。 | `opening-light.log` |
| P91 | 地形重製（草地、泥土、石板、沙灘自然銜接） | 部分 | 抽查港區可走地形與岸線交界，僅覆蓋目前港區樣本。 | `opening-light.log`、[harbor:22](../../Tide/harbor.test.cjs#L22) |
| P92 | 動態海洋（波浪、泡沫、水面反光、潮汐） | 部分 | 水陸交界和潮邊遮罩可驗證，水面、反射和泡沫抽驗。未量測潮位與全部岸線的連動。 | [breeze:25](../../Tide/breeze.test.cjs#L25)、`opening-light.log` |
| P93 | 植物動畫（樹葉搖動、花草擺動、落葉） | 部分 | 草木在有風與減少動態時的繪製探針通過。未逐種核對落葉及植物。 | `opening-light.log`、[breeze:9](../../Tide/breeze.test.cjs#L9) |
| P94 | 動態光影（房屋陰影、樹影、夕陽與路燈） | 通過 | 低角度陽光改變投影方向，夜間取消日影，開場畫格核對暮色與燈光。 | [breeze:42](../../Tide/breeze.test.cjs#L42)、`opening-light.log` |
| P95 | 天氣特效（雨、雪、霧、雷雨、彩虹） | 通過 | 雨雪霧、雷雨與彩虹的場景及減少動態分支有斷言。 | [breeze:9](../../Tide/breeze.test.cjs#L9)、[breeze:17](../../Tide/breeze.test.cjs#L17)、[breeze:59](../../Tide/breeze.test.cjs#L59)、`opening-light.log` |
| P96 | 四季場景（春櫻、夏綠、秋楓、冬雪） | 通過 | 春夏秋冬交界存檔重載，保留四季畫面。 | `year.log` |
| P97 | 角色動畫（八方向移動、奔跑、坐下、工作） | 部分 | 奔跑、坐下、工作和移動已驗證，未擷取八方向各姿勢。 | `opening-motion.log`、[motion:6](../../Tide/motion.test.cjs#L6) |
| P98 | 建築細節（煙囪、窗燈、招牌、開關門動畫） | 通過 | 屋門及煙囪分開隨接近、風向變化，場景有窗燈及招牌。 | [breeze:48](../../Tide/breeze.test.cjs#L48)、`opening-light.log` |
| P99 | 環境生態（蝴蝶、螢火蟲、海鷗、松鼠、魚群） | 部分 | 港區環境動物抽驗，未逐一驗證五種動物含魚群的行為和出現條件。 | `opening-light.log` |
| P100 | 主畫面 HUD 重製（精簡資訊、透明背景、情境式顯示） | 通過 | 主畫面 HUD、按鈕及情境提示在 18 種尺寸與不同字級、左右手配置有界線和重疊斷言。 | `opening-layout.log` |
| P101 | 快捷工具列（10 格工具、數字鍵、拖曳切換） | 通過 | 十格工具可拖曳，重開保留排序，數字鍵 5 仍開啟對應背包。 | [補驗 工具列與新手引導](../../quality/p90_audit/browser.py) |
| P102 | 背包重製（圖示化、分類、排序、搜尋、收藏） | 通過 | 背包來源、排序、分類、搜尋、最愛及交易界線。 | [satchel:10](../../Tide/satchel.test.cjs#L10)、[satchel:26](../../Tide/satchel.test.cjs#L26)、`opening-scenes.log` |
| P103 | 收納箱進階（多個箱子、命名、分類、自動整理） | 部分 | 命名分類、共用容量、庫存一致及批次存放最愛保護通過；未覆蓋依品類自動分箱。 | [reserve:78](../../Tide/reserve.test.cjs#L78)、`reserve.log` |
| P104 | 世界地圖（縮放、標記、店鋪時間、居民位置） | 部分 | 地圖找人及標記、開關地圖通過；全部商店營業時間標註未覆蓋。 | `opening-tide9.log` |
| P105 | 任務追蹤（小地圖導航、材料需求、進度提示） | 部分 | 教學提供導航及進度提示；未確認材料清單會隨世界路線同步。 | `opening-village.log` |
| P106 | 互動提示（靠近物件才顯示操作資訊） | 通過 | 引導移動到鄰近位置才出現可用互動，跨引擎驗證靠近驛站與 NPC。 | `harbor-engines.log`、`opening-village.log` |
| P107 | 手機介面（虛擬搖桿、快捷操作、單手模式） | 通過 | 三引擎手機模擬搖桿與觸控，另測左右手及快捷工具。 | `harbor-engines.log`、`opening-layout.log` |
| P108 | 無障礙（字體大小、對比、色彩提示、按鍵設定） | 部分 | 字級與改鍵和高對比等現有設定已測，遊戲中所有只用顏色區分的提示仍未逐頁驗證。 | [controls:11](../../Tide/controls.test.cjs#L11)、`opening-layout.log` |
| P109 | 新手體驗（分段教學、首次操作提示、自由跳過） | 通過 | 首日引導依玩家操作推進，可略過、重開仍略過，設定可重播。 | [補驗 工具列與新手引導](../../quality/p90_audit/browser.py) |
| P110 | 角色建立與外觀編輯器 | 部分 | 瀏覽器驗證試衣間、變更和回讀；新局的完整角色建立流程未驗證。 | `opening-fitting.log` |
| P111 | 40 種髮型與自由髮色 | 通過 | 40 髮型、自訂 RGB、舊穿搭碼及重新載入。 | [wardrobe:25](../../Tide/wardrobe.test.cjs#L25)、`opening-fitting.log` |
| P112 | 150 件服裝與配件 | 通過 | 150 件排除空款並核對可編碼的選擇，另拒絕超出範圍。 | [wardrobe:4](../../Tide/wardrobe.test.cjs#L4)、[wardrobe:72](../../Tide/wardrobe.test.cjs#L72) |
| P113 | 服裝套裝與穿搭收藏 | 通過 | 套裝可穿、儲存及移除，保存不會覆蓋原造型。 | [wardrobe:61](../../Tide/wardrobe.test.cjs#L61) |
| P114 | 表情、揮手、跳舞、坐下 | 部分 | 揮手、跳舞和坐下屬姿勢，姿勢與拍照流程已跑；獨立表情編輯未驗證。 | `opening-motion.log`、[motion:6](../../Tide/motion.test.cjs#L6) |
| P115 | 走路、奔跑、腳踏車 | 通過 | 港區步行與跑步、騎乘和停放腳踏車可操作。 | `opening-scenes.log`、`opening-motion.log`、`opening-tide9.log` |
| P116 | 騎馬與坐騎外觀 | 部分 | 小馬騎乘、移動和重載已跑。多款坐騎外觀與不同地圖一致性未驗證。 | `shores-e.log` |
| P117 | 工具操作動畫 | 通過 | 逐個工作姿勢有繪製資料，動作在正確時點命中，粒子有上限。 | [motion:6](../../Tide/motion.test.cjs#L6)、[motion:15](../../Tide/motion.test.cjs#L15) |
| P118 | 自拍與拍照模式 | 通過 | 拍照時可切換姿勢，瀏覽器實測下載。 | `opening-motion.log` |
| P119 | 稱號、個人名片、角色履歷 | 部分 | 稱號只可使用已領徽章，亦有名片入口和截圖；跨年履歷未覆蓋。 | [album:10](../../Tide/album.test.cjs#L10)、`opening-motion.log` |
| P120 | 室內外連續移動 | 部分 | 院內與室內的門可雙向通行，障礙及樓梯有測；港區到庭院仍由入口切換。 | [sanctuary:6](../../Tide/sanctuary.test.cjs#L6) |
| P121 | 自由家具擺放與旋轉 | 通過 | 放置、移動及撤銷家具，堵門和無所有權拒絕。 | [estate:18](../../Tide/estate.test.cjs#L18)、[estate:53](../../Tide/estate.test.cjs#L53) |
| P122 | 房屋擴建與樓層 | 通過 | 三層樓各有可達樓梯及獨立存檔。 | [estate:3](../../Tide/estate.test.cjs#L3) |
| P123 | 牆紙、地板、屋頂、外牆 | 通過 | 逐一操作牆紙、地板、屋頂、外牆，驗證變更互不干涉且重新載入後保留。 | [補驗 工坊與裝潢](../../quality/p90_audit/workshop.py) |
| P124 | 300 件家具收藏 | 通過 | 300 件家具能擁有、放置、收回且不產生複製。 | [fields:65](../../Tide/fields.test.cjs#L65) |
| P125 | 庭院、圍牆、道路、池塘 | 部分 | 院內道路、池塘、圍籬及出入口在通行測試可檢驗；未逐種實際編輯和重載。 | [sanctuary:6](../../Tide/sanctuary.test.cjs#L6)、[estate:42](../../Tide/estate.test.cjs#L42) |
| P126 | 功能型家具與工作台 | 通過 | 木工台實際製作、扣款並回到放置畫面，重載後保留已製作款式。 | [補驗 工坊與裝潢](../../quality/p90_audit/workshop.py) |
| P127 | 家具製作、染色、改造 | 通過 | 驗證家具製作、染色、改造及拒絕替換成未擁有的款式。狀態可序列化。 | [補驗 家園、農務與寵物](../../quality/p90_audit/home.cjs) |
| P128 | 房屋設計藍圖與復原 | 通過 | 藍圖保留擁有權與歷史，堵門或寫入失敗時復原。 | [estate:53](../../Tide/estate.test.cjs#L53)、[estate:80](../../Tide/estate.test.cjs#L80) |
| P129 | 居民拜訪及家庭聚會 | 部分 | 房客邀請和家庭聚會條件、同日拒絕重複、重載相容。尚缺各敘事分支的人工流程。 | [補驗 家園、農務與寵物](../../quality/p90_audit/home.cjs) |
| P130 | 100 位居民個人作息 | 通過 | 100 位居民有不重疊的可達站位，分時段、雨天與就寢作息有案例。 | [townsfolk:87](../../Tide/townsfolk.test.cjs#L87)、[townsfolk:96](../../Tide/townsfolk.test.cjs#L96)、[harbor:32](../../Tide/harbor.test.cjs#L32) |
| P131 | 個性、興趣、喜好與厭惡 | 部分 | 人物差異、喜好與送禮後的狀態有覆蓋。未對全部人物各項興趣與厭惡逐一證實。 | [townsfolk:39](../../Tide/townsfolk.test.cjs#L39)、`opening-town.log` |
| P132 | 居民需求與情緒 | 部分 | 需求會影響結果，協助有每日上限與成本；未驗證跨日情緒持續行為。 | [chronicle:103](../../Tide/chronicle.test.cjs#L103) |
| P133 | 個人長期記憶 | 部分 | 首次接觸、送禮與一次關係傳播有實測；多事件長期記憶和個別回應未確認。 | [townsfolk:6](../../Tide/townsfolk.test.cjs#L6) |
| P134 | 居民之間的友情與衝突 | 通過 | 好感每日一次、關係分歧和調解。 | [townsfolk:62](../../Tide/townsfolk.test.cjs#L62)、[townsfolk:67](../../Tide/townsfolk.test.cjs#L67) |
| P135 | 傳聞與消息傳播 | 部分 | 口信沿一條社交連結傳遞，見聞有過期保護。多跳未確認。 | [townsfolk:6](../../Tide/townsfolk.test.cjs#L6)、[arch:109](../../Tide/arch.test.cjs#L109) |
| P136 | 主動拜訪及邀約 | 部分 | 邀約及輪替來訪已測，未驗證自主到訪及玩家未赴約。 | [chronicle:20](../../Tide/chronicle.test.cjs#L20) |
| P137 | 居民工作、休假與消費 | 部分 | 居民各時段作息有案例，排班及店鋪結算通過；居民逐筆消費及休假未驗。 | [townsfolk:96](../../Tide/townsfolk.test.cjs#L96)、[enterprise:8](../../Tide/enterprise.test.cjs#L8) |
| P138 | 搬家、新住戶與家庭變化 | 部分 | 家庭搬遷、職業和新戶僅進入空房地，玩家家庭有額外測試；未驗證所有 NPC 家庭變化。 | [annals:17](../../Tide/annals.test.cjs#L17)、[annals:28](../../Tide/annals.test.cjs#L28) |
| P139 | 居民人生故事及年度回顧 | 部分 | 個人事件索引及年度紀錄能保留；逐年回顧完整因果未驗證。 | [chronicle:20](../../Tide/chronicle.test.cjs#L20)、[chronicle:165](../../Tide/chronicle.test.cjs#L165) |
| P140 | 土壤肥力及作物品質 | 部分 | 施肥上限為 100，第二次施肥遭拒。土壤疲勞與成長另見耕作測試。未逐一對帳所有品質公式。 | [補驗 家園、農務與寵物](../../quality/p90_audit/home.cjs) |
| P141 | 作物病蟲害與防治 | 通過 | 蟲害會讓作物停長。清除後恢復生長，二次清除遭拒。 | [補驗 家園、農務與寵物](../../quality/p90_audit/home.cjs) |
| P142 | 種子育種、稀有品種 | 通過 | 選育需要兩份作物且會提升種植品質。稀有粉種需要相鄰的紅白盛花，跨列相鄰遭拒。 | [enterprise:28](../../Tide/enterprise.test.cjs#L28)、[orchard:38](../../Tide/orchard.test.cjs#L38) |
| P143 | 溫室及全年種植 | 部分 | 跨季對照顯示溫室會補水、清蟲並使作物較露天繼續生長。未走完全年所有作物。 | [補驗 家園、農務與寵物](../../quality/p90_audit/home.cjs) |
| P144 | 自動灑水與灌溉 | 通過 | 水渠只在建成後灌溉，缺水天停止生長。 | [fields:10](../../Tide/fields.test.cjs#L10) |
| P145 | 畜牧繁殖與血統 | 部分 | 照料與配對繁殖能執行；原企劃的可追溯血統未驗證。 | [homestead:48](../../Tide/homestead.test.cjs#L48)、[enterprise:28](../../Tide/enterprise.test.cjs#L28) |
| P146 | 雞舍、牛棚、蜂箱及魚塭 | 通過 | 蜂箱、魚塭、雞舍、牛棚各跑 20 日，核對生產週期、重複操作拒絕與序列化。 | [補驗 商會規則](../../quality/p90_audit/economy.cjs) |
| P147 | 農產品加工設備 | 通過 | 未成熟不得取出，成熟可領，等待時間影響價格。 | [homestead:42](../../Tide/homestead.test.cjs#L42) |
| P148 | 農場助手與工作安排 | 通過 | 助手會扣除使用的庫存，依土壤執行並防止產物複製。 | [enterprise:28](../../Tide/enterprise.test.cjs#L28) |
| P149 | 農場評級及年度競賽 | 部分 | 秋收競賽及年度頒獎已驗證；未驗證全年農場評級。 | [chronicle:138](../../Tide/chronicle.test.cjs#L138)、[annals:4](../../Tide/annals.test.cjs#L4) |
| P150 | 區域供需與動態物價 | 部分 | 有季節、新聞和銷售時價格變化；獨立地區供需反饋仍未覆蓋。 | [townsfolk:71](../../Tide/townsfolk.test.cjs#L71) |
| P151 | 商品品質與品牌 | 通過 | 高品質原料扣除一件、提高品牌等級與報價。 | [補驗 商會規則](../../quality/p90_audit/economy.cjs) |
| P152 | 自由開設店鋪 | 通過 | 十種店鋪皆可開張、分別核對成本，拒絕重複開店和餘額不足。 | [補驗 商會規則](../../quality/p90_audit/economy.cjs) |
| P153 | 商品陳列與定價 | 通過 | 修改陳列數量與價格，拒絕超界，結算後核對收入與當日鎖價。 | [補驗 商會規則](../../quality/p90_audit/economy.cjs) |
| P154 | 顧客消費行為 | 部分 | 有估算客量與成交結算測試，未驗證具名居民逐筆購買行為。 | [enterprise:8](../../Tide/enterprise.test.cjs#L8) |
| P155 | 員工雇用與排班 | 通過 | 雇用、隔日排班、成交扣款並防重複。 | [enterprise:8](../../Tide/enterprise.test.cjs#L8) |
| P156 | 物流、倉庫與運輸 | 部分 | 運貨、改道、退款和重複到貨有驗證；仍缺各倉庫滿倉時的到貨對照。 | [arch:138](../../Tide/arch.test.cjs#L138)、[enterprise:8](../../Tide/enterprise.test.cjs#L8)、`reserve.log` |
| P157 | 商業合約與大型訂單 | 通過 | 大型訂單先保留貨品、交貨或取消退回且僅結算一次。 | [enterprise:50](../../Tide/enterprise.test.cjs#L50) |
| P158 | 財務報表與成本分析 | 部分 | 可驗已實作的商店成本與收入計算，分店與跨期報表未驗證。 | [enterprise:8](../../Tide/enterprise.test.cjs#L8) |
| P159 | 商會聲望及產業發展 | 部分 | 商會合約結算及政策投票有測；產業解鎖後的地圖變化未驗證。 | [enterprise:50](../../Tide/enterprise.test.cjs#L50)、[chronicle:37](../../Tide/chronicle.test.cjs#L37) |
| P160 | 自由駕船與海圖探索 | 部分 | 可移動、到達目的地並停於受控區，未證實全圖自由停泊及逐次探索紀錄。 | [expedition:16](../../Tide/expedition.test.cjs#L16) |
| P161 | 風向、洋流、浪高 | 部分 | 風向影響可達性，船與海況影響導航；浪高操船連動未獨立驗證。 | [expedition:107](../../Tide/expedition.test.cjs#L107)、[expedition:16](../../Tide/expedition.test.cjs#L16) |
| P162 | 船體、引擎、船帆與船艙改造 | 部分 | 換帆、船體與船員會影響航行；跨系統共用改造、引擎與船艙不全。 | `frontier.log`、[seafaring:25](../../Tide/seafaring.test.cjs#L25) |
| P163 | 船員技能及分工 | 部分 | 船員可雇用、佔用名額並影響航行；獨立分工與技能指派未覆蓋。 | [seafaring:25](../../Tide/seafaring.test.cjs#L25)、[expedition:16](../../Tide/expedition.test.cjs#L16) |
| P164 | 海上隨機事件與救援 | 部分 | 救援已通過，求救只可解一次；隨機遇險與各冷卻時段未覆蓋。 | [seafaring:41](../../Tide/seafaring.test.cjs#L41)、[expedition:29](../../Tide/expedition.test.cjs#L29) |
| P165 | 沉船、藏寶圖、海底洞穴 | 通過 | 救援、藏寶圖、海底洞窟和寶藏流程與入口限制作驗證。 | [expedition:29](../../Tide/expedition.test.cjs#L29)、[expedition:143](../../Tide/expedition.test.cjs#L143) |
| P166 | 深海潛水與氧氣管理 | 通過 | 失氧後回復且不得憑空領取獎勵，海底洞窟共用氧量。 | [expedition:50](../../Tide/expedition.test.cjs#L50)、[expedition:143](../../Tide/expedition.test.cjs#L143) |
| P167 | 神祕島與隱藏航線 | 部分 | 捷徑可解鎖，小島可走訪，島嶼只給一次獎；未覆蓋所有隱藏路線的回讀。 | [expedition:29](../../Tide/expedition.test.cjs#L29)、[isles:20](../../Tide/isles.test.cjs#L20) |
| P168 | 海洋生態及大型生物 | 部分 | 72 種海洋生物可在季節內出現，未驗證大型生物的棲地和遷移。 | [deep:13](../../Tide/deep.test.cjs#L13) |
| P169 | 遠洋探險與航海日誌 | 部分 | 遠洋區域及船隊航行留紀錄，逐次航程和區域地表仍未全部驗證。 | [seafaring:25](../../Tide/seafaring.test.cjs#L25)、`opening-tide9.log` |
| P170 | 多層礦坑重新設計 | 通過 | 200 層礦坑、10 座遺跡、重載及獎勵唯一性。 | `mine-run.log` |
| P171 | 隨機洞窟地形 | 部分 | 洞窟可達與分區有效性可驗證；未獨立驗證重入時的亂數地形差異。 | [expedition:82](../../Tide/expedition.test.cjs#L82) |
| P172 | 古代機關與解謎 | 通過 | 洞穴謎題的錯誤重試、和平解法與既有遺跡流程。 | [expedition:138](../../Tide/expedition.test.cjs#L138)、`mine-run.log` |
| P173 | 探險裝備與工具 | 部分 | 工坊、護具與探索挑戰會互動；未逐件確認礦燈、武器、護甲各項效果。 | [expedition:29](../../Tide/expedition.test.cjs#L29)、[expedition:115](../../Tide/expedition.test.cjs#L115) |
| P174 | 原創生物及友善精靈 | 部分 | 收集生物與夥伴的可達性已驗證；未驗證所有區域精靈與同行行為。 | [reef:5](../../Tide/reef.test.cjs#L5) |
| P175 | 可選擇的即時輕戰鬥 | 通過 | 守護者可即時挑戰或和平完成，兩法給等值獎勵。 | [expedition:82](../../Tide/expedition.test.cjs#L82) |
| P176 | 閃避、防禦、技能 | 通過 | 攻擊提示、閃避、防禦、冷卻與難度有斷言。 | [expedition:115](../../Tide/expedition.test.cjs#L115) |
| P177 | 大型守護生物挑戰 | 通過 | 六區守護者皆可完成，含錯誤後重試。 | [expedition:82](../../Tide/expedition.test.cjs#L82)、[expedition:138](../../Tide/expedition.test.cjs#L138) |
| P178 | 遺跡寶藏與稀有材料 | 通過 | 遺物、寶箱和礦石領取及拒絕重複發獎。 | `mine-run.log`、[expedition:100](../../Tide/expedition.test.cjs#L100) |
| P179 | 和平模式及探險難度 | 通過 | 和平及戰鬥等值通關，多難度與錯誤重試有規則驗證。 | [expedition:82](../../Tide/expedition.test.cjs#L82)、[expedition:115](../../Tide/expedition.test.cjs#L115)、[expedition:138](../../Tide/expedition.test.cjs#L138) |
| P180 | 多種類寵物 | 通過 | 30 種寵物逐一驗證費用、重複領養拒絕及序列化。 | [補驗 家園、農務與寵物](../../quality/p90_audit/home.cjs) |
| P181 | 寵物跟隨與互動動畫 | 證據不足 | 既有庭院跟隨程式可查，未取得跨區跟隨與各互動動畫對照。 | [sanctuary](../../Tide/sanctuary.js) |
| P182 | 訓練、技能及探險協助 | 部分 | 領養後可訓練且每日限一次；未確認多技能遠洋連動。 | [sanctuary:37](../../Tide/sanctuary.test.cjs#L37) |
| P183 | 水族箱與魚類展示 | 通過 | 需先發現魚種，放入水族箱後存讀保持一致。 | [sanctuary:47](../../Tide/sanctuary.test.cjs#L47)、`opening-tide9.log` |
| P184 | 昆蟲及蝴蝶收藏 | 通過 | 所有館藏索引含昆蟲及蝴蝶皆可由現有調查點取得。 | [sanctuary:63](../../Tide/sanctuary.test.cjs#L63) |
| P185 | 化石、礦石及考古 | 通過 | 化石、礦石和考古品可由調查取得，入館前須先收錄。 | [sanctuary:63](../../Tide/sanctuary.test.cjs#L63)、[sanctuary:47](../../Tide/sanctuary.test.cjs#L47) |
| P186 | 自由布置大型博物館 | 部分 | 可入館收藏，有館藏與展廳；未獨立走查四廳 540 格擺放及連通。 | [sanctuary:47](../../Tide/sanctuary.test.cjs#L47) |
| P187 | 攝影圖鑑與生態紀錄 | 部分 | 拍照收錄可操作；未逐一驗證現場影像、地點及時刻記錄。 | [sanctuary:47](../../Tide/sanctuary.test.cjs#L47)、`opening-tide9.log` |
| P188 | 稀有顏色及特殊個體 | 部分 | 館藏個體可取得並有訓練效果；未量化稀有顏色的觸發率。 | [sanctuary:63](../../Tide/sanctuary.test.cjs#L63)、[sanctuary:37](../../Tide/sanctuary.test.cjs#L37) |
| P189 | 收藏獎勵與永久展示 | 部分 | 展示與成就可驗證，尚未獨立驗證所有收藏分級獎勵的永久性。 | [sanctuary:47](../../Tide/sanctuary.test.cjs#L47)、[album:10](../../Tide/album.test.cjs#L10) |
| P190 | 第二部主線《消失的第十三座燈塔》 | 通過 | 第十三座燈塔劇情跨年解鎖、分歧及結局後續玩。 | [chronicle:49](../../Tide/chronicle.test.cjs#L49)、`opening-tide9.log` |
| P191 | 跨年度故事 | 通過 | 跨年劇情和進行中的存檔可回讀。 | [chronicle:49](../../Tide/chronicle.test.cjs#L49)、[chronicle:91](../../Tide/chronicle.test.cjs#L91) |
| P192 | 100 位居民專屬人生事件 | 部分 | 100 位居民的獨立記憶索引與隔日保留已驗證，個別分支後果未逐位跑。 | [chronicle:20](../../Tide/chronicle.test.cjs#L20) |
| P193 | 村莊發展與人口成長 | 通過 | 遷入家庭僅進空地，人口只按進度增加且保有紀錄。 | [annals:28](../../Tide/annals.test.cjs#L28) |
| P194 | 公共建設提案及投票 | 通過 | 可提交議會決策，每季一次及重複投票拒絕；瀏覽器逐一驗 20 組。 | [chronicle:37](../../Tide/chronicle.test.cjs#L37)、`journey.log` |
| P195 | 自然災害與災後重建 | 通過 | 暴風暫停運送，完成重建恢復，並有跨年界線。 | [chronicle:37](../../Tide/chronicle.test.cjs#L37)、[chronicle:156](../../Tide/chronicle.test.cjs#L156) |
| P196 | 港口產業發展路線 | 部分 | 議會決策及產業運送會生效；未覆蓋不同產業混合對全區居民與地圖的影響。 | `journey.log`、[chronicle:156](../../Tide/chronicle.test.cjs#L156) |
| P197 | 家族傳承深化 | 通過 | 三種家族傳承對配送、售價或投票有效果，換裝和資料完整性另有案例。 | [chronicle:145](../../Tide/chronicle.test.cjs#L145)、[wardrobe:13](../../Tide/wardrobe.test.cjs#L13) |
| P198 | 歷史年鑑與紀念館 | 通過 | 年代記錄有界限，年度回顧畫面可讀及播放。 | [chronicle:122](../../Tide/chronicle.test.cjs#L122)、[chronicle:165](../../Tide/chronicle.test.cjs#L165) |
| P199 | 多重世界結局及自由遊玩 | 部分 | 兩種祭典及燈塔分歧能續玩，未證實每個世界結局的全區差異。 | [chronicle:49](../../Tide/chronicle.test.cjs#L49)、`opening-village.log`、`opening-sea.log` |
| P200 | 每日隨機新聞與天氣預報 | 證據不足 | 既有新聞與天氣顯示可定位，缺逐日去重、隨機新聞和預報命中驗證。 | [news](../../Tide/news.js) |
| P201 | 每週特色市集 | 通過 | 週市集依遊戲日觸發，重複領獎受限。 | [chronicle:63](../../Tide/chronicle.test.cjs#L63) |
| P202 | 春季花卉展 | 通過 | 花卉展以花束品質計分並限制領獎。 | [chronicle:138](../../Tide/chronicle.test.cjs#L138)、[chronicle:63](../../Tide/chronicle.test.cjs#L63) |
| P203 | 夏季煙火及海灘派對 | 部分 | 夏季競賽有海灘及季節樣本。煙火與派對的完整流程未核對。 | [chronicle:63](../../Tide/chronicle.test.cjs#L63) |
| P204 | 秋季豐收競賽 | 通過 | 平衡收成的計分及防止重複得獎。 | [chronicle:138](../../Tide/chronicle.test.cjs#L138)、[chronicle:63](../../Tide/chronicle.test.cjs#L63) |
| P205 | 冬季雪雕及燈光節 | 部分 | 冬季拼燈及鏡像規則通過；雪雕與燈光節的全部分支未獨驗。 | [chronicle:138](../../Tide/chronicle.test.cjs#L138) |
| P206 | 居民生日與驚喜派對 | 通過 | 生日事件會出現且有每日獎勵上限；隔日屬性保留。 | [chronicle:20](../../Tide/chronicle.test.cjs#L20) |
| P207 | 桌遊、卡牌及酒館娛樂 | 部分 | 酒館有多回合遊戲及日獎限制，獨立桌遊類別仍未確認。 | [chronicle:63](../../Tide/chronicle.test.cjs#L63)、[arcade:23](../../Tide/arcade.test.cjs#L23) |
| P208 | 賽馬、划船及運動競賽 | 通過 | 賽馬、划船的回合、分數及只付一次。 | [chronicle:63](../../Tide/chronicle.test.cjs#L63) |
| P209 | 年度頒獎與回顧影片 | 通過 | 年度頒獎五獎與一次性款項、回顧影片可以播放。 | [annals:4](../../Tide/annals.test.cjs#L4)、[chronicle:165](../../Tide/chronicle.test.cjs#L165) |
| P210 | 地圖分區載入 | 通過 | 地圖分區在視野及閒置邊界建立，可見區塊不被提前淘汰。 | [harbor:126](../../Tide/harbor.test.cjs#L126) |
| P211 | 非可見物件停止渲染 | 部分 | 可見性檢查有程式依據，未量測離開視野的每類物件均停止繪製。 | `opening-light.log` |
| P212 | 像素圖集及素材快取 | 通過 | 圖集 93 項、53 個獨立畫面、邊界、重複鍵和重建一致。 | `harbor-atlas.log` |
| P213 | 大量居民分級模擬 | 部分 | 100 位居民可行走到停靠點，各時段與雨天有驗證，未量測遠近分級排程。 | [harbor:32](../../Tide/harbor.test.cjs#L32)、`opening-tide9.log` |
| P214 | 尋路演算法與碰撞優化 | 通過 | 所有可走格連通，碰撞不會穿水、樹、懸崖；40 條路線比對及延遲。 | [harbor:81](../../Tide/harbor.test.cjs#L81)、`browser.log` |
| P215 | 背景運算與工作分配 | 部分 | 瀏覽器閒置回呼預載已驗證，沒有工作執行緒或跨工作分配的證據。 | [harbor:126](../../Tide/harbor.test.cjs#L126) |
| P216 | 自動畫質調整 | 通過 | 自動畫質對短暫卡頓、背景暫停及持續掉幀有測試；省電和正常邏輯有瀏覽器斷言。 | [breeze:32](../../Tide/breeze.test.cjs#L32)、`opening-light.log` |
| P217 | 存檔格式升級與資料遷移 | 通過 | v14 遷移、跨瀏覽器匯入、過期覆寫拒絕。 | `transfer.log` |
| P218 | 離線遊玩及版本更新管理 | 部分 | 離線、過期修訂衝突與跨版本移轉有測；未驗證所有舊頁更新機制。 | `play.log`、`transfer.log` |
| P219 | 程式模組化與內容編輯工具 | 通過 | 港區編輯、拒絕非法位置、撤銷、下載、匯入及試玩。 | `harbor-editor.log` |
| P220 | 全模組單元測試 | 部分 | 規則與擴充測試通過，逐一核對的模組樣本可重現；未達全模組完整覆蓋。 | `expansion.log`、`rules.log` |
| P221 | 跨系統整合測試 | 通過 | 跨模組探索、住宅、貨運、議會與存檔路線。 | `journey.log` |
| P222 | 新玩家完整流程 E2E | 通過 | 新局兩個祭典結果，兩種送信分支、重載與續玩。 | `opening-village.log`、`opening-sea.log`、`opening-rescue.log`、`opening-deliver.log` |
| P223 | 存檔遷移及歷史版本回歸 | 通過 | 歷史檔匯入，原三槽保留，衝突與離線返房。 | `transfer.log` |
| P224 | 輸入、權限、依賴與資料安全 | 部分 | 依賴固定、輸入校驗和角色隔離的既有檢查。完整角色權限矩陣未驗證。 | `audit.log`、`rooms.log`、[enterprise:42](../../Tide/enterprise.test.cjs#L42) |
| P225 | 效能、記憶體及負載測試 | 部分 | 尋路、記憶體、30,000 次存讀及本機負載。未涵蓋全介面 P95 與實機。 | `browser.log`、`expansion.log` |
| P226 | 異常中斷與復原測試 | 通過 | 中斷重啟、毀損、配額不足、原文保存與復原。 | `recovery.log`、`archive-quota.log` |
| P227 | 多瀏覽器與多解析度測試 | 通過 | Edge、Firefox、WebKit 和 18 種視窗，含觸控模擬。 | `harbor-engines.log`、`opening-layout.log` |
| P228 | GitHub Actions、PR 與發布驗證 | 通過 | 上一輪 PR #42、必要 CI 及 Pages 發布已驗證。 | [PR #42](https://github.com/Lily09-project/EchoVillage/pull/42) 與 [部署](https://github.com/Lily09-project/EchoVillage/actions/runs/52311496004) |
| P229 | 正式網站與本機一致性驗收 | 通過 | 上一輪已確認 Pages、GitHub master 及本機提交一致。 | [PR #42](https://github.com/Lily09-project/EchoVillage/pull/42) 與 [部署](https://github.com/Lily09-project/EchoVillage/actions/runs/52311496004) |
