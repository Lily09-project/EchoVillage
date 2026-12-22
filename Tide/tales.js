'use strict'
const Tales=(()=>{

 // Resident order is part of the save format. Each letter has a clue and two possible legacies.
 const people=`小禾 麥田裡出現一排小腳印 草籽黏在稻草人的袖口 留出鳥田 編草巢 雲雀跟著犁頭走 屋簷下傳來幼鳥的叫聲
阿湊 夜裡有人借走小艇 槳上沾著救生圈的紅漆 組夜巡隊 借船給救援站 深夜有了第二班守望人 橙色小艇守在灣口
桑婆婆 長桌總有一碗湯放涼 桌腳靠著一支晚班的提燈 延後開飯 留一座小爐 夜班工趕上了第一碗 湯一直熱到天亮
溫岑 郵票上的島不在海圖上 退潮時露出了環形沙洲 畫退潮圖 印紀念封 沙洲有了自己的名字 沙印隨信寄向遠方
稻生 每逢滿潮鐘就啞了 鐘繩吸飽了海水 改用竹槌 改敲銅片 竹聲傳進霧裡 薄銅片隨浪聲共鳴
阿杭 松林裡的路標全朝著天 木牌背面長了樹瘤 移到石上 改掛布旗 石頭帶路直達山口 彩旗隨風翻飛
織夏 候診的孩子總盯著白牆 牆角畫著半隻小貓 補畫貓家族 做手偶戲 診所牆上多了七條尾巴 孩子搶著替貓配音
海青 礁湖的水突然發亮 水桶裡也有藍色的光 設觀察夜 記錄潮時 觀眾熄燈等到了藍海 潮表多了一行藍色小點
梨子 風箏尾端繫著一張考卷 背面寫著想學飛行 開紙翼課 畫風向圖 操場下了一場紙雨 孩子學會看旗起飛
冬柏 廚房每晚都少一塊麵糰 窗外小攤賣起拇指麵包 收小學徒 借出烤箱 學徒揉出了第一條長棍 巷口飄來不同的香味
墨叔 水閘旁有一行倒寫的詩 在水裡看剛好能讀 擦亮石碑 謄成明信片 旅人蹲在岸邊讀詩 遠方寄來了一首和詩
南星 末班船有位乘客從不上岸 票根畫滿了兩岸的輪廓 辦船上畫展 印渡口地圖 船艙變成小畫廊 候船的人攤開了畫紙
晴川 鹽池中央浮出一圈粉紅 羽毛落在鹽晶上 圈出鳥區 架遠鏡 水鳥在淺灘安了家 遊客終於看清腳環
谷雨 水渠夜裡會唱歌 石縫卡著一截空竹 接成水琴 引水灌田 渠畔傳來五個音階 菜田冒出了嫩芽
小嶼 包裹總在船上滾到同一角 船板的楔子鬆了 重鋪船板 分格裝貨 玻璃瓶平安抵達 每件貨都有自己的床
茉茉 病房窗邊疊著紙船 船底寫了家鄉的菜名 辦家鄉宴 寄食譜回家 飯桌說起了方言 家人寄來了一包香料
蕨生 林間木梯長出一串白菇 朽木下藏著金色甲蟲 保留觀察區 另搭繩梯 觀察簿填滿了蛻殼圖 繩梯繞開了朽木
棠棠 橋下的鞋子排得好整齊 小溪裡踩出一條石路 設洗腳池 鋪平踏石 溪畔多了串串笑聲 過溪終於不用脫鞋
禾音 鯨歌裡混進一段節拍 船底的鏈條跟著擺動 換軟繩 錄成合奏 水下又能聽見細小呼吸 港邊唱起了新歌
老湛 漁網裡只有七顆鈕扣 網底破了外套大的洞 開補網班 改做吊床 新手打出了牢靠的結 樹蔭下多了午睡的人
子夜 天文臺寄來一封空信 月光下浮現了星座 研製夜光墨 辦月下讀信會 信封在夜裡發著光 讀者相約下次滿月
鹿白 照片裡的山多了一個峰 玻璃窗映出身後的燈塔 收錄錯影 拍一張全景 相簿裡藏著小謎題 兩座山峰各歸原位
青瓦 電臺每天收到一聲早安 電波來自遠洋的漁船 輪流回話 播送家書 早班主播多了新夥伴 甲板響起熟悉的嗓音
文舟 展櫃裡的字跡漸漸消失 午後陽光直照信紙 裝百葉窗 展出摹本 斜陽在牆上畫出琴鍵 遊客能翻看整封信
芊芊 花店收到一百枝無名花 花束綁著畢業班的絲帶 送回校園 編成花環 教室飄滿香氣 畢業照裡人人戴花
石平 礁石上刻著一串數字 每個數字正好差一次潮汐 設潮尺 留下拓印 孩子學會讀水位 紙上留住了海的高度
木槿 松脂裡包著一片藍翅 同色的蝶停在溪邊 做標本 種蜜源花 展櫃多了一抹藍 春天飛來整群蝴蝶
小沫 岸邊漂來一隻玻璃鞋 鞋底刻著劇團的名字 送還劇團 借來展出 舞臺上的公主笑了 售票口擺起了道具展
雁回 山丘上找不到順風路 兩面旗正朝相反方向 設雙向風標 開滑翔課 旅人能預知亂流 學員滑過第一道坡
青磚 老牆縫隙長出小榕樹 根尖繞過一枚古錢 移植盆栽 修成樹牆 小樹搬進中庭 老牆有了綠色的冠
知鹽 鹽袋遇雨就滲出白線 針腳間距比米粒還大 教雙線縫 換成陶罐 學徒縫出了防潮袋 陶罐排滿了櫃臺
紅豆 帆布邊緣褪成粉色 布背留著一圈深紅 染成夕霞 補上圓日 遠航船披著晚霞 桅杆下升起紅日
松露 森林小徑散著一地栗子 松鼠忘了埋藏的地點 育苗分送 保留林地 小樹苗搬進村舍 栗樹悄悄成林
汐月 水面多出一輪小月亮 淺灘躺著一面銅鏡 擦亮照路 還給船長 小徑映著月色 船長又能整理鬍子
北辰 星空有一條筆直的暗線 望遠鏡上纏著蛛絲 另架觀測臺 送蜘蛛回林 新臺看得見更遠的星 林間結起一張銀網
小箋 郵袋裡多了半張車票 另一半貼在櫃臺背面 拼出舊線 徵集票根 旅人再次踏上古道 車站牆上貼滿回憶`.split('\n').map((line,i)=>{
  const [name,hint,clue,a,b,x,y]=line.split(' ')
  return {name,hint,clue,options:[a,b],endings:[x,y],island:i<24?(i<3?0:Math.floor(i/2)):i-24}
 })
 const festivals=`花船節 編花船 放紙舟
杏雨市 掛晴娃娃 收集雨水
春茶會 炒新茶 烤茶餅
風箏日 放長龍 牽雙燕
夜潛祭 尋夜光貝 拍珊瑚
海鹽日 曬鹽花 捏鹽雕
赤帆賽 掌舵 升帆
流星夜 畫星軌 守夜祈願
豐收宴 烤南瓜 蒸栗飯
月餅會 印兔紋 包豆沙
松林節 拾松果 編松冠
候鳥日 數雁群 搭棲架
冬燈會 點冰燈 掛風燈
暖湯節 熬魚湯 煮薑茶
雪人賽 堆雪鯨 雕雪屋
歲末郵會 寫賀卡 蓋年印`.split('\n').map(x=>x.split(' '))
 // Every district takes a turn hosting each of the ten incidents.
 const sites='老樹廣場 風車磨坊 學校 造船廠 浮動菜市 鐘樓 郵局 碼頭 紅屋 燈塔'.split(' ')
 const incidents=`屋頂漏雨 接水 補瓦
攤位缺人 幫忙收攤 聘請幫手
停電 點蠟燭 租發電機
貓咪走失 張貼啟事 廣播尋貓
午餐不足 分食 訂便當
遊客迷路 帶路 訂製路牌
雜草叢生 除草 鋪石板
舊椅斷腳 修椅子 買新椅
飲水用盡 搬水 設飲水臺
垃圾堆積 撿拾 添購回收桶`.split('\n').map(x=>x.split(' '))
 const events=sites.flatMap(site=>incidents.map(([problem,a,b])=>[site+'・'+problem,a,b]))
 const metrics=['熟悉','信任','默契','敬意','牽掛','互助']
 const start=()=>({letters:people.map(()=>[]),festivals:festivals.map(()=>null),events:events.map(()=>null)})
 const integer=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max
 const vector=(x,n)=>Array.isArray(x)&&x.length===n&&Object.keys(x).length===n
 const current=(kind,day)=>kind==='events'?(day-1)*37%100:Math.floor((day-1)/7)%16
 function valid(t,day=1e9){
  if(!t||!integer(day,1e9)||!day||Object.keys(t).length!==3)return false
  const pair=r=>vector(r,2)&&integer(r[0],day)&&r[0]>0&&integer(r[1],1)
  if(!vector(t.letters,36))return false
  for(const rows of t.letters){
   if(!Array.isArray(rows)||rows.length>5)return false
   let last=0
   for(const r of rows){
    if(!pair(r)||r[0]<=last)return false
    last=r[0]
   }
  }
  for(const [kind,size] of [['events',100],['festivals',16]]){
   if(!vector(t[kind],size))return false
   for(const [i,r] of t[kind].entries())if(r!==null&&(!pair(r)||current(kind,r[0])!==i))return false
  }
  return true
 }
 const catalog={events,festivals}
 const hosts=(kind,id)=>kind==='events'?id%36:(id*5+1)%36
 const neighbor=i=>people.findIndex((p,j)=>j!==i&&p.island===people[i].island)
 function relation(t,i){
  const scores=[0,0,0,0,0,0]
  t.letters[i].forEach(([,b],k)=>{
   scores[0]++
   scores[[[1,4],[2,3],[3,2],[4,5],[1,5]][k][b]]+=2
  })
  for(const [kind,items] of Object.entries(catalog)){
   items.forEach((_,id)=>{
    const r=t[kind][id]
    if(r&&hosts(kind,id)===i)scores[r[1]?5:2]+=2
   })
  }
  if(t.letters[neighbor(i)].length>=3)scores[1]++
  return scores
 }
 function schedule(i,day){
  const sky=(day*3+4)%7===3?'陣雨':''
  if(i<24)return [0,1,2].map(k=> (typeof module==='undefined'?Arch:require('./arch.js')).schedule(i,k,sky))
  const job='花店 礁岸 林場 沙灘 山坡 老牆 鹽倉 帆坊 栗林 淺灘 星臺 郵站'.split(' ')[i-24]
  return sky?['候船室','工坊','食堂']:[job,day%2?'市集':'廣場','碼頭']
 }
 function chapter(t,i,k){
  const p=people[i],rows=t.letters[i],friend=people[neighbor(i)].name
  const branch=rows[2]?.[1]||0
  return [
   [p.hint,'一起去看','聽完來信'],
   [(rows[0]?.[1]?'信裡夾著一張照片':'沿路找到了線索')+'，'+p.clue,'畫下線索','請教'+friend],
   [(rows[1]?.[1]?friend+'也來了':'攤開手繪圖')+'。為了「'+p.hint+'」，該怎麼做？',...p.options],
   ['已決定「'+p.options[branch]+'」。還差最後的一點人手。','親自幫忙','贊助材料'],
   [p.endings[branch]+'。'+(rows[3]?.[1]?'你的資助幫了大忙':'還記得一起忙到天黑嗎')+'？','收下謝禮','分享給'+friend]
  ][k]
 }
 function quote(t,kind,id,b){
  if(kind==='letters'){
   const k=t.letters[id].length
   if(k===3&&b)return -4
   if(k===4&&!b)return 6+relation(t,id)[5]
   return 0
  }
  if(b)return kind==='events'?-3:-5
  return (kind==='events'?2:5)+relation(t,hosts(kind,id))[1]
 }
 // A slot keeps its latest occurrence. Annual festivals can only be played once per week.
 function available(t,kind,id,day){
  if(kind==='letters'){
   const rows=t.letters[id]
   return rows.length<5&&(!rows.length||rows.at(-1)[0]<day)
  }
  const r=t[kind][id]
  return current(kind,day)===id&&(!r||(kind==='events'?r[0]<day:day-r[0]>6))
 }
 function play(d,day,kind,id,b){
  const t=d.tales,limit=kind==='letters'?36:kind==='events'?100:kind==='festivals'?16:0
  if(!integer(id,limit-1)||!integer(b,1)||!valid(t,day)||!available(t,kind,id,day))return false
  const coins=d.home.coins+quote(t,kind,id,b)
  if(!integer(coins,1e12))return false
  if(kind==='letters')t.letters[id].push([day,b])
  else t[kind][id]=[day,b]
  d.home.coins=coins
  return true
 }
 function buttons(kind,id,options,back){
  const t=arch.tales,day=s.day
  return options.map((label,b)=>{
   const price=quote(t,kind,id,b)
   return [label+(price?'　'+(price>0?'+':'')+price+' 貝幣':''),()=>{
    const coins=arch.home.coins,prev=structuredClone(t)
    if(day!==s.day||t!==arch.tales||!play(arch,day,kind,id,b))
     return panel('未完成','請檢查貝幣餘額與日期。',[['返回',back]],'')
    if(!commitVoyage()){
     arch.tales=prev
     arch.home.coins=coins
     return panel('儲存失敗','已復原這次選擇與貝幣。',[['返回',back]],'')
    }
    back()
   }]
  })
 }
 function resident(i){
  const t=arch.tales,rows=t.letters[i],j=neighbor(i),other=t.letters[j]
  const times=schedule(i,s.day),period=shift()
  const news=other.length>=3?'聽說'+people[j].name+'打算「'+people[j].options[other[2][1]]+'」，我也更信任你了。':'鄰居　'+people[j].name
  const scores=relation(t,i)
  const lines=[Arch.islands[people[i].island]+'　'+times.map((x,k)=>(period===k?'●':'')+['晨','午','晚'][k]+x).join('　'),
   metrics.map((x,k)=>x+scores[k]).join(' '),news,'貝幣 '+arch.home.coins,'']
  for(const [k,[when,b]] of rows.entries()){
   const r=chapter(t,i,k)
   lines.push('第 '+when+' 天　'+r[0]+' → '+r[b+1])
  }
  let actions=[]
  if(available(t,'letters',i,s.day)){
   const [line,...options]=chapter(t,i,rows.length)
   lines.push('✉ '+line)
   actions=buttons('letters',i,options,()=>resident(i))
  }else lines.push(rows.length===5?'完結　'+people[i].endings[rows[2][1]]:'明天再來收信。')
  panel(people[i].name+'　'+rows.length+'/5',lines.join('\n'),[...actions,['拜訪'+people[j].name,()=>resident(j)],['居民名冊',()=>directory(Math.floor(i/6))],['歲時記',open]])
 }
 function directory(page){
  const actions=people.slice(page*6,page*6+6).map(({name,island},k)=>{
   const i=page*6+k
   return [name+'　'+Arch.islands[island]+'　'+arch.tales.letters[i].length+'/5',()=>resident(i)]
  })
  panel('居民名冊　'+(page+1)+'/6','每人每天可回一封信。鄰居的決定會提高信任，增加活動酬金。',[...actions,
   ['上一頁',()=>directory((page+5)%6)],['下一頁',()=>directory((page+1)%6)],['歲時記',open]])
 }
 function occasion(kind){
  const id=current(kind,s.day),t=arch.tales,[title,...options]=catalog[kind][id],r=t[kind][id],i=hosts(kind,id)
  const ready=available(t,kind,id,s.day)
  const body=[people[i].name+' 主持　貝幣 '+arch.home.coins,kind==='events'?'每日一件村務':'本週限定，每年再會',
   '第一項增加默契，第二項增加互助。互助會提高故事謝禮。',r?'第 '+r[0]+' 天　'+options[r[1]]:'',ready?'請選擇做法':'已參加'].join('\n')
  panel(title,body,[...ready?buttons(kind,id,options,()=>occasion(kind)):[],['寫信給'+people[i].name,()=>resident(i)],['歲時記',open]])
 }
 function record(kind){
  const lines=arch.tales[kind].flatMap((r,i)=>r?[[r[0],catalog[kind][i][0],catalog[kind][i][r[1]+1]]]:[])
  panel('歲時記錄　'+lines.length+'/'+catalog[kind].length,lines.sort((a,b)=>b[0]-a[0]).map(([day,title,opt])=>'第 '+day+' 天　'+title+'　'+opt).join('\n')||'還沒有參加紀錄。',[['歲時記',open]])
 }
 function open(){
  const count=arch.tales.letters.reduce((n,r)=>n+r.length,0)
  panel('居民與歲時','第 '+s.day+' 天　貝幣 '+arch.home.coins+'\n村務每天更換，節慶每七天輪替。紀錄保留各活動最近一次的選擇。',[
   ['居民名冊　'+count+'/180',()=>directory(0)],
   ['今日村務　'+events[current('events',s.day)][0],()=>occasion('events')],
   ['本週節慶　'+festivals[current('festivals',s.day)][0],()=>occasion('festivals')],
   ['村務記錄',()=>record('events')],['節慶記錄',()=>record('festivals')],['島嶼生活',()=>Almanac.open()]])
 }
 return {start,valid,open,resident,people,events,festivals,current,chapter,relation,play,schedule}
})()
if(typeof module!=='undefined')module.exports=Tales
