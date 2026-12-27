'use strict'
// A child who needs a home, grows up in it, and one day takes over the village. Those who came before keep their chair by the fire.
const Heir=(()=>{
 const num=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m
 const hash=(...v)=>(typeof module==='undefined'?Homestead:require('./homestead.js')).hash(...v)
 const names='小晴 阿海 米粒兒 星野 豆苗 帆帆 小麥 葉子 石頭 雲雲 潮潮 燈燈'.split(' ')
 const stages=[['小不點',0,.6],['孩子',10,.72],['少年',25,.88],['大人',45,1]]
 const paths=[['一起出海','海','船到了轉角，孩子突然安靜下來，說：「原來海是有味道的。」|今天輪到孩子拉繩子。繩結歪歪的，可是沒有鬆。|孩子釣到一隻鞋，堅持要找到另一隻。|你們躺在甲板上，把每一朵雲都取了名字。'],
  ['一起種田','土','孩子把種子排成笑臉。你沒有糾正。|翻土的時候翻出一條蚯蚓，今天就到這裡，牠要搬家。|孩子跟南瓜說晚安，每一顆都說了。|下雨了，你們坐在屋簷下看田自己喝水。'],
  ['一起讀書','書','讀到第三頁，孩子說他想知道壞人小時候是什麼樣子。|今天換孩子念給你聽。有兩個字念錯，但比較好聽。|孩子在書的空白處畫了一隻貓，說牠也在看。|你們查了一個字，結果查了一個下午。']]
 // What a generation leaves to the next: name | what it does.
 const boons=[['會看浪的眼睛','每天多釣一竿'],['肥沃的手','農地與牧場的賣價多 5%'],['好記性','和居民聊天，好感多 1']]
 // kid: arrival day, name, sea, land, books, last day together. line: name, look, strongest side, days in charge, partner, day it ended.
 // head is the name of whoever runs the house now, and -1 for the traveller who arrived with the first boat.
 const start=()=>({kid:null,line:[],head:-1,since:1,gift:0})
 const limits=[10,16,8,16,16,6,10,6,8,16,16,6,16,6,16]
 // Keep the original child seed ranges so existing children retain their faces.
 const looks=v=>v?.length===15&&(typeof module==='undefined'?Wardrobe:require('./wardrobe.js')).fits(v)
 const row=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(x=>num(x,1e9))
 const valid=(d,day=1e9)=>!!d&&typeof d==='object'&&Object.keys(d).length===5&&(d.kid===null||row(d.kid,6)&&d.kid[0]>0&&d.kid[0]<=day&&d.kid[1]<names.length&&d.kid[5]<=day&&d.kid[2]+d.kid[3]+d.kid[4]<=day)
  &&Array.isArray(d.line)&&d.line.length<=20&&d.line.every((r,i)=>Array.isArray(r)&&r.length===6&&num(r[0]+1,names.length)&&looks(r[1])&&num(r[2],2)&&num(r[3],day)&&num(r[4]+1,24)&&num(r[5],day)&&(!i||r[5]>=d.line[i-1][5]))
  &&num(d.head+1,names.length)&&(d.line.length>0)===(d.head>=0)&&num(d.since,Math.max(1,day))&&d.since>0&&num(d.gift,day)
 const age=(d,day)=>d.kid?day-d.kid[0]:0
 const stage=(d,day)=>d.kid?stages.filter(r=>age(d,day)>=r[1]).length-1:-1
 const side=k=>{const l=k.slice(2,5);return l.indexOf(Math.max(...l))}
 // Every gift of the elders counts up to three times.
 const count=(a,b)=>Math.min(3,(a?.heir?.line??[]).filter(r=>r[2]===b).length)
 // A home is ready when somebody shares it, or when breakfast there has become a habit.
 const ready=(a,s)=>!a.heir.kid&&s.day>=10&&(a.kin.wedding>0||a.hearth.shared>=5)
 const together=k=>k[2]+k[3]+k[4]
 const grown=(a,s)=>stage(a.heir,s.day)===3&&together(a.heir.kid)>=20
 const face=d=>limits.map((n,i)=>i===0?[0,1,1,2,4,5][hash(d.kid[1],d.kid[0],401)%6]:i===4?[8,3,4,14][hash(d.kid[1],d.kid[0],405)%4]:i===8?hash(d.kid[1],d.kid[0],409)%5:hash(d.kid[1],d.kid[0],401+i)%n)
 // Someone who was married into the house is family for good.
 const family=(a,i)=>(a.heir?.line??[]).some(r=>r[4]===i)
 const called=d=>d.head<0?'你':names[d.head]
 function act(a,s,op,i=0,mine=null){
  const day=s.day,d=structuredClone(a.heir),bag=s.bag.slice();let coins=0,kin=null,wear=null
  if(s.end!==-1||!valid(a.heir,day))return false
  if(op==='welcome'){if(!ready(a,s)||!num(i,names.length-1)||i===d.head)return false;d.kid=[day,i,0,0,0,0]}
  else if(op==='together'){if(!d.kid||!num(i,2)||d.kid[5]===day)return false;d.kid[2+i]++;d.kid[5]=day}
  else if(op==='gift'){const n=stage(d,day);if(n<1||d.gift===day)return false;d.gift=day;const k=side(d.kid),m=n>1?2:1;if(k===2)coins=4+n*4;else bag[k?0:1]+=m}
  else if(op==='pass'){
   if(!grown(a,s)||!looks(mine)||d.line.length>=20)return false
   d.line.push([d.head,mine.slice(),side(d.kid),day-d.since,a.kin.partner,day]);wear=face(d);d.head=d.kid[1];d.kid=null;d.since=day
   // Friends of the house stay friends. Love is for the new head to find, or not.
   kin={friends:structuredClone(a.kin.friends),partner:-1,wedding:0,travel:[]}
  }else return false
  if(a.home.coins+coins>1e12||bag.some(n=>n>1e10)||!valid(d,day))return false
  a.heir=d;a.home.coins+=coins;s.bag=bag;if(kin){a.kin=kin;a.wardrobe={...a.wardrobe,wear}}
  return true
 }

 // ---- Pictures and words.
 let small=null
 function child(x,y,d,day,step=0,t=0,dx=0,dy=1,act2=null){
  const k=stages[Math.max(0,stage(d,day))][2],old=c;small??=document.createElement('canvas');small.width=small.height=80
  // Drawn at full size first, then shrunk pixel by pixel, so the edges stay crisp.
  try{c=small.getContext('2d');Wardrobe.figure(40,62,face(d),step,t,dx,dy,act2)}finally{c=old}
  const soft=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(small,Math.round(x-40*k),Math.round(y-62*k),Math.round(80*k),Math.round(80*k));c.imageSmoothingEnabled=soft
 }
 const chat=[['你看你看，我會自己穿鞋子了！……左右好像反了。','貓咪說牠今天也想吃魚。真的，牠說的。','我長大要當燈塔。不是守塔的，是燈塔。'],['我今天跑去碼頭又跑回來，中間只停下來看了一隻螃蟹。','為什麼浪每次都要回去？','隔壁的說我長得像你。我說是你長得像我。'],
  ['我自己去商街買東西了。找錢我也有算。','有些事我還沒想好要不要跟你說。想好了會說。','今天換我煮湯。鹹的話，就說是海風。'],['你年輕的時候也這麼早起嗎？','我把工具都磨好了，放在門口。','家裡的事我都會了。你想去哪裡，就去吧。']]
 const line=(d,day)=>chat[Math.max(0,stage(d,day))][hash(day,d.kid[1],7)%3]
 function together2(i){return paths[i][2].split('|')[hash(s.day,i,3)%4]}
 function kidPage(sh){
  const d=arch.heir,day=s.day
  if(!d.kid){
   sh.canvas(sh.row('hero'),200,80,()=>{box(0,0,200,80,'#f8e4bc');for(let j=0;j<20;j++)box(j*10,0,5,80,'#f4dcae');box(0,60,200,20,'#c98a55');box(84,14,34,28,ink);box(85,15,32,26,'#8fd0ee');box(100,15,2,26,'#fffaf0');Wardrobe.figure(60,70,Wardrobe.current(),0,0,1,0);c.save();c.translate(140,72);c.scale(.55,.55);box(-20,-14,40,15,ink);box(-19,-13,38,13,'#e8b272');c.restore()},'家裡多一張小床')
   sh.el(sh.body,'p','驛站的渡船有時會帶來需要一個家的孩子。你可以接一個孩子回來，陪他長大。單身或有伴侶都可以，永遠不收養也沒關係。')
   if(!ready(arch,s))return sh.el(sh.body,'p','還差一點準備：'+(day<10?'住滿 10 天；':'')+'和伴侶成家，或在家吃過 5 次早餐（現在 '+arch.hearth.shared+' 次）。')
   sh.el(sh.body,'h3','替孩子選個名字')
   const r=sh.row();names.forEach((n,i)=>sh.button(r,n,()=>{if(sh.act(()=>act(arch,s,'welcome',i),n+'牽住了你的手。'))chime([523,659,784,1047])},{off:i===d.head}));return
  }
  const k=stage(d,day),next=stages[k+1],n=together(d.kid),hero=sh.row('hero'),view=sh.canvas(hero,104,58,()=>{},names[d.kid[1]]),show=()=>Sheet.ink(view,()=>{const t=Motion.calm()?0:performance.now()/1000;box(0,0,104,58,'#f8e4bc');for(let j=0;j<13;j++)box(j*8,0,4,58,'#f4dcae');box(0,42,104,16,'#c98a55');for(let j=0;j<2;j++)box(0,47+j*6,104,1,'#a8693c');box(8,6,24,18,ink);box(9,7,22,16,'#8fd0ee');box(19,7,2,16,'#fffaf0');box(9,14,22,1,'#fffaf0');for(let j=0;j<k+1;j++)box(86,36-j*7,9,1,'#a5663c');box(90,8,2,34,'#a5663c');Wardrobe.figure(42,52,Wardrobe.current(),0,t,1,0);child(66,52,d,day,0,t+1,-1,0,d.kid[5]===day?{name:'cheer',t:(t%1.6)/1.6}:null)});show();sh.every(110,show)
  const box2=sh.el(hero,'div','','side');sh.el(box2,'strong',names[d.kid[1]]+'　'+stages[k][0]);sh.el(box2,'span','來到家裡第 '+(age(d,day)+1)+' 天'+(next?'，再 '+(next[1]-age(d,day))+' 天變成'+next[0]:''))
  paths.forEach(([label,,],i)=>{const r=sh.el(box2,'div','','line');sh.el(r,'b',label.slice(2)+'　'+d.kid[2+i]+' 次');const b=sh.el(r,'div','','bar');b.style.flex='1 1 90px';sh.el(b,'i').style.width=Math.min(100,d.kid[2+i]*5)+'%'})
  sh.el(sh.body,'p','「'+line(d,day)+'」','say')
  if(sh.state.story)sh.el(sh.body,'p',sh.state.story)
  const r=sh.row();paths.forEach(([label],i)=>sh.button(r,label,()=>{if(sh.act(()=>{const good=act(arch,s,'together',i);if(good)sh.state.story=together2(i);return good},'今天一起過了一段時間。'))chime([523,659])},{cls:'main',off:d.kid[5]===day}))
  if(k>0)sh.button(r,d.gift===day?'今天收過了':'看看孩子帶回什麼',()=>{const was=[arch.home.coins,...s.bag];sh.act(()=>act(arch,s,'gift'),()=>'孩子把手攤開：'+(arch.home.coins>was[0]?'幫人抄信賺到的 '+(arch.home.coins-was[0])+' 貝幣。':s.bag[0]>was[1]?'自己種的金麥 ×'+(s.bag[0]-was[1])+'。':'剛釣到的銀魚 ×'+(s.bag[1]-was[2])+'。'))},{off:d.gift===day})
  sh.el(sh.body,'p',k<3?'每天可以一起做一件事。最常做的事，會變成孩子的專長。':grown(arch,s)?names[d.kid[1]]+'已經可以當家了。到「傳承」看看。':'孩子長大了，再一起做 '+Math.max(0,20-n)+' 件事，就能把家交出去。')
 }
 function treePage(sh){
  const d=arch.heir;sh.el(sh.body,'p','回聲村的這個家，傳到第 '+(d.line.length+1)+' 代。')
  const grid=sh.row('cards wide'),put=(name,text,draw,gold)=>{const e=sh.card(grid,name,text,()=>{box(0,0,96,60,'#f4dcae');box(0,48,96,12,'#a9683f');box(20,2,56,48,ink);box(21,3,54,46,'#d9b45a');box(24,6,48,40,'#dff0f4');c.save();c.beginPath();c.rect(24,6,48,40);c.clip();draw();c.restore()},96,60);if(gold)e.classList.add('gold')}
  d.line.forEach(([n,look,k,days,mate],i)=>put((n<0?'第一代旅人':names[n])+'　第 '+(i+1)+' 代','當家 '+days+' 天'+(mate>=0?'，伴侶'+Kin.cast[mate][0]:'')+'\n留給孩子：'+boons[k][0]+'（'+boons[k][1]+'）',()=>{Wardrobe.figure(mate>=0?38:48,44,look);if(mate>=0)person(60,44,4+mate,0,0)}))
  put((d.head<0?'你，第一代旅人':names[d.head])+'　現在當家','當家 '+(s.day-d.since)+' 天'+(arch.kin.partner>=0?'，伴侶'+Kin.cast[arch.kin.partner][0]:''),()=>{Wardrobe.figure(arch.kin.partner>=0?38:48,44,Wardrobe.current());if(arch.kin.partner>=0)person(60,44,4+arch.kin.partner,0,0)},true)
  if(d.kid)put(names[d.kid[1]],stages[stage(d,s.day)][0]+'，最喜歡'+paths[side(d.kid)][0].slice(2),()=>child(48,44,d,s.day))
  sh.el(sh.body,'h3','家傳本事');const list=sh.row('list');boons.forEach(([name,text],k)=>{const r=sh.el(list,'div','','line');sh.el(r,'b',name+'　× '+count(arch,k));sh.el(r,'small',text+'，最多累積三代')})
 }
 function passPage(sh){
  const d=arch.heir
  if(!d.kid){sh.el(sh.body,'p','家裡還沒有孩子。');return}
  const k=side(d.kid),name=names[d.kid[1]],ready2=grown(arch,s)
  sh.canvas(sh.row('hero'),130,56,()=>{box(0,0,130,56,ready2?'#ffd9a8':'#bfe6f0');oval(65,40,26,20,ready2?'#fff0b0':'#e4f6fa');box(0,38,130,18,'#a8d88a');box(0,38,130,1,'#6fae52');Wardrobe.figure(50,50,Wardrobe.current(),0,1,1,0,ready2?{name:'give',t:.5}:null);child(82,50,d,s.day,0,1,-1,0)},ready2?'把鑰匙交給'+name:'你和'+name)
  if(!ready2){
   sh.el(sh.body,'p',name+'長大成人，而且你們一起做過 20 件事，就可以把家交出去。不急，也可以永遠不交。')
   const list=sh.row('list');for(const [text,n,max] of [['長大',Math.min(45,age(d,s.day)),45],['一起做過的事',Math.min(20,together(d.kid)),20]]){const r=sh.el(list,'div','','line');sh.el(r,'span',text+'　'+n+' / '+max);const b=sh.el(r,'div','','bar');b.style.flex='1 1 140px';sh.el(b,'i').style.width=n/max*100+'%'}
   return
  }
  sh.el(sh.body,'p','把鑰匙交給'+name+'以後，你會用'+name+'的樣子繼續在村裡生活。')
  const list=sh.row('list');for(const [a,b] of [['會留下','房子、東岸園地、船、貝幣、收藏、居民的好感與所有紀錄'],['會得到',boons[k][0]+'：'+boons[k][1]],['會重新開始','伴侶與戀愛。原來的你和伴侶會留在家裡，坐在壁爐邊'],['衣服','換成'+name+'的穿著，存好的套裝都還在']]){const r=sh.el(list,'div','','line');sh.el(r,'b',a);sh.el(r,'small',b)}
  const row2=sh.row();if(!sh.state.sure)sh.button(row2,'把家交給'+name,()=>{sh.state.sure=true;sh.draw()},{cls:'main'});else{sh.button(row2,'確定交出鑰匙',()=>{if(sh.act(()=>act(arch,s,'pass',0,Wardrobe.current()),'鑰匙換了一雙手。門還是同一扇門。')){sh.state.sure=false;chime([392,523,659,784,1047]);sh.tab=1;sh.draw()}},{cls:'main'});sh.button(row2,'再等等',()=>{sh.state.sure=false;sh.draw()})}
 }
 const open=(tab=0)=>Sheet.open({id:'heir',title:'家人與傳承',tabs:['孩子','家譜','傳承'],tab,paint:sh=>[kidPage,treePage,passPage][sh.tab](sh)})
 return {names,stages,paths,boons,start,valid,act,age,stage,side,count,ready,grown,together,face,family,called,child,line,open}
})()
if(typeof module!=='undefined')module.exports=Heir
