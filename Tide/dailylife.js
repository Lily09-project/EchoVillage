'use strict'
// Only the current day's progress is needed. Schedule and finds are reproducible after reloading.
const DailyLife=(()=>{
 const labels=['照料潮燈田地','釣起一條銀魚','到柴堆取木','和鎮上居民聊天','到沙灘拾物']
 const codes=['farm','fish','wood','talk','beach']
 const treasures=[
  {name:'彩紋貝殼',message:'日光下看得見三道淡粉色的紋。',coins:3},
  {name:'漂流瓶',coins:1},
  {name:'沖上岸的小寶箱',message:'木盒的銅扣鬆了，裡面還有幾枚貝幣。',coins:8}
 ]
 const bottleId=1
 const stamps=[
  ['燈塔','#ac4a39','..###../.#####./..#.#../..###../..###../.#####./.#####.'],
  ['船帆','#25636e','...#.../...##../...###./...####/...#.../#######/.#####.'],
  ['貝殼','#894568','.#.#.#./######./#######/.#####./..###../...#.../..###..']
 ]
 const letters=[
  ['岸邊的塔頂會亮起來，替夜裡還沒回家的人照路。',0,'看守塔的人把窗臺讓給一隻燕子。最近夜裡有兩盞燈，一盞給船，另一盞給牠。'],
  ['風一來，它就在船桅上張開。',1,'裁縫在新帆背面縫了一個小口袋。裡頭有一張回港的航線圖，給第一次掌舵的人。'],
  ['退潮後可以撿到它。把它貼在耳邊，聽起來像海。',2,'妹妹說她在貝殼裡聽到兩個人聊天。我湊近一聽，原來是她自己在小聲學海浪。'],
  ['它的光從高處轉過海面，船家抬頭就知道港口在哪裡。',0,'我把每天第一束燈光留給外海。等到它照回自己的窗子，才想起水壺還沒關。'],
  ['水手會在沒風時把它收起，遇到順風時再升上桅杆。',1,'今天風很輕，連補帆用的線都收得比船快。大家索性停下來，在甲板上分了一塊麵包。'],
  ['住過的小生物離開後，浪把空殼送上岸。',2,'今年撿到第一枚有缺角的貝殼。我把它留在桌上，剛好能托住寫給你的筆。']
 ]
 const letter=day=>letters[(day-1)%letters.length]
 const starts=[0,1,2,3,4]
 const start=()=>({day:0,progress:0,paid:0,finds:0,greeted:false})
 const int=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max
 const hash=(day,salt)=>{
  let n=Math.imul(day^salt,0x9e3779b1)
  n=Math.imul(n^(n>>>16),0x85ebca6b)
  return (n^(n>>>13))>>>0
 }
 function goals(day){
  const first=(day-1)%labels.length
  return starts.slice(first).concat(starts.slice(0,first)).slice(0,3)
 }
 const mask=day=>day?goals(day).reduce((bits,k)=>bits|1<<k,0):0
 function valid(d,day){
  return !!d&&Object.keys(d).length===5&&int(d.day,day)&&int(d.progress,31)&&
   (d.progress&~mask(d.day))===0&&int(d.paid,31)&&(d.paid&~d.progress)===0&&
   int(d.finds,7)&&typeof d.greeted==='boolean'&&
   (!!d.day||!d.finds&&!d.greeted)&&
   (!(mask(d.day)&16)||Boolean(d.progress&16)===Boolean(d.finds))
 }
 const today=(a,day)=>a.dailyLife?.day===day?a.dailyLife:{...start(),day}
 function track(a,s,code){
  const id=codes.indexOf(code),d=today(a,s.day)
  if(s.end!==-1||id<0||!(mask(s.day)&1<<id)||d.progress&1<<id)return false
  a.dailyLife={...d,progress:d.progress|1<<id}
  return true
 }
 const giftCoins=4
 const goalCoins=5
 function credit(a,coins){
  if(a.home.coins+coins>1e12)return false
  a.home={...a.home,coins:a.home.coins+coins}
  return true
 }
 function claim(a,s,id){
  const d=today(a,s.day)
  if(s.end!==-1||!int(id,labels.length-1)||!(d.progress&1<<id)||d.paid&1<<id||!credit(a,goalCoins))return false
  a.dailyLife={...d,paid:d.paid|1<<id}
  return true
 }
 const who=(day,count)=>hash(day,921)%count
 const giftDay=day=>day>=2&&day%3===2
 const available=(a,s,id,count)=>s.end===-1&&id===who(s.day,count)&&!today(a,s.day).greeted
 function greet(a,s,id,count){
  if(!available(a,s,id,count)||giftDay(s.day)&&!credit(a,giftCoins))return false
  a.dailyLife={...today(a,s.day),greeted:true}
  track(a,s,'talk')
  return true
 }
 function collect(a,s,id,stamp){
  const d=today(a,s.day)
  if(s.end!==-1||!int(id,treasures.length-1)||d.finds&1<<id||(id===bottleId&&stamp!==letter(s.day)[1])||!credit(a,treasures[id].coins))return false
  a.dailyLife={...d,finds:d.finds|1<<id}
  track(a,s,'beach')
  return true
 }
 // One different type at each of three reachable stretches of sand.
 const site=(day,band,length)=>hash(day,139+band*13)%length
 const treasure=(day,band)=>(band+hash(day,517)%3)%3
 function icon(sh,parent,id){
  const [,color,pixels]=stamps[id]
  sh.canvas(parent,16,16,()=>{
   pixels.split('/').forEach((row,y)=>[...row].forEach((pixel,x)=>{
    if(pixel==='#')box(x*2+1,y*2+1,2,2,color)
   }))
  })
 }
 function openLetter(){
  if(s.end!==-1)return
  const day=s.day,[clue,answer,text]=letter(day)
  return Sheet.open({id:'drift-letter',title:'潮線來信',paint(sh){
   if(day!==s.day){sh.el(sh.body,'p','潮水帶來了新信。');return}
   if(today(arch,day).finds&1<<bottleId){
    icon(sh,sh.row('drift-solved'),answer)
    sh.el(sh.body,'h3','瓶裡的信')
    sh.el(sh.body,'p',text,'say')
    return
   }
   sh.el(sh.body,'p','選出和瓶塞上這句話相配的印章。')
   sh.el(sh.body,'p',clue,'say')
   const row=sh.row('row drift-stamps')
   stamps.forEach(([label],id)=>{
    const button=sh.button(row,label,()=>{
     if(day!==s.day||s.end!==-1){sh.note('潮水帶來了新信。');return}
     if(id!==answer){sh.note('印章對不上，再讀讀瓶塞上的話。');return}
     if(sh.act(()=>collect(arch,s,bottleId,id),'讀到一封信，收到 '+treasures[bottleId].coins+' 貝幣。'))sh.dialog.querySelector('.shut')?.focus()
    })
    icon(sh,button,id)
   })
  }})
 }
 function diary(sh){
  const d=today(arch,s.day),group=sh.el(sh.body,'section','','daily-life')
  sh.el(group,'h3','每日小目標')
  for(const id of goals(s.day)){
   const done=Boolean(d.progress&1<<id),claimed=Boolean(d.paid&1<<id)
   const row=sh.el(group,'div','','daily-goal')
   sh.el(row,'span',labels[id])
   if(done&&!claimed)sh.button(row,'領取 '+goalCoins+' 貝幣',()=>sh.act(()=>claim(arch,s,id),'收到 '+goalCoins+' 貝幣。'),{cls:'daily-claim'})
   else sh.el(row,'small',claimed?'已領取':'待完成')
  }
  const row=sh.el(group,'div','','row daily-actions')
  const resident=who(s.day,Townsfolk.people.length)
  sh.button(row,'前往海灘拾物',()=>{sh.close();Harbor.findTreasure()},{off:d.finds===7})
  if(!d.greeted)sh.button(row,'找'+Townsfolk.people[resident].name+'聊聊',()=>{sh.close();Harbor.goTo('folk'+resident)})
  const finds=treasures.filter((_,i)=>d.finds&1<<i).length
  sh.el(group,'h3','今日拾物 '+finds+' / '+treasures.length,'daily-summary')
  const list=sh.el(group,'ul','','drift-list')
  const locations=Harbor.beachStops(arch,s)
  treasures.forEach((item,id)=>{
   const entry=sh.el(list,'li')
   sh.el(entry,'span',item.name)
   const found=Boolean(d.finds&1<<id)
   const location=locations.find(stop=>stop.id===id)
   sh.el(entry,'small',found?'已拾起':location?.area??'今日未出現')
   if(id===bottleId){
    if(found)sh.button(entry,'重讀今日來信',()=>{sh.close();openLetter()})
    else if(location)sh.button(entry,'追蹤漂流瓶',()=>{sh.close();Harbor.goTo('beach'+id,false)})
   }
  })
 }
 return {start,valid,today,goals,track,claim,who,giftDay,giftCoins,available,greet,collect,site,treasure,treasures,bottleId,openLetter,diary}
})()
if(typeof module!=='undefined')module.exports=DailyLife
