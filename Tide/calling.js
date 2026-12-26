'use strict'
// Fifteen occupations. What was already done counts as experience, each one splits into two talents, and every talent changes a real rule.
const Calling=(()=>{
 const steps=[30,90,180,300],num=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m
 const sum=a=>a.reduce((x,y)=>x+y,0),bits=n=>n.toString(2).replaceAll('0','').length
 // name | what the work is | talent A, its effect | talent B, its effect. {n} is filled in for each strength.
 const jobs=[
  ['農夫','播種、收成、除蟲','深耕','收成時土壤少掉 {n} 點肥力',[5,10],'好賣相','農作與料理賣價 +{n}%',[6,12],a=>a.home.xp[0],()=>Homestead.open(0)],
  ['漁夫','在各島下竿、把魚拉上岸','識魚','釣到的魚賣價 +{n}%',[10,20],'耐心','每天多下 {n} 竿',[1,2],a=>a.home.xp[1],()=>Seafaring.open(1)],
  ['木匠','在工坊親手做家具','行家價','買家具便宜 {n} 貝幣',[8,16],'巧手','做家具不耗體力，四階起再退回一份木料',[0,1],a=>a.home.xp[2],()=>Home.open()],
  ['廚師','煮新菜、釀造、上桌','招牌菜','端給客人的菜 +{n}%',[10,20],'飽足','吃自己煮的菜多恢復 {n} 點體力',[1,2],a=>a.home.xp[3],()=>Homestead.open(1)],
  ['領航員','派船遠航、送貨、登島','滿載','遠航回來的收入 +{n}%',[10,20],'順風','自己駕船快 {n}%',[8,16],a=>a.home.xp[4],()=>Seafaring.open(2)],
  ['博物學者','登島探索、認識新物種','慧眼','島上採集每處多拿 {n} 份',[1,2],'命名權','第一次釣到新魚多得 {n} 貝幣',[12,24],a=>a.home.xp[5],()=>Letters.hub()],
  ['船匠','交貨、造船、探索月鯨海','省料','船隻升級便宜 {n}%',[10,20],'深艙','貨艙多放 {n} 份',[6,12],a=>a.home.xp[6],()=>Seafaring.open(0)],
  ['牧人','梳毛、配種、照顧動物','好毛','每次梳毛多收 {n} 貝幣',[1,2],'知心','梳毛時動物親密度多 {n}',[1,2],a=>a.home.xp[7],()=>Homestead.open(3)],
  ['郵差','送信、交貨、探訪郵路','準時','每日交貨多收 {n} 貝幣',[6,12],'心意','送禮給居民的好感多 {n}',[1,2],a=>a.home.xp[8]+Math.min(3000,a.sent*10),()=>Letters.hub()],
  ['潛水員','下潛、找回海底遺物','長氣','每次下潛多 {n} 秒空氣',[10,20],'貓眼','潛水燈多照 {n} 步遠',[1,2],a=>a.deep.dives*3+a.deep.shots.filter(Boolean).length*4+sum(a.deep.relics.map(bits))*10,()=>Seafaring.open(5)],
  ['匠人','在十間小舖動手做','金手指','做得好的小費 +{n}%',[25,50],'好耳力','三樣全對時，客人好感多 {n}',[1,2],a=>sum(a.counter.made)*8,()=>Townsfolk.open(3)],
  ['行商','在各島之間買賣特產','會開價','各島賣價 +{n}%',[4,8],'老主顧','各島進貨便宜 {n}%',[4,8],a=>a.shores.sold,()=>Seafaring.open(3)],
  ['探險家','走遍十一座島的角落','尋寶','每個島上記號多得 {n} 貝幣',[6,12],'快腿','在島上走路快 {n}%',[8,16],a=>sum(a.shores.found.map(bits))*6,()=>Seafaring.open(3)],
  ['藝人','在遊藝場過關、拿獎牌','安可','活動獎金 +{n}%',[20,40],'越玩越有勁','每場第一次過關恢復 {n} 點體力',[1,2],a=>sum(a.arcade.best.map(n=>n>=100?15:n>=80?10:n>=60?6:0)),()=>Arcade.open()],
  ['調解人','完成委託、讓鄰居和好','體面','委託謝禮多 {n} 貝幣',[4,8],'好聊','聊天時好感多 {n}',[1,2],a=>sum(a.townsfolk.done)*6+sum(a.townsfolk.ties)*4,()=>Townsfolk.open(0)]
 ].map(([name,work,an,at,av,bn,bt,bv,xp,go])=>({name,work,talents:[[an,at,av],[bn,bt,bv]],xp,go}))
 const start=()=>({job:-1,base:[0,0],paid:0,pick:Array(jobs.length).fill(0)})
 const valid=(d,day=1e9)=>!!d&&typeof d==='object'&&Object.keys(d).length===4&&Number.isSafeInteger(d.job)&&d.job>=-1&&d.job<jobs.length
  &&Array.isArray(d.base)&&d.base.length===2&&num(d.base[0],day)&&num(d.base[1],1e12)&&num(d.paid,day)&&Array.isArray(d.pick)&&d.pick.length===jobs.length&&Array.from(d.pick).every(n=>num(n,2))
 const xp=(a,i)=>jobs[i].xp(a)+10*(a.study?.days[i]||0)
 const level=n=>Math.min(50,1+Math.floor(n/10))
 const progress=n=>level(n)===50?'已滿級':'距下一級 '+(10-n%10)+' 經驗'
 const rank=n=>1+steps.filter(v=>n>=v).length
 // A chosen talent works from rank two and doubles at four. A master of five also learns the first half of the other one.
 function strength(a,i,b){
  const p=a?.calling?.pick[i];if(!p)return 0
  const r=rank(xp(a,i));return p===b+1?r>=4?2:r>=2?1:0:r>=5?1:0
 }
 const power=(a,i,b)=>{const n=strength(a,i,b);return n?jobs[i].talents[b][2][n-1]:0}
 const wage=(a,i)=>6+4*rank(xp(a,i))+2*Math.floor(level(xp(a,i))/10)
 const worked=(a,day)=>{const d=a.calling;return d.job>=0&&d.base[0]===day&&xp(a,d.job)>d.base[1]}
 function act(a,s,op,i=0,b=0){
  if(s.end!==-1||!valid(a.calling,s.day))return false
  const d=structuredClone(a.calling);let coins=0
  if(op==='take'){if(!num(i,jobs.length-1)||d.job===i)return false;d.job=i;d.base=[s.day,xp(a,i)]}
  else if(op==='practice'){
   if(d.job<0||!a.study||a.study.last>=s.day||!s.energy||level(xp(a,d.job))>=50)return false
   const days=a.study.days.slice()
   days[d.job]++
   a.study={last:s.day,days};s.energy--
  }
  else if(op==='rest'){if(d.job<0)return false;d.job=-1}
  else if(op==='dawn'){if(d.job<0||d.base[0]===s.day)return false;d.base=[s.day,xp(a,d.job)]}
  else if(op==='pay'){if(!worked(a,s.day)||d.paid===s.day)return false;d.paid=s.day;coins=wage(a,d.job)}
  else if(op==='pick'){
   // The first choice is free. Changing one's mind afterwards costs sixty.
   if(!num(i,jobs.length-1)||!num(b,1)||d.pick[i]===b+1||rank(xp(a,i))<2)return false
   coins=d.pick[i]?-60:0;d.pick[i]=b+1
  }else return false
  if(a.home.coins+coins<0||a.home.coins+coins>1e12)return false
  a.calling=d
  if(coins)a.home={...a.home,coins:a.home.coins+coins}
  return true
 }
 // Every morning the new day's work starts from what is already known.
 const wake=(a,s)=>act(a,s,'dawn')

 // One small tool for each occupation, drawn on a 32 by 32 card.
 function tool(i,x=16,y=16){
  const b=(u,v,w,h,col)=>box(x+u,y+v,w,h,col),bar=(u,v,p,q,col,n=3)=>{line(x+u,y+v,x+p,y+q,ink,n+2);line(x+u,y+v,x+p,y+q,col,n)}
  const o=(u,v,r,q,col)=>{oval(x+u,y+v,r+1,q+1,ink);oval(x+u,y+v,r,q,col)},w='#b1703d',m='#c8d2dc'
  if(i===0){bar(-8,10,5,-8,w);b(0,-12,12,5,ink);b(1,-11,10,3,m)}
  if(i===1){bar(-10,10,6,-11,w,2);line(x+6,y-11,x+10,y+3,'#fffaf0');o(8,6,5,3,'#7fb8d8');for(let k=0;k<4;k++)b(1-k,6-k,1,k*2+1,'#7fb8d8');b(10,5,1,1,ink)}
  if(i===2){bar(-7,11,2,-3,w);b(-6,-12,16,9,ink);b(-5,-11,14,7,m);b(5,-11,4,7,'#8f9aa8')}
  if(i===3){o(0,-3,10,6,'#fffaf0');b(-7,0,15,10,ink);b(-6,0,13,9,'#fffaf0');b(-6,5,13,2,'#e2495f')}
  if(i===4){o(0,0,11,11,w);o(0,0,7,7,'#f4e4c0');for(let k=0;k<8;k++)b(Math.round(cos(k*Math.PI/4)*12)-1,Math.round(sin(k*Math.PI/4)*12)-1,3,3,w);b(-1,-1,3,3,ink)}
  if(i===5){o(-2,-3,7,7,'#cfeefa');b(-5,-7,3,2,'#ffffff');bar(4,4,10,11,w,3)}
  if(i===6){b(-11,2,23,3,ink);for(let k=0;k<7;k++)b(-10+k,4+k,21-k*2,1,'#c1512f');b(-1,-12,3,15,ink);b(2,-11,9,8,'#fffaf0')}
  if(i===7){o(0,2,9,7,'#fffaf0');o(-8,-1,4,4,'#4a3a44');for(const k of [-4,3])b(k,8,3,5,ink);b(-10,-2,2,2,'#ffffff')}
  if(i===8){b(-11,-7,23,16,ink);b(-10,-6,21,14,'#fffaf0');line(x-10,y-6,x,y+2,'#d4513f');line(x+10,y-6,x,y+2,'#d4513f')}
  if(i===9){b(-11,-6,23,12,ink);b(-10,-5,21,10,'#ffb04a');b(-8,-3,7,6,'#9ff0ff');b(2,-3,7,6,'#9ff0ff');b(9,-12,4,12,ink);b(10,-12,2,10,'#e2495f')}
  if(i===10){b(-3,-12,3,24,ink);b(4,-12,3,24,ink);line(x-6,y+9,x+5,y-9,m,3);line(x+7,y+9,x-4,y-9,m,3);o(-7,9,3,3,'#e2495f');o(8,9,3,3,'#e2495f')}
  if(i===11){b(-10,-4,21,14,ink);b(-9,-3,19,12,w);b(-9,1,19,2,ink);b(-1,0,4,5,'#ffd35d');o(0,-9,5,3,'#ffd35d')}
  if(i===12){o(0,0,11,11,'#e8b84a');o(0,0,8,8,'#fffaf0');bar(0,0,4,-6,'#e2495f',1);bar(0,0,-4,6,'#445a9a',1)}
  if(i===13){o(-3,5,6,6,w);o(-3,5,2,2,ink);bar(0,2,9,-11,w,2);b(8,-13,5,4,ink)}
  if(i===14){o(-5,-4,6,5,'#fffaf0');o(5,4,6,5,'#9fdcea');for(const k of [-8,-5,-2])b(k,-5,2,2,ink);for(const k of [2,5,8])b(k,3,2,2,ink)}
 }
 const line2=(t,v)=>t[1].replace('{n}',v)
 function sheet(sh){
  const d=arch.calling
  if(d.job>=0){
   const j=jobs[d.job],n=xp(arch,d.job),r=rank(n),hero=sh.row('hero'),done=worked(arch,s.day),paid=d.paid===s.day
   sh.canvas(hero,160,84,()=>{box(0,0,160,84,'#cfe8ee');for(let k=0;k<9;k++)box(k*20,0,10,84,'#ffffff30');box(0,64,160,20,'#c98a55');box(0,63,160,2,'#ffe2ae');shadow(56,72,14);c.save();c.translate(56,72);c.scale(1.7,1.7);Wardrobe.figure(0,0,Wardrobe.current(),0,performance.now()/1000,0,1,{name:done?'cheer':'wave',t:.4});c.restore();c.save();c.translate(112,38);c.scale(1.8,1.8);tool(d.job,0,0);c.restore()},j.name)
   const side=sh.el(hero,'div','','side');sh.el(side,'strong',j.name+'　Lv.'+level(n)+' · '+r+' 階');sh.el(side,'span','今天的工作：'+j.work)
   sh.el(side,'span','經驗 '+n+' · '+progress(n));const bar=sh.el(side,'progress');bar.max=10;bar.value=level(n)===50?10:n%10
   sh.button(side,level(n)===50?'已滿級':arch.study.last===s.day?'今天已練習':'練習 · 1 體力換 10 經驗',()=>sh.act(()=>act(arch,s,'practice'),'練習完成，經驗 +10。'),{off:level(n)===50||arch.study.last===s.day||!s.energy})
   sh.button(side,paid?'今天的薪水領過了':done?'領今天的薪水 '+wage(arch,d.job)+' 貝幣':'做完一件就能領 '+wage(arch,d.job)+' 貝幣',()=>sh.act(()=>act(arch,s,'pay'),'辛苦了，今天的薪水入帳。'),{off:paid||!done,cls:'main'})
   const row=sh.el(side,'div','','row');sh.button(row,'去工作',()=>{sh.close();j.go()});sh.button(row,'休假',()=>sh.act(()=>act(arch,s,'rest'),'先休息一陣子，經驗和天賦都還在。'))
  }else sh.el(sh.body,'p','選一份工作，每天做完一件相關的事就有薪水。以前做過的都算經驗，換工作也不會少。')
  const grid=sh.row('cards wide')
  jobs.forEach((j,i)=>{
   const n=xp(arch,i),r=rank(n),e=sh.card(grid,j.name+'　Lv.'+level(n)+' · '+r+' 階',j.work+'\n'+progress(n),()=>{box(0,0,96,40,['#d8ecc8','#cfe6f4','#f0dcc0','#fbe0d8','#d4e4f4'][i%5]);for(let k=0;k<6;k++)box(k*16,0,8,40,'#ffffff40');box(0,34,96,6,'#00000012');tool(i,48,19)},96,40)
   if(d.job===i)e.classList.add('gold')
   const pair=sh.el(e,'div','','pair')
   j.talents.forEach((t,b)=>{const on=strength(arch,i,b),mine=d.pick[i]===b+1,x=sh.button(pair,t[0]+'：'+line2(t,t[2][Math.max(0,(on||(r>=4?2:1))-1)]),()=>sh.act(()=>act(arch,s,'pick',i,b),'學會了「'+t[0]+'」。'),{on:mine,off:r<2||mine||d.pick[i]&&arch.home.coins<60});if(on&&!mine)x.classList.add('half')})
   sh.button(e,d.job===i?'現在的工作':'就職',()=>sh.act(()=>act(arch,s,'take',i),'從今天起，你是'+j.name+'了。'),{off:d.job===i,cls:'main'})
  })
  sh.el(sh.body,'p','每 10 經驗升一級，滿 50 級。每十級日薪增加 2 貝幣。每天可練習一種職業一次。二階選一個天賦，四階效果加倍，五階再學會另一個的一半。改選天賦要 60 貝幣。')
 }
 return {jobs,steps,start,valid,act,xp,level,rank,strength,power,wage,worked,wake,tool,sheet}
})()
if(typeof module!=='undefined')module.exports=Calling
