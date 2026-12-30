'use strict'
// Only the current day's progress is needed. Schedule and finds are reproducible after reloading.
const DailyLife=(()=>{
 const labels=['照料潮燈田地','釣起一條銀魚','到柴堆取木','和鎮上居民聊天','到沙灘拾物']
 const codes=['farm','fish','wood','talk','beach']
 const treasures=[
  {name:'彩紋貝殼',message:'日光下看得見三道淡粉色的紋。',coins:3},
  {name:'漂流瓶',message:'瓶裡寫著：「看到雙帆船時，記得替我向港口招手。」',coins:1},
  {name:'沖上岸的小寶箱',message:'木盒的銅扣鬆了，裡面還有幾枚貝幣。',coins:8}
 ]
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
 function collect(a,s,id){
  const d=today(a,s.day)
  if(s.end!==-1||!int(id,treasures.length-1)||d.finds&1<<id||!credit(a,treasures[id].coins))return false
  a.dailyLife={...d,finds:d.finds|1<<id}
  track(a,s,'beach')
  return true
 }
 // One different type at each of three reachable stretches of sand.
 const site=(day,band,length)=>hash(day,139+band*13)%length
 const treasure=(day,band)=>(band+hash(day,517)%3)%3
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
  sh.el(group,'p','今日拾物 '+treasures.filter((_,i)=>d.finds&1<<i).length+' / 3','daily-summary')
 }
 return {start,valid,today,goals,track,claim,who,giftDay,giftCoins,available,greet,collect,site,treasure,treasures,diary}
})()
if(typeof module!=='undefined')module.exports=DailyLife
