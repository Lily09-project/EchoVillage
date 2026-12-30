'use strict'
// Ten jobs for the cat. It walks out, does the work somewhere in the harbour, and comes home with a story and now and then a keepsake.
const Errand=(()=>{
 const num=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m
 const lib=()=>typeof module==='undefined'?Homestead:require('./homestead.js'),hash=(...v)=>lib().hash(...v)
 const lessons=['尋寶','守田','陪釣']
 // name | who asks | place | days | lesson that helps | coins | where on the map | keepsake
 const list=`替郵差送信|驛站的赤舟|港灣驛站|1|0|14|126,127|郵差的紅緞帶
看守魚市|碼頭的海笙|港口碼頭|1|1|16|125,207|一枚銀色魚鱗
陪桑婆婆曬太陽|桑婆婆|廣場長椅|1|2|12|130,131|打結的毛線球
趕走糧倉的老鼠|磨坊|風車磨坊|1|1|18|118,108|老鼠留下的白旗
找走失的鈕扣|仲夏裁縫鋪|小舖街|2|0|26|141,152|找了兩天的鈕扣
巡一圈燈塔|守燈人|舊燈室|2|1|30|183,186|燈塔的小齒輪
替生病的孩子暖腳|鄰居會館|鄰居會館|2|2|24|131,187|孩子畫的貓
溜進遺跡探路|考古員|石柱遺跡|3|0|48|203,103|會發光的石片
跟著渡輪出海|船票員潮生|外海|3|1|52|131,212|蓋了貓掌的船票
參加貓咪集會|不知道是誰|月光下的屋頂|3|2|40|121,131|一根很長的鬍鬚`.split('\n').map(t=>{const [name,who,place,days,skill,coins,at,gift]=t.split('|');return {name,who,place,days:+days,skill:+skill,coins:+coins,at:at.split(',').map(Number),gift}})
 // Three endings for each job: it went very well, it went fine, or it went the way cats go.
 const tales=[
  ['每一戶都親自送到腳邊，還等人摸完頭才走。','信都到了，有三封多了貓毛。','牠把信送到了，不過全部送給同一個人。'],
  ['一整天沒有少半條魚。海鷗站得遠遠的，很客氣。','少了一條，牠說是海鷗。','牠看守得很認真，也吃得很認真。'],
  ['桑婆婆講了四十年前的事，牠從頭聽到尾。','一人一貓都睡著了，醒來已經是傍晚。','牠一直換位置，桑婆婆跟著換了七次椅子。'],
  ['老鼠搬家了，搬到隔壁島。','老鼠還在，但是改成晚上才出來。','牠和老鼠談了一整天，結論是大家一起住。'],
  ['鈕扣在鳥巢裡。牠把鳥也介紹給裁縫認識。','找到一顆，雖然顏色不太對。','牠帶回來一顆核桃，看起來很有自信。'],
  ['夜裡霧重，牠坐在鐘旁邊，每隔一會兒就拍一下。','巡了半圈，剩下半圈在曬月亮。','守燈人說，那晚燈塔下面睡得很安穩。'],
  ['孩子退燒了，第一句話是「貓咪呢？」','腳暖了，被子也被牠佔走一半。','孩子笑得太大聲，全家都起床了。'],
  ['牠鑽進石縫，帶出一片刻著星星的石頭。','走到第二根柱子就下雨，牠很快跑回來。','牠在遺跡裡抓到一隻蜥蜴，又把牠放了。'],
  ['船長說，牠站在船頭，風浪就小了。','牠暈船，睡在繩圈裡，下船時像沒事一樣。','牠上錯船了，還好那艘船也會回來。'],
  ['二十七隻貓圍成一圈，你的貓坐在中間。','會議內容保密，牠回來後吃了兩碗飯。','牠遲到了，只趕上最後的合唱。']
 ]
 const start=()=>({out:null,done:Array(list.length).fill(0),gifts:0,log:[]})
 const valid=(d,day=1e9)=>!!d&&typeof d==='object'&&Object.keys(d).length===4&&(d.out===null||Array.isArray(d.out)&&d.out.length===2&&num(d.out[0],list.length-1)&&num(d.out[1],day)&&d.out[1]>0)
  &&Array.isArray(d.done)&&d.done.length===list.length&&d.done.every(n=>num(n,1e6))&&num(d.gifts,(1<<list.length)-1)
  &&Array.isArray(d.log)&&d.log.length<=12&&d.log.every(r=>Array.isArray(r)&&r.length===3&&num(r[0],day)&&num(r[1],list.length-1)&&num(r[2],2))
 const trips=d=>d.done.reduce((a,b)=>a+b,0)
 // The cat gets braver: longer jobs open after a few short ones.
 const need=i=>list[i].days===1?0:list[i].days===2?2:6
 const open=(a,i)=>!!list[i]&&a.home.cat&&trips(a.errand)>=need(i)
 const back=(d,day)=>!!d.out&&day-d.out[1]>=list[d.out[0]].days
 const away=a=>!!a.errand?.out
 const odds=(a,i)=>Math.min(96,40+a.homestead.cat[list[i].skill]*6+a.catBond*3+Math.min(12,a.errand.done[i]*4)+(typeof module==='undefined'?Ripple:require('./ripple.js')).gain(a,1))
 const result=(a,i,day)=>{const roll=hash(day,i,71)%100,p=odds(a,i);return roll<p?0:roll<p+(100-p)*.6?1:2}
 function act(a,s,op,i=0){
  const day=s.day,d=structuredClone(a.errand);let coins=0
  if(s.end!==-1||!a.home.cat||!valid(a.errand,day))return false
  if(op==='send'){if(d.out||!num(i,list.length-1)||!open(a,i))return false;d.out=[i,day]}
  else if(op==='call'){if(!d.out)return false;d.out=null}
  else if(op==='welcome'){
   if(!back(d,day))return false
   const [k,from]=d.out,r=result(a,k,from);d.out=null;d.done[k]++;coins=Math.round(list[k].coins*[1.5,1,.5][r])
   if(r===0||d.done[k]>=3)d.gifts|=1<<k
   d.log.push([day,k,r]);if(d.log.length>12)d.log.shift()
  }else return false
  if(a.home.coins+coins>1e12||!valid(d,day))return false
  a.errand=d;a.home.coins+=coins
  if(op==='welcome'&&a.catBond<7&&d.log.at(-1)[2]===0)a.catBond++
  return true
 }
 const where=a=>a.errand?.out?list[a.errand.out[0]].at:null

 // ---- Pictures: the ten places, each with the cat in it.
 const sceneOf=(k,t,coat=0)=>{
  const sky=(a,b,g)=>{box(0,0,96,60,a);box(0,24,96,20,b);box(0,40,96,20,g)},cat=(x,y,step=0,f=1,sit=false)=>Homestead.cat(x,y,coat,step,f,sit,t)
  if(k===0){sky('#bfe6f0','#cfeef4','#e8cf9c');cottage(70,50,'#e95146');box(20,30,3,20,ink);box(13,22,17,12,ink);box(14,23,15,10,'#c1512f');box(17,27,9,2,'#fff');cat(42,53,Math.round(sin(t*8)));box(48,43,8,6,ink);box(49,44,6,4,cream)}
  if(k===1){sky('#a8def0','#7fc4dc','#c98a55');for(let j=0;j<3;j++){box(8+j*28,36,24,14,ink);box(9+j*28,37,22,12,'#8a5a3a');for(let i=0;i<4;i++)oval(13+j*28+i*5,37,3,2,['#8fb4c8','#e8a07a','#c8d8a0'][j])}cat(50,34,0,1,true)}
  if(k===2){sky('#cfeef4','#e0f0dc','#a8d88a');box(26,36,46,5,ink);box(27,36,44,3,'#c98a55');box(28,41,4,9,ink);box(66,41,4,9,ink);person(40,46,2,0,t,0,1);cat(58,37,0,-1,true);oval(82,12,8,8,'#ffe27a')}
  if(k===3){sky('#f4dcae','#e8c890','#a5663c');for(let j=0;j<4;j++){oval(16+j*10,46-j%2*3,8,9,ink);oval(16+j*10,46-j%2*3,7,8,'#e8c46a')}cat(62,52,Math.round(sin(t*9)),1);oval(82,51,4,3,'#8f8a90');box(86,50,5,1,'#8f8a90');box(79,48,2,2,'#8f8a90')}
  if(k===4){sky('#e4dcf4','#dcd2f0','#b1703d');for(let j=0;j<5;j++){box(8+j*18,12,13,16,ink);box(9+j*18,13,11,14,['#e2495f','#5a86b8','#e8c04a','#5a9a6a','#a95879'][j])}for(const [x,y,q] of [[14,52,'#e2495f'],[80,50,'#ffd35d'],[66,55,'#5ec0d2']]){oval(x,y,3,3,ink);oval(x,y,2,2,q)}cat(44,53,0,1)}
  if(k===5){sky('#1f2a5c','#2f3a70','#3a3f5a');for(let j=0;j<14;j++)box(j*31%96,j*7%26,1,1,'#fff7c8');for(let j=0;j<34;j++){const w=14-j*.15;box(66-w/2,48-j,w,1,Math.floor(j/7)%2?'#e2795a':'#fffaf0')}box(60,8,13,7,'#ffe27a');for(let j=0;j<26;j++)box(60-j*2,9-j*.1,2,4+j*.5,'#ffe27a30');cat(34,52,Math.round(sin(t*7)))}
  if(k===6){sky('#f8e4bc','#f4dcae','#b1703d');box(18,26,62,20,ink);box(19,27,60,18,'#5a86b8');box(19,27,16,14,'#fffaf0');oval(28,30,6,6,'#ffcc93');box(22,24,12,4,'#543341');box(25,30,2,1,ink);box(30,30,2,1,ink);cat(62,32,0,-1,true)}
  if(k===7){sky('#f4dca8','#e8c890','#c8a870');for(const [x,h] of [[12,34],[34,22],[78,30]]){box(x,48-h,11,h,ink);box(x+1,49-h,9,h-1,'#d8ccb0');for(let j=0;j<h/6;j++)box(x+1,51-h+j*6,9,1,'#b0a488')}cat(56,53,Math.round(sin(t*6)));if(sin(t*3)>0){box(68,44,1,5,'#fff');box(66,46,5,1,'#fff')}}
  if(k===8){sky('#a8def0','#8fd0ee','#2f86a8');for(let j=0;j<10;j++)box((j*19+t*6)%96,43+j%4*4,7,1,'#c8f0f4');for(let j=0;j<14;j++)box(24+j,36+j,56-j*2,1,j<2?'#fffaf0':'#b1503d');box(46,14,3,24,wood);for(let j=0;j<16;j++)box(49,16+j,18-j,1,'#fffaf0');cat(32,37,0,-1,true)}
  if(k===9){sky('#1c2350','#2a3468','#4a3440');oval(74,13,8,8,'#fff6d0');oval(71,11,7,7,'#1c2350');box(0,44,96,16,'#7a3f38');for(let j=0;j<12;j++)box(j*8,44,7,3,'#9a5248');for(const [x,q,f] of [[14,1,1],[32,2,1],[66,3,-1],[84,4,-1]])Homestead.cat(x,45,q,0,f,true,t+q);cat(49,46,0,1,true)}
 }
 const face=()=>arch.homestead.cat[3]
 function desk(sh){
  const d=arch.errand
  if(!arch.home.cat){
   const invite=sh.row('invitation')
   sh.canvas(invite,96,60,()=>sceneOf(0,0))
   sh.el(invite,'p','家裡還沒有貓。在「家園與工坊」收養一隻，牠就能開始幫鎮上的忙。')
   sh.button(invite,'去家園與工坊',()=>{sh.close();Home.open()},{cls:'main'})
   return
  }
  if(d.out){
   const [k,from]=d.out,e=list[k],home=back(d,s.day),hero=sh.row('hero'),view=sh.canvas(hero,96,60,()=>{},e.name),side=sh.el(hero,'div','','side'),show=()=>Sheet.ink(view,()=>sceneOf(k,Motion.calm()?0:performance.now()/1000,face()))
   show();sh.every(120,show)
   sh.el(side,'strong',e.name);sh.el(side,'p',home?'牠回來了，坐在門口等你開門。':'牠在'+e.place+'，再 '+(e.days-(s.day-from))+' 天回來。')
   if(home)sh.button(side,'抱牠進門',()=>{const was=arch.home.coins,had=d.gifts;if(sh.act(()=>act(arch,s,'welcome'),()=>{chime([523,659,784]);const r=arch.errand.log.at(-1)[2];return tales[k][r]+'　貝幣 +'+(arch.home.coins-was)+(arch.errand.gifts!==had?'　帶回「'+e.gift+'」':'')}))Harbor.emote('player','heart')},{cls:'main'})
   else{sh.button(side,'到那裡看看牠',()=>{sh.close();Harbor.open();Harbor.goTo('cat',false)},{cls:'main'});sh.button(side,'叫牠回家',()=>sh.act(()=>act(arch,s,'call'),'牠伸了個懶腰，慢慢走回來了。'))}
   return
  }
  sh.el(sh.body,'p','挑一件事交給貓咪。牠學過的課和你們的感情，會決定牠做得多好。')
  const grid=sh.row('cards wide');list.forEach((e,i)=>{const ok=open(arch,i),b=sh.card(grid,e.name,ok?e.who+'拜託的　'+e.days+' 天\n'+lessons[e.skill]+'幫得上忙　把握 '+odds(arch,i)+'%':'先完成 '+need(i)+' 件事，牠才有膽子去。',()=>sceneOf(i,0,face()),96,60);if(!ok)b.classList.add('dim');sh.button(b,'出發',()=>sh.act(()=>act(arch,s,'send',i),'牠豎起尾巴出門了。'),{cls:'main',off:!ok})})
 }
 function shelf(sh){
  const d=arch.errand
  sh.el(sh.body,'p','出過 '+trips(d)+' 次任務，帶回 '+list.filter((_,i)=>d.gifts>>i&1).length+' / '+list.length+' 件紀念品。做得特別好，或同一件事做滿三次，就會帶東西回來。')
  const grid=sh.row('cards');list.forEach((e,i)=>{const on=d.gifts>>i&1,b=sh.card(grid,on?e.gift:'？',e.name+'　'+d.done[i]+' 次',()=>{box(0,0,48,36,'#f4dcae');box(0,28,48,8,'#a5663c');if(on)gift(i,24,27)});if(on)b.classList.add('gold');else b.classList.add('dim')})
  if(d.log.length){sh.el(sh.body,'h3','最近的故事');const box=sh.row('list');for(const [day,k,r] of d.log.slice().reverse()){const row=sh.el(box,'div','','line');sh.el(row,'b','第 '+day+' 天　'+list[k].name);sh.el(row,'small',tales[k][r])}}
 }
 function gift(i,x,y){
  if(i===0){for(const f of [-1,1]){oval(x+f*6,y-10,5,4,ink);oval(x+f*6,y-10,4,3,'#e2495f');line(x,y-9,x+f*6,y,'#e2495f',2)}oval(x,y-10,2,2,'#ffb0b8')}
  if(i===1){oval(x,y-8,8,8,ink);oval(x,y-8,7,7,'#c8d8e4');oval(x-2,y-10,3,3,'#ffffff');for(let j=0;j<4;j++)box(x-4+j*2,y-4-j%2,1,3,'#8fa6b8')}
  if(i===2){oval(x,y-8,9,8,ink);oval(x,y-8,8,7,'#e87a9a');for(let j=0;j<4;j++)line(x-6+j*3,y-13+j%2,x-2+j*3,y-3,'#ffc0d0');line(x+7,y-3,x+15,y-1,'#e87a9a')}
  if(i===3){box(x-6,y-20,2,20,wood);box(x-4,y-20,13,9,ink);box(x-3,y-19,11,7,'#fffaf0');box(x+1,y-17,2,2,'#8f8a90')}
  if(i===4){oval(x,y-8,8,8,ink);oval(x,y-8,7,7,'#e8c04a');for(const [u,v] of [[-2,-10],[2,-10],[-2,-6],[2,-6]])box(x+u,y+v,1,1,ink)}
  if(i===5){for(let j=0;j<8;j++){const a=j*Math.PI/4;box(x+cos(a)*8-1,y-9+sin(a)*8-1,4,4,'#b8863a')}oval(x,y-9,7,7,'#e0b04a');oval(x,y-9,3,3,'#7a4630')}
  if(i===6){box(x-10,y-18,21,17,ink);box(x-9,y-17,19,15,'#fffaf0');oval(x,y-8,5,4,'#f0a04a');box(x-5,y-14,3,4,'#f0a04a');box(x+2,y-14,3,4,'#f0a04a');box(x-2,y-9,1,1,ink);box(x+2,y-9,1,1,ink)}
  if(i===7){for(let j=0;j<13;j++)box(x-j*.6,y-15+j,j*1.2+2,1,j%3?'#7ff6e8':'#c8fff6');box(x-8,y-2,17,2,'#3ab6a8')}
  if(i===8){box(x-13,y-14,27,13,ink);box(x-12,y-13,25,11,'#ffe8b0');box(x+4,y-13,1,11,'#c98a55');oval(x-5,y-6,2,2,'#c1512f');for(let j=0;j<3;j++)box(x-8+j*2.5,y-10,2,2,'#c1512f')}
  if(i===9){line(x-12,y-3,x+12,y-15,'#ffffff');line(x-12,y-2,x+12,y-14,'#c8c0d0')}
 }
 const page=(tab=0)=>Sheet.open({id:'errand',title:'貓咪出任務',tabs:['委託','紀念品'],tab,paint:sh=>[desk,shelf][sh.tab](sh)})
 // Meeting the cat at work.
 function meet(){const k=arch.errand.out?.[0];if(k===undefined)return page();panel('貓咪正在忙','「'+list[k].name+'」\n'+(back(arch.errand,s.day)?'事情辦完了，牠跟著你走回家。':['牠看了你一眼，繼續工作。','尾巴尖動了一下，算是打招呼。','牠假裝不認識你。'][s.day%3]),[['看看任務',()=>page()]])}
 return {list,tales,start,valid,act,open:page,can:open,need,back,away,odds,result,where,trips,gift,sceneOf,meet}
})()
if(typeof module!=='undefined')module.exports=Errand
