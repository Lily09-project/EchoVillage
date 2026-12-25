'use strict'
const Kin=(()=>{
 // All companions are adults. The order is a stable save-file index.
 const cast=[
  '禾澄 27 花農 花市收攤後總多一束白花。 追著花粉走 樹下找到舊信封 曾有人在那裡等船 花田添了一條通往碼頭的路',
  '久洋 31 船匠 船底有一行歪歪扭扭的字。 抄下那行字 原來是祖父的筆跡 老船留給了沒見過海的人 第一次出海的孩子坐滿甲板',
  '岑光 29 霧燈員 霧中有一盞燈總是慢半拍。 核對值班表 孤島的守望者已經退休 他每天仍從窗邊點起舊燈 新航標保留了那半拍的等待',
  '夏礁 33 水手 繩結裡藏著紅色魚線。 跟著浮標找 去年沉下去的漁網又浮了上來 網裡卡著海龜的舊標籤 港邊設了廢網回收架',
  '森雨 25 育苗師 樹苗朝沒有陽光的方向生長。 把盆栽搬開 木板後漏進一道細光 密林中有一片被忘記的苗圃 林道再度飄來松香',
  '樹寧 36 雕刻師 半成品木鳥少了一片翅膀。 撿一段漂流木 木紋剛好接上裂縫 木鳥曾經掛在渡船上 風響時鳥群跟著回港',
  '沫羽 28 潛水教練 潛水日誌裡有一頁只有藍色。 比對水深 那天看見沉船旁的魚群 她怕公開地點會帶來干擾 我們用畫展替海灣留下安靜',
  '青岩 32 礁岸醫師 退潮後礁石露出白色傷痕。 記下潮位 船隻經常在此拋錨 淡季適合搭建浮動繫泊點 別的船也開始沿用',
  '紙音 26 裁縫 鳶尾上的補丁來自不同島嶼。 尋找布料主人 每個人都記得同一場暴風雨 碎布曾綁住一面破帆 風箏帶著十二個人的名字起飛',
  '季行 34 測風員 風向袋在無風時仍在擺動。 沿草坡下去 山腳有一道暖流 那裡適合學習滑翔 新手有了安全的起點',
  '鳴川 30 調音師 鐘聲有一道短促的尾音。 記下間隔 另一口小鐘沉在水中 是一座學校留下的下課鈴 鐘樓每天多響一回',
  '藍璧 39 考古員 牆上刻滿不同高度的線。 對照潮水 線旁寫著小名 原來是家人記下的身高 細小的刻痕被完整保留',
  '白露 28 鹽工 雨後鹽田裡有星光。 遮住手燈 小生物藏在排水溝 它們隨大潮來到這裡 鹽田留下了一道通海的渠',
  '汀墨 35 製圖師 港圖漏畫了一座橋。 拿舊圖比對 橋只在冬天搭起來 是鹽工省下腳程的捷徑 新圖有了季節圖例',
  '赤舟 24 信差 一張票蓋了兩次章。 循日期查起 兩個乘客用同一個名字 他們曾約定輪流返鄉 車站設了團聚接待處',
  '辛桐 40 廚師 一本食譜的最後一頁被油漬遮住。 尋找香料商 香味來自霧笛礁的野薑 食譜寫給暈船的旅客 清湯重新端上了船',
  '栗秋 26 昆蟲學者 林子裡聽不見去年那種蟬。 到高處聽 牠們移到較涼的坡面 砍伐讓地面太熱 山坡種下新的遮蔭樹',
  '琉安 29 修復師 琥珀裡的泡泡排成圓圈。 借一面放大鏡 氣泡旁有一截蘆葦 這片林子曾經是濕地 展館多了一幅古湖圖',
  '音瀾 31 錄音師 半夜的錄音裡有孩子在唱歌。 慢速重播 那是鯨魚模仿港口汽笛 牠從小聽著舊渡輪長大 夜航改用低音短笛',
  '遠星 37 舵手 夜航時海面亮起一條銀線。 關掉船頭燈 發光生物追著船尾的浪花 此處是牠們的繁殖區 每年留下三夜無船的海',
  '冬晴 27 天文員 新星出現的位置離地平線太近。 轉動望遠鏡 圓頂玻璃映出山下的燈 那盞燈在為登山者引路 觀星臺換上遮光罩',
  '雪棠 32 嚮導 一雙雪鞋被留在山口。 查看鞋底 鞋釘磨得只剩一半 老嚮導走完了最後一趟路 木屋的牆上掛起他的足跡',
  '沐言 30 校對員 封存的信件都少了一個字。 對照複寫紙 空白處曾是寄件人的姓 他們想讓謝意不帶人情債 公告欄改留一角匿名留言',
  '書嶼 38 館員 舊信箱每週收到一張空白明信片。 迎光細看 紙上壓著手繪的海圖 沒有墨水的記號能靠手指閱讀 港口終於有了觸摸地圖'
 ].map(line=>line.split(' '))
 const start=()=>({friends:cast.map(()=>[]),partner:-1,wedding:0,travel:[]})
 const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
 function valid(d,day){
  if(!d||Object.keys(d).length!==4||!integer(d.partner,-1,23)||!integer(d.wedding,0,day)||
    !Array.isArray(d.friends)||d.friends.length!==24||!Array.isArray(d.travel)||d.travel.length>12)return false
  if(!d.friends.every(row=>Array.isArray(row)&&row.length<=5&&row.every((n,i)=>integer(n,1,day)&&(!i||n>row[i-1]))))return false
  if(d.partner<0)return !d.wedding&&!d.travel.length
  const row=d.friends[d.partner]
  return row.length===5&&(!d.wedding||d.wedding>row[4])&&(!d.travel.length||d.wedding>0)&&
   d.travel.every((x,i)=>Array.isArray(x)&&x.length===2&&integer(x[0],0,11)&&integer(x[1],d.wedding,day)&&
    (!i||x[1]>d.travel[i-1][1]))&&new Set(d.travel.map(x=>x[0])).size===d.travel.length
 }
 function act(old,day,op,i){
  if(!valid(old,day)||!integer(i,0,23))return null
  const d=structuredClone(old)
  if(op==='talk')d.friends[i].push(day)
  else if(op==='date'&&d.partner<0)d.partner=i
  else if(op==='marry'&&i===d.partner&&!d.wedding)d.wedding=day
  else if(op==='travel'&&d.wedding)d.travel.push([i,day])
  else return null
  return valid(d,day)?d:null
 }
 function save(op,i,again){
  const prev=arch.kin
  const next=act(prev,s.day,op,i)
  if(next){
   arch.kin=next
   if(commitVoyage()){chime();return again()}
   arch.kin=prev
  }
  panel('這次沒有變更','請確認日期與儲存空間。',[['返回名冊',open]])
 }
 function resident(i){
  const d=arch.kin,[name,age,job,...story]=cast[i],row=d.friends[i],island=i>>1
  const ready=row.length<5&&row.at(-1)!==s.day
  const body=[Arch.islands[island]+' · '+age+' 歲 · '+job,
    ...row.map((n,j)=>'第 '+n+' 日　'+story[j]),
    ready?'今天一起走走吧。':row.length<5?'明天再來找我。':'我們終於把這件事做完了。',
    arch.journey.log.some(r=>r[0]===island&&!r[1])?'謝謝你把失物交還給島上的人。':'',
    d.partner===i?(d.wedding?'婚禮紀念日　第 '+d.wedding+' 天':'正在交往'):'']
  const options=[]
  const go=()=>resident(i)
  if(ready)options.push([row.length===1?story[1]:'一起散步',()=>save('talk',i,go)])
  if(Heir.family(arch,i))body.push('一家人，永遠都是。')
  else if(row.length===5&&d.partner<0)options.push(['告白並成為伴侶',()=>panel('海邊的約定','本存檔只能選一位伴侶。你也可以維持好友關係。',[['確定交往',()=>save('date',i,go)],['繼續做朋友',go]])])
  if(i===d.partner&&!d.wedding&&row[4]<s.day)options.push(['舉行婚禮',()=>save('marry',i,go)])
  if(i===d.partner&&d.wedding){
   body.push('旅行足跡　'+(d.travel.map(([k])=>Arch.islands[k]).join('、')||'尚無'))
   if(d.travel.at(-1)?.[1]!==s.day)for(let k=0;k<12;k++)
    if((!k||Arch.has(arch,k))&&!d.travel.some(x=>x[0]===k))
     options.push(['同行 · '+Arch.islands[k],()=>save('travel',k,()=>Almanac.walk(k))])
  }
  panel(name+'　'+row.length+'/5',body.filter(Boolean).join('\n'),[...options,['名冊',()=>open(Math.floor(i/6))]])
 }
 function open(page=0){
  panel('群島鄰居　'+(page+1)+'/4','每天可和每人散步一次。五次後可選擇維持好友或交往。',[
   ...cast.slice(page*6,page*6+6).map(([name],j)=>{
    const i=page*6+j
    return [name+' · '+Arch.islands[i>>1]+' '+arch.kin.friends[i].length+'/5',()=>resident(i)]
   }),['上一頁',()=>open((page+3)%4)],['下一頁',()=>open((page+1)%4)],['原有居民與歲時',Tales.open]])
 }
 return {start,valid,act,cast,resident,open}
})()
if(typeof module!=='undefined')module.exports=Kin
