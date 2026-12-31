'use strict'
// Records use game days only. No elapsed real time, no server or clock dependency.
const IslandLife=(()=>{
 const zero=n=>Array(n).fill(0)
 const names=['小禾','阿湊','桑婆婆'], birthdays=[3,36,87]
 const untilBirthday=(t,i)=>(birthdays[i]+112-t%112)%112
 const rooms=['客廳','臥室','廚房','工作室']
 const paths=['松林小徑','退潮洞','螢光林','守燈人家']
 const crops='櫻蘿蔔 蜜瓜 楓薯 雪梨 星豆'.split(' ')
 const goods=[...crops,'雞蛋','羊奶','蔬菜派','熱奶湯','星豆糕']
 const wildlife='櫻鯛 夏鱸 楓鱒 雪鯉 霧燈魚 星斑鯊 鳳蝶 獨角仙 紅蜻蜓 霜蛾'.split(' ')
 const parties=['櫻花野餐','海灣煙火','豐收市集','雪人燈節']
 const season=t=>Math.floor((t-1)/28)%4,year=t=>Math.ceil(t/112)
 const sky=t=>(typeof module==='undefined'?Townsfolk:require('./townsfolk.js')).sky(t)
 const bit=(n,i)=>!!(n&1<<i),count=n=>n.toString(2).replaceAll('0','').length
 const num=(n,max=1e12)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 const vec=(v,n,m)=>Array.isArray(v)&&v.length===n&&v.every(k=>num(k,m))
 const start=()=>({
  scale:1,quiet:0,found:0,mark:0,bonds:zero(3),met:zero(3),last:zero(3),visitor:0,birth:zero(3),visit:0,
  rooms:1,decor:zero(8),design:zero(8),wall:0,floor:0,roof:0,light:1,
  farm:0,seeds:1,sown:0,crop:0,water:0,care:[0,0],stock:zero(10),grade:0,meal:0,
  rod:0,catchDay:0,bugDay:0,bag:zero(10),museum:0,
  shelf:0,price:5,shop:0,awning:0,sale:0,income:0,units:0,total:0,festival:0,guest:0,bridge:0,
  photos:[],ledger:[],title:0
 })
 const caps={scale:2,quiet:1,found:15,mark:3,visitor:2,rooms:4,wall:2,floor:2,roof:2,light:1,
  farm:15,seeds:9999,crop:4,grade:3,rod:1,museum:1023,shelf:10,price:30,shop:2,awning:2,
  income:90,units:3,total:1e12,bridge:3,title:4}
 const keys=Object.keys(start())
 const dates=['sown','water','meal','catchDay','bugDay','sale','festival','guest','visit']
 function layout(v,n){
  if(!vec(v,8,n*32))return false
  const occupied=v.filter(Boolean).map(x=>(x-1)>>1)
  return new Set(occupied).size===occupied.length
 }
 function valid(d,t){
  if(!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).length!==keys.length||!keys.every(k=>Object.hasOwn(d,k))||!Object.entries(caps).every(([k,m])=>num(d[k],k==='visit'?t:m))||
    !dates.every(k=>num(d[k],t))||!d.rooms||!d.price||!layout(d.decor,d.rooms)||!layout(d.design,d.rooms)||
    !vec(d.stock,10,99999)||!vec(d.bag,10,99999)||!vec(d.care,2,t)||!vec(d.bonds,3,1e10)||
    !vec(d.met,3,t)||!vec(d.birth,3,t)||!vec(d.last,3,3)||!d.met.every((v,i)=>!!v===!!d.last[i]&&!!v===!!d.bonds[i])||
    (d.water&&(!d.sown||d.water<d.sown))||(!d.sown&&d.crop)||d.income>d.total||!!d.sale!==!!d.units||
    !!d.units!==!!d.income||d.units>d.shop+1||d.income>d.units*30)return false
  if(d.visit&&!d.bonds[d.visitor]||!d.visit&&d.visitor||d.bridge>d.bonds.filter(Boolean).length||d.birth.some((v,i)=>v&&(v-1)%112+1!==birthdays[i])||
    d.care.some((v,i)=>v&&!bit(d.farm,i+2))||d.festival&&(d.festival-1)%28<21||
    d.shelf&&!d.stock[d.shelf-1])return false
  if(!Array.isArray(d.photos)||d.photos.length>12||!d.photos.every(p=>vec(p,14,Math.max(t,128))&&p[0]>0&&p[0]<=t&&p[1]<d.rooms&&p.slice(2,5).every(x=>x<3)&&p[5]<2&&layout(p.slice(6),d.rooms)))return false
  if(!Array.isArray(d.ledger)||d.ledger.length>10||!d.ledger.every((r,i)=>vec(r,5,1e12)&&r[0]>0&&r[0]<=year(t)&&(!i||d.ledger[i-1][0]<r[0])))return false
  return !d.title||titles(d)[d.title-1][1]
 }
 const titles=d=>[['尋路人',d.found===15],['自然館長',d.museum===1023],['金帆店長',d.total>=100],['港灣之友',d.bonds.every(x=>x>=3)]]
 const openPath=(s,i)=>i===1?(s.day+s.energy)%3===0:i!==2||s.energy<=1
 const solution=(t,i)=>[(i+t)%3,(i+t+2)%3,(i+t+1)%3]
 const guest=t=>((Math.imul(t,2654435761)>>>12)%3)
 const demand=(t,i,d)=>4+(t*7+i*3)%6+(i===season(t)?4:0)+d.shop+(d.bridge===3?2:0)
 const ready=d=>d.sown+(bit(d.farm,0)?1:2)
 const fish=(s,spot,bait)=>spot&&bait&&s.energy<=1?5:spot&&['海霧','陣雨'].includes(sky(s.day))?4:season(s.day)
 const target=(s,spot,bait)=>(s.day+spot*2+bait+s.energy)%5
 const goodsFor=[[0,5],[1,6],[4,5]]
 function annual(d,t){
  if(d.ledger.at(-1)?.[0]!==year(t)){
   d.ledger.push([year(t),0,0,0,0])
   if(d.ledger.length>10)d.ledger.shift()
  }
  return d.ledger.at(-1)
 }
 function act(a,s,op,i=0,j=0){
  if(s.end!==-1||!num(i,128)||!num(j,128))return false
  const d=structuredClone(a.life),t=s.day,q=season(t)
  let cash=a.home.coins,energy=s.energy
  const spend=n=>cash>=n&&(cash-=n,true)
  const row=annual(d,t)
  switch(op){
   case 'scale':d.scale=i;break
   case 'quiet':d.quiet^=1;break
   case 'mark':d.mark=i;break
   case 'treasure':
    if(i>3||bit(d.found,i)||!openPath(s,i)||j!==solution(t,i).reduce((n,v)=>n*3+v,0))return false
    d.found|=1<<i;cash+=12;d.seeds++;break
   case 'invite':
    if(i>2||j>2||d.met[i]===t||j===2&&!d.stock[7+i])return false
    if(j===2)d.stock[7+i]--
    d.bonds[i]+=j===2?3:j===i?2:1;d.met[i]=t;d.last[i]=j+1;row[3]++;break
   case 'birthday':
    if(i>2||d.birth[i]===t||untilBirthday(t,i)!==0)return false
    d.birth[i]=t;d.seeds+=2;break
   case 'visit':
    if(i>2||d.visit===t||!d.met[i]||d.met[i]>=t)return false
    d.visit=t;d.visitor=i;d.bonds[i]++;d.stock[5]++;row[3]++;break
   case 'expand':if(d.rooms===4||!spend(10*d.rooms))return false
    d.rooms++;break
   case 'place':if(i>=8||j>d.rooms*32)return false
    d.decor[i]=j;break
   case 'saveDesign':d.design=d.decor.slice();break
   case 'restore':d.decor=d.design.slice();break
   case 'floor':case 'wall':case 'roof':case 'light':d[op]=i;break
   case 'farm':
    if(i>3||bit(d.farm,i)||!spend([16,12,8,10][i]))return false
    d.farm|=1<<i;break
   case 'plant':
    if(d.sown||i>4||i!==q&&i!==4&&!bit(d.farm,0)||i===4&&!d.seeds)return false
    if(i===4)d.seeds--
    d.sown=t;d.crop=i;break
   case 'water':if(!d.sown||d.water===t)return false
    d.water=t;break
   case 'harvest':
    if(!d.sown||t<ready(d))return false
    d.grade=1+Number(!!d.water||bit(d.farm,1))+Number(d.crop===4)
    d.stock[d.crop]+=d.grade;row[1]+=d.grade
    if(d.grade>=2)d.seeds++
    d.sown=d.crop=d.water=0;break
   case 'care':
    if(i>1||!bit(d.farm,i+2)||d.care[i]===t)return false
    d.care[i]=t;d.stock[i+5]++;break
   case 'cook':{
    if(i>2)return false
    const [x,y]=goodsFor[i],k=i===2?x:d.stock[q]?q:[0,1,2,3].find(n=>d.stock[n])
    if(!d.stock[k]||!d.stock[y])return false
    d.stock[k]--;d.stock[y]--;d.stock[7+i]++;break
   }
   case 'eat':
    if(i>2||!d.stock[7+i]||energy>=6||d.meal===t)return false
    d.stock[7+i]--;energy=Math.min(6,energy+i+1);d.meal=t;break
   case 'rod':if(d.rod||!spend(12))return false
    d.rod=1;break
   case 'fish':{
    const spot=i>>1,bait=i%2
    if(i>3||j>4||d.catchDay===t||spot>d.rod||bait&&!d.stock[5]||target(s,spot,bait)!==j)return false
    if(bait)d.stock[5]--
    d.bag[fish(s,spot,bait)]++;d.catchDay=t;row[2]++;break
   }
   case 'net':
    if(d.bugDay===t||i!==(t+q)%5)return false
    d.bag[6+q]++;d.bugDay=t;row[2]++;break
   case 'give':
    if(i>9||!d.bag[i]||bit(d.museum,i))return false
    d.bag[i]--;d.museum|=1<<i;cash+=count(d.museum)%5?3:15;break
   case 'list':
    if(i>9||!j||j>30||!d.stock[i])return false
    d.shelf=i+1;d.price=j;break
   case 'sell':{
    const k=d.shelf-1
    if(!d.stock[k]||d.sale===t||d.price>demand(t,k,d))return false
    d.units=Math.min(d.stock[k],1+d.shop);d.stock[k]-=d.units
    d.sale=t;d.income=d.price*d.units;cash+=d.income;d.total+=d.income;row[4]+=d.income
    if(!d.stock[k])d.shelf=0
    break
   }
   case 'shop':if(d.shop===2||!spend(15*(1+d.shop)))return false
    d.shop++;break
   case 'awning':d.awning=i;break
   case 'party':
    if((t-1)%28<21||Math.ceil(d.festival/28)===Math.ceil(t/28)||i!==q)return false
    d.festival=t;d.stock[7+q%3]++;cash+=8;break
   case 'guest':
    if(d.guest===t||i!==guest(t))return false
    if(!i){if(!spend(2))return false;d.seeds+=2}
    else if(i===1)d.stock[5]++
    else cash+=3
    d.guest=t;break
   case 'build':
    if(d.bridge>=3||d.bonds.filter(Boolean).length<=d.bridge||!spend(6))return false
    d.bridge++;break
   case 'photo':
    if(i>=d.rooms)return false
    d.photos.push([t,i,d.wall,d.floor,d.roof,d.light,...d.decor])
    if(d.photos.length>12)d.photos.shift()
    break
   case 'title':d.title=i;break
   default:return false
  }
  if(d.shelf&&!d.stock[d.shelf-1])d.shelf=0
  if(!valid(d,t)||!num(cash,1e12))return false
  a.life=d;a.home={...a.home,coins:cash};s.energy=energy
  return true
 }
 return {untilBirthday,annual,start,valid,act,season,year,names,birthdays,rooms,paths,crops,goods,wildlife,parties,bit,count,titles,openPath,solution,guest,demand,ready,fish,target,sky}
})()
if(typeof module!=='undefined')module.exports=IslandLife
