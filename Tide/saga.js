'use strict'
// The main story: a hundred unsigned letters in ten chapters, ten lasting choices and twelve endings that read the whole life so far.
const Saga=(()=>{
 const node=typeof module!=='undefined'
 const {chapters}=node?require('./letters100.js'):Hundred
 const letters=chapters.flatMap(r=>r.letters),total=letters.length
 const town=()=>node?require('./townsfolk.js'):Townsfolk
 const bits=n=>n.toString(2).split('1').length-1,sum=v=>v.reduce((a,b)=>a+b,0),some=v=>v.filter(Boolean).length
 // Every check reads something the traveller has truly done. Label, count, and where to go for it.
 const checks={
  day:['在村裡住到第 {n} 天',(a,s)=>s.day],
  talk:['和 {n} 位居民打過招呼',a=>some(a.townsfolk.seen),()=>Townsfolk.open(1)],
  heart:['和 {n} 位居民成為朋友，愛心兩顆以上',a=>a.townsfolk.heart.filter(n=>n>=8).length,()=>Townsfolk.open(1)],
  done:['完成 {n} 件居民委託',a=>sum(a.townsfolk.done),()=>Townsfolk.open(0)],
  mend:['幫 {n} 對鄰居重修舊好',a=>some(a.townsfolk.ties),()=>Townsfolk.open(1)],
  serve:['在小舖街替客人挑對 {n} 樣東西',a=>sum(a.townsfolk.shops.map(r=>r[0])),()=>Townsfolk.open(3)],
  perfect:['讓 {n} 位客人完全滿意',a=>sum(a.townsfolk.shops.map(r=>r[3])),()=>Townsfolk.open(3)],
  votes:['收齊 {n} 位村民的祭典選擇',(a,s)=>s.festival>=0||s.end>=0||a.festivals?3:s.votes.filter(n=>n>=0).length],
  event:['處理 {n} 種鎮上的事',a=>some(a.happenings.seen)],
  wear:['替自己搭一套衣服並穿上',a=>Number(!!a.wardrobe.wear),()=>Wardrobe.open()],
  find:['找到 {n} 個秘密地點',a=>bits(a.courier.finds)],
  farm:['農務經驗累積到 {n}',a=>a.home.xp[0],()=>Homestead.open(0)],
  grown:['倉庫裡有 {n} 種收成',a=>some(a.fields.stock)+some(a.orchard.stock)+some(a.homestead.store),()=>Satchel.open()],
  look:['替別院換上新的屋頂或庭院擺設',a=>Number(a.homestead.look.some(Boolean)),()=>Homestead.open(5)],
  barrel:['開 {n} 桶陳釀',a=>a.homestead.pressed,()=>Homestead.open(2)],
  meal:['在新廚房做過 {n} 道料理',a=>a.homestead.meals.length,()=>Homestead.open(1)],
  herd:['在草原牧場養 {n} 隻動物',a=>a.homestead.herd.length,()=>Homestead.open(3)],
  ribbon:['在品評會拿到 {n} 條緞帶',a=>sum(a.homestead.ribbons),()=>Homestead.open(3)],
  cat:['讓貓咪學會 {n} 堂課',a=>sum(a.homestead.cat.slice(0,3)),()=>Homestead.open(4)],
  caught:['在海上釣到 {n} 條魚',a=>a.seafaring.caught,()=>Seafaring.open(1)],
  fish:['認識 {n} 種魚',a=>some(a.seafaring.best),()=>Seafaring.open(1)],
  rod:['換一枝更好的釣竿',a=>a.seafaring.rod,()=>Seafaring.open(0)],
  hull:['把船改造 {n} 次',a=>a.seafaring.hull,()=>Seafaring.open(0)],
  crew:['船上有 {n} 位船員',a=>a.seafaring.crew.length,()=>Seafaring.open(2)],
  trip:['完成 {n} 次遠航',a=>sum(a.seafaring.trips),()=>Seafaring.open(2)],
  tale:['讀過 {n} 章島嶼故事',a=>sum(a.seafaring.isles),()=>Seafaring.open(3)],
  keep:['收到 {n} 件島嶼紀念品',a=>a.seafaring.picks.filter(n=>n>=0).length,()=>Seafaring.open(3)],
  rescue:['在海上救回 {n} 艘船',a=>a.seafaring.rescues,()=>Seafaring.open(0)],
  isle:['登上 {n} 座島',a=>bits(a.visited),()=>Journey.open()],
  small:['登上 {n} 座小島',a=>a.isles.picks.filter(n=>n>=0).length,()=>Journey.open()],
  chart:['測繪 {n} 座島',a=>bits(a.journey.charted),()=>Journey.open()],
  floor:['走到礦坑第 {n} 層',a=>a.journey.floor,()=>Journey.open()],
  play:['在遊藝場通過 {n} 種遊戲',a=>(node?require('./arcade.js'):Arcade).passed(a.arcade),()=>Arcade.open()]
 }
 const traits=['海','土','人','夢']
 const lean=(d,t)=>d.picks.reduce((n,k,i)=>n+Number(k>=0&&chapters[i].choices[k].trait===t),0)
 // Title, text, what it takes, and the test.
 const endings=[
  ['守信的人','你把一百封信放回郵袋。隔天早上，袋子又是滿的。這次每一封都寫了寄件人。','讀完一百封信',()=>true],
  ['遠方來信','船走了很遠，信回來得很慢。每一封的開頭都是：「你還記得那天的浪嗎？」','至少三次選擇了海，完成 10 次遠航',a=>lean(a.saga,'海')>=3&&checks.trip[1](a)>=10],
  ['土地的名字','有人在地圖上把這塊田寫成你的名字。你沒有改，只在旁邊加上所有來幫忙的人。','至少四次選擇了土，農務經驗 500',a=>lean(a.saga,'土')>=4&&a.home.xp[0]>=500],
  ['滿座的長桌','椅子不夠，大家就坐在地上。那頓飯從傍晚吃到隔天，沒有人先走。','至少四次選擇了人，做過 40 道料理',a=>lean(a.saga,'人')>=4&&checks.meal[1](a)>=40],
  ['不眠的燈塔','你認得海裡每一種影子。夜裡有船迷路時，守燈的人會先來敲你的門。','認識 60 種魚，救回 5 艘船',a=>checks.fish[1](a)>=60&&a.seafaring.rescues>=5],
  ['十二座港','十二件紀念品排成一圈，中間空著。你把郵袋放進去，剛剛好。','收齊 12 件島嶼紀念品',a=>checks.keep[1](a)===12],
  ['三百件小事','沒有一件算得上大事。可是整個鎮都記得，那陣子好像什麼都比較順利。','完成全部 300 件委託',a=>checks.done[1](a)===300],
  ['貓先知道的','牠早就讀過那一百封信了。信角上的牙印，就是牠蓋的章。','貓咪三門課都學滿',a=>a.homestead.cat.slice(0,3).every(n=>n>=3)],
  ['兩個人的早餐','桌上有兩杯茶，一封還沒拆的信。你們決定吃完再看。','和伴侶一起生活',a=>a.kin.partner>=0],
  ['最後一間亮著的店','整條街都熄燈了，只有你還在聽最後一位客人說話。','讓 60 位客人完全滿意',a=>checks.perfect[1](a)>=60],
  ['月鯨的歌','牠浮上來的時候，你聽懂了。歌裡唱的是一個郵差的名字。','至少四次選擇了夢，走完潮燈祭的三十頁故事',a=>lean(a.saga,'夢')>=4&&a.story.page===30],
  ['下一位郵差','春天，有個背著空郵袋的人站在路口張望。你走過去，說了你聽過的第一句話：「歡迎。」','住滿一年（112 天），和 50 位居民成為朋友',(a,s)=>s.day>=112&&checks.heart[1](a)>=50]
 ].map(([title,text,need,test])=>({title,text,need,test}))

 const start=()=>({stage:0,picks:Array(10).fill(-1),ends:Array(12).fill(0)})
 const num=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max
 function valid(d,day=1e9){
  return !!d&&Object.keys(d).length===3&&num(d.stage,total)&&Array.isArray(d.picks)&&d.picks.length===10&&Array.from(d.picks).every((k,i)=>i<Math.floor(d.stage/10)?num(k,1):k===-1)
   &&Array.isArray(d.ends)&&d.ends.length===12&&Array.from(d.ends).every(n=>num(n,day)&&(!n||d.stage===total))
 }
 const goal=k=>{const {check,n}=letters[k];return checks[check][0].replace('{n}',n)}
 const count=(a,s,k)=>checks[letters[k].check][1](a,s)
 const can=(a,s)=>a.saga.stage<total&&count(a,s,a.saga.stage)>=letters[a.saga.stage].n
 const pay=k=>k%10===9?100+Math.floor(k/10)*20:12+Math.floor(k/10)*4
 function act(a,s,op,j=-1){
  const d=structuredClone(a.saga),home=structuredClone(a.home)
  if(op==='read'){
   if(!can(a,s))return false
   if(d.stage%10===9){if(!num(j,1))return false;d.picks[Math.floor(d.stage/10)]=j}
   home.coins+=pay(d.stage);d.stage++
  }else if(op==='end'){
   if(!endings[j]||d.stage<total||d.ends[j]||!endings[j].test(a,s))return false
   d.ends[j]=s.day;home.coins+=80
  }else return false
  if(!valid(d,s.day)||!num(home.coins,1e12))return false
  a.saga=d;a.home=home
  return true
 }

 // Pictures.
 const papers=['#fffaf0','#e8d8b0','#d8ecf4','#fbe4c0','#e4f0d4','#fff0f0','#cfe8ea','#fbe8f0','#2a3468','#fff6dc']
 const skies=[['#bfe6f0','#a8d88a'],['#f3d99a','#b98a4a'],['#a8dcec','#2f86a8'],['#f8d8a8','#c98a55'],['#cfeabf','#8cc474'],['#f0d8e0','#c9a08a'],['#9fd0e0','#24708e'],['#c8f0e0','#7fc49a'],['#1a2452','#2a2f50'],['#ffe0a8','#d99a45']]
 function envelope(x,y,k,open=1,time=0){
  const col=papers[k],dark=k===8,edge=dark?'#6f7ac0':'#c9a878'
  box(x-31,y-19,62,40,ink);box(x-30,y-18,60,38,dark?'#1f2850':'#f0d9b0')
  if(open){box(x-25,y-37+Math.round(sin(time*2)),50,40,ink);box(x-24,y-36+Math.round(sin(time*2)),48,40,col);for(let j=0;j<5;j++)box(x-19,y-30+j*5+Math.round(sin(time*2)),30-j*j%4*5,1,dark?'#8fa0f0':'#a5714a')}
  for(let j=0;j<20;j++){box(x-30+j*1.5,y+20-j,1.5,j,dark?'#28346a':'#e6cb9c');box(x+29-j*1.5,y+20-j,1.5,j,dark?'#28346a':'#e6cb9c')}
  line(x-30,y-17,x,y+4,edge);line(x+29,y-17,x,y+4,edge)
  box(x-30,y+1,60,19,dark?'#1f2850':'#f0d9b0');line(x-30,y+19,x-1,y+1,edge);line(x+29,y+19,x+1,y+1,edge)
  oval(x,y+5,7,7,'#8f2a30');oval(x,y+4,6,6,'#d4513f');box(x-3,y+2,7,4,cream);line(x-3,y+2,x,y+4,'#d4513f');line(x+3,y+2,x,y+4,'#d4513f')
 }
 function backdrop(k,time){
  const [a,b]=skies[k];box(0,0,200,90,a);box(0,62,200,28,b)
  if(k===8)for(let j=0;j<34;j++)if(sin(time*1.4+j*2)>-.5)box(j*47%200,j*29%60,1,1,'#fff7dc')
  if([0,4,7].includes(k))for(let j=0;j<8;j++){seed=j*7+k;tree(12+j*26+(j%2)*5,66,6,k===7?2:0)}
  if(k===1)for(let j=0;j<28;j++){const u=j*7.4+Math.round(sin(time+j)*1);box(u,50+j%3,2,16,'#e8c04a');box(u-1,48+j%3,4,5,'#ffe27a')}
  if(k===2||k===6)for(let j=0;j<20;j++)box((j*37+time*7)%200,65+j*5%24,9,1,'#c8f4f0')
  if(k===6)Seafaring.ship(34,68+Math.round(sin(time*1.5)),{hull:1,paint:[0,0,0]},time)
  if(k===3)for(let j=0;j<5;j++){box(8+j*42,40,24,24,'#8a5a3a');box(10+j*42,44,20,14,'#ffd27a');for(let q=0;q<5;q++)box(19+j*42+Math.round(sin(q+time*2+j)*2),36-q*4,3,2,'#ffffff90')}
  if(k===4){Homestead.beast(28,70,[0,0,1,3,3]);Homestead.beast(172,72,[5,1,0,3,3])}
  if(k===5)for(const [j,u] of [[2,28],[8,172]]){c.save();c.translate(u,76);c.scale(.8,.8);Townsfolk.stall(j,0,0,time);c.restore()}
  if(k===9)for(let j=0;j<11;j++)Townsfolk.draw(j*9,8+j*18.5,68+(j%2)*5,0,time+j)
 }
 function mailbox(x,y,time,ready){
  oval(x,y+1,11,3,'#18444855');box(x-3,y-14,6,15,ink);box(x-2,y-14,4,14,'#a5714a')
  box(x-11,y-31,22,18,ink);box(x-10,y-30,20,16,'#d4513f');box(x-10,y-30,20,4,'#f07a5a');box(x-7,y-23,14,2,ink);box(x-4,y-19,8,4,cream);line(x-4,y-19,x,y-17,'#a5714a');line(x+4,y-19,x,y-17,'#a5714a')
  const up=ready?Math.round(sin(time*5)):8;box(x+11,y-35+up,2,12,ink);box(x+12,y-36+up,8,6,ink);box(x+13,y-35+up,6,4,'#ffd35d')
  if(ready){box(x-6,y-28,10,6,cream);line(x-6,y-28,x-1,y-25,'#a5714a');line(x+3,y-28,x-1,y-25,'#a5714a');for(let j=0;j<3;j++)if(sin(time*4+j*2)>0)box(x-13+j*12,y-40-j%2*4,2,2,'#fff2a8')}
 }
 const folk=(n,x,y,gap,time,pose)=>{for(let j=0;j<n;j++)Townsfolk.draw((j*13+n*7)%100,x+j*gap,y+(j%3)*3,0,time+j,0,1,pose&&j%2===0?{name:pose,t:(time/1.5+j*.2)%1}:null)}
 const me=(x,y,time,pose,dx=0)=>Wardrobe.figure(x,y,Wardrobe.current(),0,time,dx,dx?0:1,pose?{name:pose,t:(time/1.5)%1}:null)
 function finale(k,time){
  const night=()=>{box(0,0,200,90,'#172048');for(let j=0;j<40;j++)if(sin(time*1.4+j*2)>-.5)box(j*47%200,j*23%50,1,1,'#fff7dc')}
  if(k===0){backdrop(9,time);me(100,84,time,'cheer');return}
  if(k===1){c.save();c.scale(1.25,1.08);Seafaring.scene(7,time);c.restore();Seafaring.ship(100,72+Math.round(sin(time*1.5)),{...arch.seafaring,hull:Math.max(2,arch.seafaring.hull)},time);for(let j=0;j<5;j++){const u=(j*46+time*14)%230-15,v=14+j*7%22+Math.round(sin(time*2+j)*3);box(u-4,v-3,9,6,ink);box(u-3,v-2,7,4,cream);line(u-3,v-2,u,v,'#d4513f')}return}
  if(k===2){box(0,0,200,90,'#f8d48a');oval(150,26,15,15,'#fff2c0');box(0,44,200,46,'#8a5a3a');for(let r=0;r<5;r++)for(let j=0;j<27;j++){const u=j*7.6+(r%2)*3+Math.round(sin(time+j+r)),v=48+r*9;box(u,v-5,2,9,'#c9952e');box(u-1,v-8,4,5,'#ffdf70')}me(70,80,time,'reap');folk(4,110,76,20,time);return}
  if(k===3){box(0,0,200,90,'#f0a868');box(0,56,200,34,'#a8bf6a');for(let j=0;j<9;j++){line(j*25,8+Math.round(sin(j)*3),j*25+25,8+Math.round(sin(j+1)*3),ink);oval(12+j*25,15,4,5,['#ffd35d','#f07a5a','#fff2c0'][j%3])}folk(9,20,52,20,time);box(8,54,184,14,ink);box(9,55,182,4,'#ffe6b8');box(9,59,182,8,'#c98a55');for(let j=0;j<11;j++)oval(18+j*17,55,5,2,['#e2495f','#fff6dc','#7fbf5a'][j%3]);folk(8,30,82,20,time,'cheer');return}
  if(k===4){night();box(0,52,200,38,'#12305a');box(94,8,14,46,ink);for(let j=0;j<44;j++)box(95,10+j,12,1,(j>>3)%2?'#d4513f':cream);oval(101,8,8,7,'#ffd35d');const q=time*.8;for(let j=2;j<34;j++){c.globalAlpha=.3-j*.008;const u=101+Math.cos(q)*j*4,v=8+sin(q)*j*1.1;oval(u,v,2+j*.4,1+j*.25,'#fff2a8')}c.globalAlpha=1;for(let j=0;j<7;j++)Seafaring.swim((j*41+time*(6+j))%230-15,60+j*4%26,(j*11+3)%72,.6,time);return}
  if(k===5){box(0,0,200,90,'#2f86a8');for(let j=0;j<30;j++)box((j*37+time*5)%200,j*17%90,6,1,'#7fd0dc80');for(let j=0;j<12;j++){const q=j/12*Math.PI*2+time*.05,u=100+Math.cos(q)*74,v=45+sin(q)*32;oval(u,v+3,11,5,'#ffe8ae');oval(u,v,9,5,['#7ab868','#6a7686','#2f6a50','#f0607a','#5fae5c','#5a7e94','#ffffff','#d4513f','#e0982c','#3f5a98','#8fe0d8','#8a7aa8'][j]);box(u-1,v-9,3,8,ink);box(u,v-9,5,4,'#ffd35d')}envelope(100,50,0,0,time);return}
  if(k===6){backdrop(0,time);folk(10,10,82,20,time,'wave');for(let j=0;j<26;j++){const u=(j*43+Math.round(sin(time+j)*6)+200)%200,v=(j*29+time*11)%74;box(u-3,v-2,7,5,ink);box(u-2,v-1,5,3,papers[j%8])}return}
  if(k===7){night();oval(150,24,15,15,'#fff2c0');for(let j=0;j<26;j++)box(20+j*1.6,62-j,160-j*3.2,1,j%4?'#7a4048':'#9a5458');box(20,62,160,28,'#4a3048');for(const [j,u] of [[0,62],[1,82],[2,100],[3,118],[4,136]])Homestead.cat(u,38+Math.abs(u-100)*.06,j===2?arch.homestead.cat[3]:j%6,0,0,0,time+j);for(const u of [44,140]){box(u,68,14,14,'#ffd27a');box(u+6,68,1,14,ink)}return}
  if(k===8){box(0,0,200,90,'#e8c9a0');box(64,8,72,40,ink);box(66,10,68,36,'#9fdcea');oval(120,20,7,7,'#fff2c0');box(66,34,68,12,'#2f93b0');box(99,10,2,36,ink);me(74,78,time,null,1);const p=arch.kin.partner;person(126,78,4+Math.max(0,p),0,time,-1,0);box(84,62,32,5,ink);box(85,62,30,3,'#fff6e0');box(98,67,4,14,ink);for(const u of [90,106]){box(u,57,6,5,cream);box(u+1+Math.round(sin(time*3)),52,2,3,'#ffffff')}box(96,59,9,3,cream);return}
  if(k===9){night();box(0,66,200,24,'#4a4058');for(const [j,u] of [[1,34],[6,166]]){c.save();c.globalAlpha=.45;c.translate(u,72);c.scale(.8,.8);Townsfolk.stall(j,0,0,0);c.restore()}oval(100,60,46,30,'#ffd35d30');Townsfolk.stall(9,100,78,time);me(66,84,time);return}
  if(k===10){c.save();c.scale(1.25,1.08);Seafaring.scene(9,time);c.restore();for(let j=0;j<6;j++){const v=48-j*7-(time*5)%7;c.globalAlpha=1-j*.15;box(118+Math.round(sin(j+time)*8),v,3,2,'#fff2c0');box(121+Math.round(sin(j+time)*8),v-6,1,8,'#fff2c0')}c.globalAlpha=1;me(160,84,time,null,-1);return}
  box(0,0,200,90,'#ffd9b0');oval(100,40,24,24,'#fff2c8');box(0,56,200,34,'#a8c878');for(let j=0;j<34;j++)box(100-3-j*.7,56+j,6+j*1.4,1,'#e8c890');for(const u of [18,40,160,184]){seed=u;tree(u,64,8,2)}Townsfolk.draw(23,100,66+Math.round(sin(time)),Math.round(sin(time*8)),time);me(66,84,time,'wave')
 }

 // Screens.
 const go=(sh,text,...args)=>sh.act(()=>act(arch,s,...args),text)
 let page=-1
 function open(tab=0){page=-1;return Sheet.open({id:'saga',title:'一百封信',tabs:['現在這一封','信件盒','結局'],tab,paint:sh=>[read,shelf,finish][sh.tab](sh)})}
 function read(sh){
  const d=arch.saga,k=d.stage,ch=Math.min(9,Math.floor(k/10)),r=chapters[ch],view=sh.canvas(sh.row('hero'),200,90,()=>{},r.title)
  const over=k>=total,paintView=()=>Sheet.ink(view,()=>{const t=Motion.calm()?0:performance.now()/1000;if(over)return finale(0,t);backdrop(ch,t);c.save();c.translate(100,60);c.scale(1.2,1.2);envelope(0,0,ch,1,t);c.restore()})
  paintView();sh.every(110,paintView)
  if(over){
   sh.el(sh.body,'p','一百封信都讀完了。每一位居民都寫了一封，信件盒裡看得到是誰寫的。','say')
   sh.button(sh.row(),'看看結局',()=>{sh.tab=2;sh.draw()},{cls:'main'});return
  }
  const m=letters[k],now=count(arch,s,k),ok=now>=m.n
  sh.el(sh.body,'h3','第 '+(ch+1)+' 章　'+r.title+'　'+(k%10+1)+' / 10')
  if(k%10===0)sh.el(sh.body,'p',r.intro)
  sh.el(sh.body,'p','第 '+(k+1)+' 封〈'+m.name+'〉\n'+m.text,'say').style.whiteSpace='pre-line'
  sh.el(sh.body,'p','信末沒有署名，只有一行小字：'+goal(k)+'。（'+Math.min(now,m.n)+' / '+m.n+'）')
  const bar=sh.el(sh.body,'div','','bar'),fill=sh.el(bar,'i');fill.style.width=Math.min(100,now/m.n*100)+'%'
  const row=sh.row()
  if(k%10===9&&ok){
   sh.el(sh.body,'h3',r.ask)
   const pick=sh.row();r.choices.forEach((x,j)=>sh.button(pick,x.name,()=>go(sh,()=>{Harbor.perform('cheer');chime();return x.text+'　+'+pay(k)+' 貝幣'},'read',j),{cls:'main'}));return
  }
  if(ok)sh.button(row,'收好這封信　+'+pay(k)+' 貝幣',()=>go(sh,()=>{chime([523,659,784]);return '收好了。下一封信自己滑了出來。'},'read'),{cls:'main'})
  const way=checks[m.check][2]
  if(!ok&&way)sh.button(row,'帶我去',()=>{sh.close();way()},{cls:'main'})
 }
 function shelf(sh){
  const d=arch.saga
  if(page<0)page=Math.min(9,Math.floor(d.stage/10))
  sh.el(sh.body,'p','讀過 '+d.stage+' / 100 封。你的選擇：'+traits.map(t=>t+' '+lean(d,t)).join('　'))
  const nav=sh.row();chapters.forEach((r,k)=>sh.button(nav,(k+1)+' '+(k*10<=d.stage?r.title:'？'),()=>{page=k;sh.draw()},{on:k===page,off:k*10>d.stage}))
  const grid=sh.row('cards wide'),over=d.stage>=total
  chapters[page].letters.forEach((m,j)=>{
   const k=page*10+j,got=k<d.stage,who=town().people.findIndex(p=>p.name===m.from)
   const e=sh.card(grid,'第 '+(k+1)+' 封'+(got?' 〈'+m.name+'〉':''),got?m.text+(over?'\n—— '+m.from:''):k===d.stage?'正在讀':'還沒寄到',()=>{const [a,b]=skies[page];box(0,0,96,48,got?a:'#cfc8bc');box(0,38,96,10,got?b:'#b8b0a4');c.save();c.translate(over?30:48,30);c.scale(.62,.62);envelope(0,0,page,got?1:0);c.restore();if(over)Townsfolk.draw(who,72,44)},96,48)
   if(!got)e.classList.add('dim');if(over)e.classList.add('gold')
  })
  if(d.picks[page]>=0){const x=chapters[page].choices[d.picks[page]];sh.el(sh.body,'p',chapters[page].ask+'　你選了「'+x.name+'」。'+x.text)}
 }
 let watching=-1
 function finish(sh){
  const d=arch.saga,over=d.stage>=total
  if(watching>=0&&d.ends[watching]){
   const view=sh.canvas(sh.row('hero'),200,90,()=>{},endings[watching].title),k=watching,paintView=()=>Sheet.ink(view,()=>finale(k,Motion.calm()?0:performance.now()/1000))
   paintView();sh.every(110,paintView);sh.el(sh.body,'h3',endings[k].title);sh.el(sh.body,'p',endings[k].text,'say')
  }
  sh.el(sh.body,'p','收進相簿 '+some(d.ends)+' / 12 個結局。每個結局都看你怎麼過日子，收藏之後可以繼續生活，再去找下一個。'+(over?'':'讀完一百封信後開放。'))
  const grid=sh.row('cards wide')
  endings.forEach((r,k)=>{
   const got=d.ends[k],ok=over&&r.test(arch,s),e=sh.card(grid,got||ok?r.title:'結局 '+(k+1),r.need+(got?'\n第 '+got+' 天收藏':''),()=>{if(got)finale(k,2);else{box(0,0,200,90,'#cfc8bc');c.save();c.translate(100,48);envelope(0,0,k%10,0);c.restore()}},200,90)
   if(got)e.classList.add('gold');else if(!ok)e.classList.add('dim')
   if(got)sh.button(e,'再看一次',()=>{watching=k;sh.draw();sh.dialog.scrollTop=0})
   else if(ok)sh.button(e,'打開結局　+80 貝幣',()=>{watching=k;go(sh,()=>{chime();sh.dialog.scrollTop=0;return '收進相簿了。'},'end',k)},{cls:'main'})
  })
 }
 const brief=()=>{const k=arch.saga.stage;return k>=total?'一百封信都讀完了':goal(k)+(can(arch,s)?'　可以收信':' '+Math.min(count(arch,s,k),letters[k].n)+'/'+letters[k].n)}
 return {chapters,letters,checks,endings,start,valid,act,can,count,goal,lean,open,brief,mailbox,finale,envelope}
})()
if(typeof module!=='undefined')module.exports=Saga
