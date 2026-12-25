'use strict'
// What the years leave behind: a yearly gathering that shapes the next year, neighbours who move and change trades,
// a hamlet that grows one family at a time, and the chronicle of it all.
const Annals=(()=>{
 const node=typeof module!=='undefined',num=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m,sum=v=>v.reduce((a,b)=>a+b,0)
 const hash=(...v)=>{let n=2166136261;for(const x of v)n=Math.imul(n^(x+211),16777619);n^=n>>>13;n=Math.imul(n,1274126177);return (n^n>>>16)>>>0}
 const folk=()=>node?require('./people.js'):People
 const long=112,span=6,yearOf=day=>Math.floor((day-1)/long)+1,turnOf=day=>Math.floor((day-1)/span)
 const bits=n=>{let k=0;for(;n;n&=n-1)k++;return k}

 // ---- The five prizes. value reads a counter that only ever grows, scale is what a busy year adds to it.
 const prizes=[
  ['田園獎','播種、收成、釀造和照顧作物',500,a=>a.home.xp[0],[20,30,65],'豐收年','作物和花果的賣價多 10%'],
  ['漁獵獎','出海釣魚、潛水和帶回漁獲',450,a=>a.home.xp[1]+a.deep.shots.filter(Boolean).length*8,[53,50,14],'漁汛年','每天多下一竿，魚獲賣價多 5%'],
  ['廚藝獎','料理、烘焙和小舖手藝',300,a=>a.home.xp[3]+a.homestead.meals.length*4+sum(a.counter.made)*3,[70,91,73],'美食年','動物產品的賣價多 15%'],
  ['待人獎','聊天、送禮、完成委託和一起吃飯',150,a=>sum(a.townsfolk.heart)+sum(a.townsfolk.done)*4+a.hearth.shared,[76,75,5],'團圓年','每次和居民聊天，好感多 1'],
  ['探險獎','登島、遠航、潛水和找回遺物',400,a=>a.home.xp[4]+sum(a.shores.found.map(bits))*12+a.deep.dives*6+sum(a.deep.relics.map(bits))*15,[97,56,40],'遠航年','遠航帶回的貝幣多兩成']
 ]
 const purse=[0,150,80,40]
 const count=a=>prizes.map(p=>p[3](a))
 const points=(gain,scale)=>Math.round(100*(1-Math.exp(-Math.max(0,gain)/scale)))
 const rivals=(year,c)=>prizes[c][4].map((who,k)=>[who,44+hash(year,c,k)%47])
 const place=(year,c,mine)=>1+rivals(year,c).filter(([,n])=>n>mine).length
 // Last year's gathering chose what this year is known for.
 const theme=(a,day)=>{const r=a.annals?.past.at(-1);return r&&r[0]===yearOf(day)-1?r[6]:-1}
 const blessed=(a,day,k)=>theme(a,day)===k

 // ---- Neighbours change. Shop keepers may move house but never leave their counter.
 const trades='花店夥計 茶師 信差 船廚 果醬師傅 花藝學徒 燈籠匠 地圖繪製員 鐘錶匠 帆布裁縫 養菇人 樂師 潛水嚮導 說書人 馬夫 蜂蜜採集人 糕點師 望潮員 木屐匠 植物畫家'.split(' ')
 const keepers=[67,6,5,8,19,91,62,68,9,57]
 const moving=['我在{old}住得很好，只是最近一直夢見{new}的窗。','{new}有間空屋，早上曬得到太陽。我想搬去看看。','我想離工作近一點。{new}走路就能到。','隔壁的公雞每天四點叫我起床。{new}安靜一點。']
 const switching=['我{old}做了很多年。最近總想著，如果當{new}會怎麼樣？','昨天幫忙當了一下午的{new}，回家路上一直在笑。','小時候我說過長大要當{new}。現在還來得及嗎？','{old}的工作有人接手了，我想從頭學當{new}。']
 const life=(a,i)=>{const p=folk().list[i],r=a?.annals?.lives.find(e=>e[0]===i);return {...p,job:r&&r[1]>=0?trades[r[1]]:p.job,home:r&&r[2]>=0?r[2]:p.home,trade:r?r[1]:-1}}
 function wish(a,turn){
  const i=hash(turn,11)%100,now=life(a,i),kind=keepers.includes(i)?0:hash(turn,12)%2
  let to=hash(turn,13)%(kind?trades.length:20)
  if(kind?to===now.trade:to===now.home)to=(to+1)%(kind?trades.length:20)
  const old=kind?now.job:folk().districts[now.home],name=kind?trades[to]:folk().districts[to]
  return {i,kind,to,old,name,text:(kind?switching:moving)[hash(turn,14)%4].replace('{old}',old).replaceAll('{new}',name)}
 }
 const mind=(a,turn)=>a.annals.said[0]===turn&&a.annals.said[1]?a.annals.said[1]===1:hash(turn,15)%5<2

 // ---- The hamlet: twelve lots, twelve families, each with three things to tell.
 const lots=Array.from({length:12},(_,k)=>[137+k%4*6,96+Math.floor(k/4)*6])
 const families=[
  ['梧桐','木偶師','霧笛礁',['我們一家四口，外加十一個木偶。船長說木偶不用買票。','孩子今天跟隔壁換了一顆蛋。用一個木偶換的，我覺得很划算。','第一場戲演完了。最後一排坐著一隻貓，從頭看到尾。']],
  ['阿嬌姨','豆腐師傅','松脂島',['那邊的水太硬，做不出嫩豆腐。這裡的溪水一喝就知道可以。','石磨昨天才到，搬的人比磨還喘。','早上五點，整條巷子都有豆香。你聞到了嗎？']],
  ['阿洄','修鐘人','沉鐘城',['我那座城的鐘都在水裡。想聽聽看會響的鐘。','我把廣場的鐘撥準了三分鐘，全鎮的人都遲到了。','我決定讓它慢三分鐘。這裡的時間本來就比較慢。']],
  ['白露','織毯人','極光臺',['我從下雪的地方來。第一次看到這麼多種綠色。','我把這裡的麥田織進去了，紅色那一點是你家屋頂。','毯子賣掉了，買的人說要鋪在新生兒的床邊。']],
  ['石頭','採石工','白鹽港',['我話不多。我太太會補充。','院子圍好了。每一塊石頭都認識旁邊那塊。','有人說我變愛講話了。是嗎？']],
  ['蘋果','果農','風箏丘',['風太大，蘋果都長歪了。聽說這裡的風講道理。','種下去了，三棵。隔壁說要五年。我說我不趕時間。','今年結了一顆。一顆！切成十二片，一家一片。']],
  ['阿默','點字書匠','無名驛',['我看不見，不過這裡的路很好認。麵包店、磨坊、海，順序是這樣。','我做了一本港口的書。用摸的，浪是一排小點。','孩子們排隊來摸那本書，然後閉著眼睛走回家。']],
  ['南星','草藥師','月鯨海',['行李裡一半是種子，一半是忘了帶什麼的清單。','有人咳嗽的時候會先想到我了，這大概就叫住下來。','我把藥草園的門拆了。反正大家都從籬笆那邊進來。']],
  ['丁丁','氣球匠','紅帆埠',['我爸說不准帶氣球上船，所以我帶了一百個還沒吹的。','昨天飛走一個紅的。守塔的說，它繞了燈塔兩圈才走。','今天有人把紅氣球還給我。他說是從麥田撿到的。']],
  ['琥珀婆','說夢人','琥珀林',['你昨晚夢到海，對吧？不用告訴我，看鞋子就知道。','這條巷子的人最近都做一樣的夢，夢裡在排隊買麵包。','我好久沒做夢了。後來想想，可能是白天就夠了。']],
  ['帆帆','船模師','珊瑚灣',['我做船，但我會暈船。所以我做小的。','把你的船也做了一艘，連刮痕都有。','有個孩子問我，小船要開去哪裡。我說，先到窗台。']],
  ['冬至','湯圓師傅','極光臺',['一年只有一天大家會想到我，我想搬到一個每天都可以的地方。','今天賣完了。不是冬天也賣完了。','我改名字了，不過招牌太貴，還是叫冬至。']]
 ].map(([name,job,from,lines])=>({name,job,from,lines}))
 const told=[0,5,14],thanks=[10,20,40]
 const room=(a,s)=>Math.min(12,2+Math.floor(s.day/21)+s.built.filter(Boolean).length+Math.floor(sum(a.townsfolk.heart)/80)+Math.min(3,a.annals.past.length))
 const waiting=(a,s)=>{const d=a.annals,n=d.folks.length;return n<room(a,s)&&(!n||s.day>=d.folks[n-1][1]+4)?n:-1}
 const chapter=(d,k,day)=>{const r=d.folks[k];return r&&r[2]<3&&day>=r[1]+told[r[2]]}
 const people=a=>100+a.annals.folks.length

 const start=()=>({year:0,base:[0,0,0,0,0],past:[],turn:0,said:[0,0],lives:[],folks:[],log:[]})
 const keys=Object.keys(start())
 const rows=(v,max,fn)=>Array.isArray(v)&&v.length<=max&&Array.from(v).every((r,k)=>Array.isArray(r)&&fn(r,k)&&Array.from(r).every(Number.isSafeInteger))
 function valid(d,day=1e9){
  if(!d||typeof d!=='object'||Object.keys(d).length!==keys.length||!keys.every(k=>Object.hasOwn(d,k)))return false
  return num(d.year,yearOf(day))&&Array.isArray(d.base)&&d.base.length===5&&Array.from(d.base).every(n=>num(n,1e12))&&num(d.turn,turnOf(day))
   &&rows(d.past,30,(r,k)=>r.length===7&&num(r[0],yearOf(day))&&r[0]>0&&(!k||d.past[k-1][0]<r[0])&&r.slice(1,6).every(n=>num(n,4)&&n)&&r[6]>=-1&&r[6]<5)
   &&Array.isArray(d.said)&&d.said.length===2&&num(d.said[0],turnOf(day))&&num(d.said[1],2)
   &&rows(d.lives,100,r=>r.length===3&&num(r[0],99)&&r[1]>=-1&&r[1]<trades.length&&r[2]>=-1&&r[2]<20&&!(keepers.includes(r[0])&&r[1]>=0))&&new Set(d.lives.map(r=>r[0])).size===d.lives.length
   &&rows(d.folks,12,(r,k)=>r.length===3&&num(r[0],11)&&num(r[1],day)&&r[1]>0&&num(r[2],3)&&(!k||d.folks[k-1][1]<=r[1]))&&new Set(d.folks.map(r=>r[0])).size===d.folks.length
   &&rows(d.log,80,(r,k)=>r.length===4&&num(r[0],day)&&r[0]>0&&num(r[1],3)&&num(r[2],1e6)&&num(r[3],1e6)&&(!k||d.log[k-1][0]<=r[0]))
 }
 function note(d,...row){d.log.push(row);if(d.log.length>80)d.log.shift()}
 // Every morning: who made up their mind, and whether a year has just ended.
 function wake(a,s){
  const d=structuredClone(a.annals),home=structuredClone(a.home),day=s.day
  // An older save starts counting today. A new one counts from its very first day.
  if(!d.year){d.year=yearOf(day);if(day>2)d.base=count(a);d.turn=turnOf(day)}
  if(turnOf(day)>d.turn){
   const w=wish(a,d.turn)
   if(mind(a,d.turn)){
    const r=d.lives.find(e=>e[0]===w.i)??[w.i,-1,-1];if(!d.lives.includes(r))d.lives.push(r)
    r[w.kind?1:2]=w.to;note(d,day,w.kind,w.i,w.to)
   }
   d.turn=turnOf(day)
  }
  if(yearOf(day)>d.year){
   const now=count(a),places=prizes.map((p,c)=>place(yearOf(day)-1,c,points(now[c]-d.base[c],p[2])))
   d.past.push([yearOf(day)-1,...places,-1]);if(d.past.length>30)d.past.shift()
   home.coins=Math.min(1e12,home.coins+sum(places.map(n=>purse[n]??0)));note(d,day,3,yearOf(day)-1,places.filter(n=>n===1).length)
   d.year=yearOf(day);d.base=now
  }
  if(!valid(d,day))return false
  a.annals=d;a.home=home
  return true
 }
 function act(a,s,op,i=0){
  const d=structuredClone(a.annals),day=s.day;let coins=0,town=null
  if(!valid(d,day))return false
  if(op==='theme'){const r=d.past.at(-1);if(!num(i,4)||!r||r[0]!==yearOf(day)-1||r[6]>=0)return false;r[6]=i}
  else if(op==='advise'){
   if(i!==1&&i!==2||d.said[0]===turnOf(day)&&d.said[1])return false
   d.said=[turnOf(day),i];town=structuredClone(a.townsfolk);const w=wish(a,turnOf(day));town.heart[w.i]=Math.min(20,town.heart[w.i]+1)
  }else if(op==='welcome'){
   const k=waiting(a,s);if(k<0||!num(i,11)||d.folks.some(r=>r[0]===i))return false
   d.folks.push([i,day,0]);note(d,day,2,k,i)
  }else if(op==='hear'){if(!chapter(d,i,day))return false;coins=thanks[d.folks[i][2]];d.folks[i][2]++}
  else return false
  if(!valid(d,day)||a.home.coins+coins>1e12)return false
  a.annals=d;a.home.coins+=coins;if(town)a.townsfolk=town
  return true
 }

 // ---- Pictures.
 const roofs=[['#ffa270','#e95146','#b9373f'],['#8fd0dc','#3f86a5','#2c6d78'],['#b8dc8a','#6a9f4a','#4a7a3a'],['#f4c8dc','#c8769a','#a2567c'],['#ffd98a','#d99a35','#a8742f'],['#c8b8f0','#8a6ad0','#6a4cab']]
 const look=k=>{const h=n=>hash(k,n,53);return [h(1)%9,h(2)%16,h(3)%8,h(4)%16,[8,3,4,14][h(5)%4],h(6)%6,h(7)%10,h(8)%6,h(9)%5,h(10)%16,h(11)%16,h(12)%6,h(13)%16,h(14)%6,h(15)%16]}
 const looks=families.map((_,k)=>look(k))
 const draw=(k,x,y,step=0,time=0,dx=0,dy=1,pose=null)=>Wardrobe.figure(x,y,looks[k],step,time,dx,dy,pose)
 function sketch(k,x,y,t=0,snow=false){
  cottage(x,y,roofs[hash(k,3)%6])
  if(snow)for(let j=0;j<7;j++)box(x-19-j,y-48+j,39+j*2,1,'#f6fbff')
  for(let j=0;j<3;j++){const p=(t*.35+j/3)%1;c.globalAlpha=(1-p)*.6;oval(x+17+Math.round(sin(t+j)*2),y-54-p*16,2+p*3,2+p*2,'#ffffff');c.globalAlpha=1}
  // Each family puts something of its own next to the door.
  const u=x+(k%2?-31:32)
  switch(k){
   case 0:box(u-6,y-15,13,15,ink);box(u-5,y-14,11,13,'#a4452c');box(u-3,y-10,7,7,'#fffaf0');oval(u,y-7,2,2,'#e2795a');break
   case 1:oval(u,y-3,8,4,ink);oval(u,y-4,7,3,'#c8c8d4');oval(u,y-8,6,3,ink);oval(u,y-9,5,2,'#e0e0ea');break
   case 2:box(u-1,y-16,3,16,wood);oval(u,y-18,6,6,ink);oval(u,y-18,5,5,'#fffaf0');line(u,y-18,u+Math.round(sin(t)*3),y-18-Math.round(cos(t)*3),ink);break
   case 3:for(const j of [-8,8])box(u+j,y-18,2,18,wood);box(u-8,y-18,18,2,wood);box(u-6,y-16,14,13,'#c1512f');for(let j=0;j<3;j++)box(u-6,y-14+j*4,14,1,'#ffd98a');break
   case 4:for(const [a,b,r] of [[-6,0,5],[4,0,6],[-1,-6,5]]){oval(u+a,y+b-3,r,r-1,ink);oval(u+a,y+b-4,r-1,r-2,'#a8a0b4')}break
   case 5:box(u-1,y-12,3,12,wood);oval(u,y-17,9,8,ink);oval(u,y-18,8,7,'#6fb05a');for(const [a,b] of [[-4,-18],[3,-21],[2,-14]])oval(u+a,y+b,1,1,'#e2495f');break
   case 6:box(u-8,y-10,17,10,ink);box(u-7,y-9,15,8,'#e8d8b0');for(let j=0;j<8;j++)box(u-5+j%4*4,y-7+(j>>2)*3,1,1,wood);break
   case 7:for(let j=-2;j<3;j++){box(u+j*4,y-9+j%2*2,1,9,'#4f8a4e');oval(u+j*4,y-10+j%2*2,2,2,['#8a6ad0','#ffd35d','#e2798f'][(j+2)%3])}break
   case 8:for(let j=0;j<3;j++){const b=Math.round(sin(t*1.6+j*2)*2);line(u,y-2,u-6+j*6,y-20+b,'#fffaf0');oval(u-6+j*6,y-24+b,4,5,ink);oval(u-6+j*6,y-24+b,3,4,['#e2495f','#ffd35d','#3f86b5'][j])}break
   case 9:box(u-1,y-14,3,14,wood);oval(u,y-17,6,6,ink);oval(u,y-17,5,5,'#ffb84a');oval(u,y-17,2,2,'#fff2c0');break
   case 10:box(u-8,y-6,17,6,wood);for(let j=0;j<7;j++)box(u-6+j,y-9+j%7*.4,13-j*2,1,'#a5663c');box(u,y-19,1,10,ink);for(let j=0;j<7;j++)box(u+1,y-18+j,j,1,'#fffaf0');break
   default:oval(u,y-4,9,5,ink);oval(u,y-5,8,4,'#e2795a');oval(u,y-7,6,2,'#fffaf0');for(const a of [-3,0,3])oval(u+a,y-7,1,1,'#f4b8c8')
  }
 }
 function plot(x,y,t){
  for(const [a,b] of [[-24,-26],[24,-26],[-24,0],[24,0]]){box(x+a-1,y+b-9,4,10,ink);box(x+a,y+b-8,2,8,'#c98a55')}
  for(const b of [-32,-6])for(let j=0;j<48;j+=3)box(x-22+j,y+b+Math.round(sin(j/7.6)*1.5),2,1,'#fff0c8')
  box(x-1,y-15,3,13,wood);box(x-12,y-25,25,12,ink);box(x-11,y-24,23,10,'#e8c48c');for(let j=0;j<3;j++)box(x-8,y-22+j*3,17-j*4,1,'#8a5030')
 }
 // Lanes and little gardens under the houses.
 function lanes(ox,oy){
  const season=Letters.season(),T=16
  for(const v of [97,103,109]){const a=130*T-ox-8,b=v*T-oy-8;box(a,b,28*T,2*T,'#c99a5e');box(a,b+1,28*T,2*T-2,'#e8cf9c');for(let j=0;j<70;j++)box(a+(j*53)%446,b+3+j*17%25,3,1,j%2?'#d4b57c':'#f6e4bc')}
  const x=132*T-ox-8,y=97*T-oy-8;box(x,y,2*T,13*T,'#e8cf9c');for(let j=0;j<24;j++)box(x+(j*11)%28,y+j*37%204,3,1,'#d4b57c')
  for(const [u,v] of lots)for(let j=0;j<6;j++){const a=u*T-ox-34+j*13,b=v*T-oy-36+j%2*3;box(a,b,1,4,'#4f8a4e');oval(a,b,1,1,[['#ffb0c8','#ffd35d'],['#ffffff','#e2795a'],['#e2795a','#ffd35d'],['#ffffff','#cfe8f8']][season][j%2])}
 }
 function gate(x,y,time){
  shadow(x,y,18);for(const j of [-16,14]){box(x+j-1,y-44,5,45,ink);box(x+j,y-43,3,43,'#a5663c')}box(x-22,y-48,45,14,ink);box(x-21,y-47,43,12,'#fffaf0');box(x-21,y-47,43,2,'#c1512f')
  for(const j of [-12,0,12]){for(let i=0;i<4;i++)box(x+j-1-i,y-44+i,3+i*2,1,['#e95146','#3f86a5','#6a9f4a'][j/12+1]);box(x+j-3,y-40,7,4,'#f6b369');box(x+j,y-39,2,3,wood)}
  for(let j=0;j<5;j++){const b=Math.round(sin(time*2+j)*1);box(x-18+j*9,y-34+b,5,5,['#e2495f','#ffd35d','#6fb05a','#3f86b5','#e2798f'][j]);box(x-17+j*9,y-29+b,3,1,ink)}
 }
 function house(k,x,y,time){const d=arch.annals,n=d.folks.findIndex(r=>r[0]===k);n<0?plot(x,y,time):sketch(n,x,y,time,Letters.season()===3)}
 // The stone in the square: one line for every year, a gold mark for every first place.
 function stone(x,y,time){
  const past=arch.annals.past;shadow(x,y,17);box(x-15,y-5,31,6,ink);box(x-14,y-4,29,4,'#8f8798')
  box(x-12,y-38,25,34,ink);oval(x,y-38,12,7,ink);box(x-11,y-37,23,32,'#a8a0b4');oval(x,y-37,11,6,'#a8a0b4');box(x-11,y-37,3,32,'#c4bccf')
  if(!past.length)for(let j=0;j<4;j++)box(x-6,y-32+j*6,13,1,'#7f7788')
  past.slice(-6).forEach((r,j)=>{for(let i=0;i<5;i++)box(x-7+i*3,y-33+j*5,2,2,['#7f7788','#ffd35d','#e8f0f8','#d99a5e','#7f7788'][r[i+1]])})
  if(past.some(r=>r.slice(1,6).includes(1))&&sin(time*2)>.6){box(x+7,y-40,1,5,'#ffffff');box(x+5,y-38,5,1,'#ffffff')}
 }

 // ---- Who stands where in the hamlet.
 let cache='',seen=[]
 function crowd(d,day,period,free){
  const key=[day,period,d.folks.length].join();if(key===cache)return seen
  cache=key;seen=[];const used=new Set()
  d.folks.forEach(([lot],k)=>{
   const [a,b]=lots[lot];let at=[a,b+1]
   for(let j=0;j<40;j++){const u=a+hash(k,day,period,j)%7-3,v=b+1+hash(k,day,j,period)%2;if(free(u,v)&&!used.has(u+','+v)){at=[u,v];break}}
   used.add(at.join());const [x,y]=at
   seen.push({i:100+k,name:families[k].name,job:families[k].job,x,y,at:{x,y,dx:0,dy:1,path:[],lift:0,to:[x,y],wait:hash(k,8)%40/10}})
  })
  return seen
 }
 const mood=k=>chapter(arch.annals,k,s.day)?'bang':['note','sun','heart'][k%3]
 function visit(k){
  const p=families[k];if(!p||!arch.annals.folks[k])return
  return Sheet.open({id:'settler',title:p.name+'　'+p.job,tabs:[],paint(sh){
   const d=arch.annals,r=d.folks[k],view=sh.canvas(sh.row('hero'),200,80,()=>{},p.name+'的家')
   const paint=()=>Sheet.ink(view,()=>{const t=Motion.calm()?0:performance.now()/1000;box(0,0,200,80,['#cfeef4','#bfe6f4','#ffe2b8','#d8e8f4'][Letters.season()]);box(0,56,200,24,['#a8d88a','#8fd07a','#e8c078','#eef6fa'][Letters.season()]);sketch(k,64,70,t,Letters.season()===3);draw(k,128,74,0,t);Wardrobe.figure(152,75,Wardrobe.current(),0,t,-1,0)})
   paint();sh.every(110,paint)
   sh.el(sh.body,'p','從'+p.from+'搬來，住進新村第 '+(s.day-r[1]+1)+' 天。')
   for(let j=0;j<r[2];j++)sh.el(sh.body,'p','「'+p.lines[j]+'」',j===r[2]-1?'say':'')
   const row=sh.row()
   if(chapter(d,k,s.day))sh.button(row,r[2]?'聽聽近況':'歡迎搬來',()=>sh.act(()=>act(arch,s,'hear',k),'他們硬塞給你一點心意，貝幣 +'+thanks[r[2]]+'。'),{cls:'main'})
   else sh.el(row,'span',r[2]<3?'再過 '+(r[1]+told[r[2]]-s.day)+' 天，會有新的事想告訴你。':'這家人已經是老鄰居了。')
  }})
 }

 // ---- The book itself.
 const go=(sh,text,...args)=>sh.act(()=>act(arch,s,...args),text)
 const named=i=>folk().list[i].name
 const open=(tab=0)=>Sheet.open({id:'annals',title:'回聲鎮志',tabs:['年度盛會','新村','近況','鎮史','相簿','人情'],tab,paint:sh=>[gathering,hamlet,news,history,Snaps.sheet,Ripple.book][sh.tab](sh)})
 const medal=n=>['','金','銀','銅','入圍'][n]
 function gathering(sh){
  const d=arch.annals,last=d.past.at(-1),year=yearOf(s.day),left=year*long-s.day+1,now=count(arch)
  const view=sh.canvas(sh.row('hero'),240,96,()=>{},'年度盛會的舞台')
  const paint=()=>Sheet.ink(view,()=>{
   const t=Motion.calm()?0:performance.now()/1000;box(0,0,240,96,'#2c3560');for(let j=0;j<30;j++)box(j*37%240,j*17%44,1,1,j%3?'#fff7c8':'#8fb4e8');box(0,70,240,26,'#a5663c');box(0,69,240,2,'#ffd98a');for(let j=0;j<16;j++)box(j*16,71,1,25,'#8a5030')
   for(const x of [0,214]){box(x,0,26,72,'#8a2f3a');for(let j=0;j<4;j++)box(x+2+j*7,0,3,72,'#b9434f')}for(let j=0;j<20;j++)oval(6+j*12,6+Math.round(Math.abs(sin(j*.7))*5),2,2,(Math.floor(t*3)+j)%4?['#ffd35d','#ff9ab8','#9fdcea'][j%3]:'#ffffff')
   prizes.forEach((p,c2)=>{const x=46+c2*37,n=last?.[c2+1]??0,who=n===1?-1:last?rivals(last[0],c2).sort((a,b)=>b[1]-a[1])[0][0]:-2;box(x-13,68,27,16,ink);box(x-12,69,25,14,['#6a5f74','#ffd35d','#d8e0e8','#d99a5e','#8f8798'][n]);if(who===-1)Wardrobe.figure(x,68,Wardrobe.current(),0,t,0,1,{name:'joy',t:(t*.5)%1});else if(who>=0)Townsfolk.draw(who,x,68,0,t+c2);c.save();c.translate(x-11,69);c.scale(.46,.4);crest(c2);c.restore()})
  })
  paint();sh.every(120,paint)
  if(last){
   sh.el(sh.body,'h3','第 '+last[0]+' 年的結果')
   sh.el(sh.body,'p',prizes.map((p,c2)=>p[0]+'　'+(last[c2+1]===1?'你拿到金牌':'金牌 '+named(rivals(last[0],c2).sort((a,b)=>b[1]-a[1])[0][0])+'，你'+(last[c2+1]<4?'拿到'+medal(last[c2+1])+'牌':'入圍'))).join('\n')).style.whiteSpace='pre-line'
   if(last[0]===year-1&&last[6]<0){
    sh.el(sh.body,'h3','今年要過成什麼樣的一年？');sh.el(sh.body,'p','全鎮把決定交給你。選定之後，效果會持續到今年最後一天。')
    const grid=sh.row('cards');prizes.forEach((p,k)=>{const e=sh.card(grid,p[5],p[6],()=>crest(k),48,36);sh.button(e,'就這樣過',()=>go(sh,'鐘敲了三下，'+p[5]+'開始了。','theme',k),{cls:'main'})})
   }
  }else sh.el(sh.body,'p','每年最後一天，全鎮會在廣場頒五個獎。你和鄰居比的是這一年做了多少。')
  const at=theme(arch,s.day);if(at>=0){const r=sh.row('line');sh.el(r,'b','今年是'+prizes[at][5]);sh.el(r,'span',prizes[at][6])}
  sh.el(sh.body,'h3','第 '+year+' 年進行中，還有 '+left+' 天')
  prizes.forEach((p,c2)=>{const n=points(now[c2]-(d.year?d.base[c2]:now[c2]),p[2]),r=sh.row('line'),b=sh.el(r,'b',p[0]);b.style.minWidth='5em';const bar=sh.el(r,'div','','bar');bar.style.flex='1';sh.el(bar,'i').style.width=n+'%';sh.el(r,'span',n+' 分');sh.el(r,'small',p[1])})
  sh.el(sh.body,'p','金牌 '+purse[1]+' 貝幣、銀牌 '+purse[2]+'、銅牌 '+purse[3]+'。分數只算今年新增的部分，廣場的石碑會刻下每一年。')
 }
 function crest(k){box(0,0,48,36,['#f4e2a0','#bfe6f4','#ffdcc0','#ffd4dc','#cfd8f4'][k]);if(k===0)for(let j=0;j<5;j++){box(10+j*7,14,1,18,'#8a7a30');oval(10+j*7,11,2,5,'#e8b83a')}else if(k===1)Seafaring.swim(24,19,8,1,0);else if(k===2){oval(24,24,14,6,ink);oval(24,23,13,5,'#fffaf0');oval(24,20,8,5,'#e2795a')}else if(k===3){for(const x of [16,32]){oval(x,14,5,5,'#e2495f');oval(x,24,7,6,'#e2495f')}oval(24,18,4,4,'#ffd35d')}else{box(10,24,28,6,ink);box(12,25,24,4,'#a5663c');box(23,6,2,18,ink);for(let j=0;j<14;j++)box(26,8+j,j*.8,1,'#fffaf0')}}
 function hamlet(sh){
  const d=arch.annals,k=waiting(arch,s),view=sh.canvas(sh.row('hero'),280,120,()=>{},'新村的樣子')
  const paint=()=>Sheet.ink(view,()=>{const t=Motion.calm()?0:performance.now()/1000,snow=Letters.season()===3;box(0,0,280,120,['#a8d88a','#8fd07a','#e8c078','#eef6fa'][Letters.season()]);c.save();c.scale(.66,.66);for(const y of [58,116,174]){box(0,y,430,9,'#e8cf9c')}lots.forEach((_,j)=>{const x=54+j%4*105,y=56+Math.floor(j/4)*58,n=d.folks.findIndex(r=>r[0]===j);if(n<0)plot(x,y,t);else{sketch(n,x,y,t,snow);draw(n,x-10+n%3*8,y+8,0,t+n)}if(k>=0&&n<0){c.fillStyle='#fffaf0';box(x-7,y-48+Math.round(sin(t*3+j)*2),15,13,ink);c.fillStyle='#ffd35d';c.font='bold 10px sans-serif';c.textAlign='center';c.fillText(j+1,x,y-38+Math.round(sin(t*3+j)*2))}});c.restore()})
  paint();sh.every(120,paint)
  sh.el(sh.body,'p','回聲鎮現在有 '+people(arch)+' 個人。新村在北邊大路旁，住了 '+d.folks.length+' / 12 戶。每三戶人家會讓所有東西好賣 1%。')
  if(k>=0){
   const p=families[k];sh.el(sh.body,'h3',p.from+'來的'+p.name+'想搬來');sh.el(sh.body,'p',p.job+'。「'+p.lines[0]+'」選一塊地，把木樁換成一間屋子。')
   const row=sh.row();lots.forEach((_,j)=>{if(!d.folks.some(r=>r[0]===j))sh.button(row,'第 '+(j+1)+' 塊地',()=>go(sh,'敲敲打打一整天，'+p.name+'一家住進來了。','welcome',j))})
  }else if(d.folks.length<12){const n=d.folks.length,wait=n?d.folks[n-1][1]+4-s.day:0;sh.el(sh.body,'p',wait>0?'下一艘載著行李的船，'+wait+' 天後才會到。':'現在的房間都住滿了。多和居民往來、蓋好鎮上的建設，或等日子過得更久，就會有人想搬來。')}
  const grid=sh.row('cards wide');d.folks.forEach(([lot,day],j)=>{const p=families[j],e=sh.card(grid,p.name+' · '+p.job,'從'+p.from+'來\n第 '+day+' 天住進第 '+(lot+1)+' 塊地',()=>{box(0,0,96,60,'#cfeef4');box(0,46,96,14,'#a8d88a');c.save();c.translate(34,54);c.scale(.8,.8);sketch(j,0,0);c.restore();draw(j,74,56)},96,60);if(chapter(d,j,s.day))e.classList.add('gold');sh.button(e,chapter(d,j,s.day)?'有話想說':'看看他們',()=>{sh.close();visit(j)})})
  sh.button(sh.row(),'走去新村',()=>{sh.close();Harbor.open();Harbor.goTo('hamlet')},{cls:'main'})
 }
 function news(sh){
  const d=arch.annals,turn=turnOf(s.day),w=wish(arch,turn),said=d.said[0]===turn?d.said[1]:0,p=life(arch,w.i),left=(turn+1)*span-s.day+1
  sh.el(sh.body,'h3',p.name+(w.kind?'想換工作':'想搬家'))
  const hero=sh.row('hero');sh.canvas(hero,160,76,()=>{box(0,0,160,76,'#ffe8c8');box(0,58,160,18,'#d9a05a');Townsfolk.draw(w.i,34,68);Wardrobe.figure(64,69,Wardrobe.current(),0,0,-1,0);for(const [x,y,r] of [[60,20,2],[72,15,3]]){oval(x,y,r+1,r+1,ink);oval(x,y,r,r,'#fffaf0')}box(92,3,62,54,ink);box(93,4,60,52,'#fffaf0');c.save();if(w.kind){c.translate(123,54);c.scale(1.15,1.15);Townsfolk.draw(w.i,0,0,0,0,0,1,{name:'joy',t:.5},w.to)}else{c.translate(123,53);c.scale(.86,.86);cottage(0,0,roofs[w.to%6])}c.restore()},p.name)
  const side=sh.el(hero,'div','','side');sh.el(side,'p','「'+w.text+'」','say')
  if(said)sh.el(side,'p',said===1?'你說：「去試試看吧。」'+left+' 天後就會成真。':'你說：「再想一想。」這次先不變。')
  else{sh.button(side,'去試試看吧',()=>go(sh,p.name+'握了握你的手。','advise',1),{cls:'main'});sh.button(side,'留下來也很好',()=>go(sh,p.name+'點點頭，看起來鬆了一口氣。','advise',2));sh.el(side,'p','還有 '+left+' 天。你不表示意見的話，'+p.name+'會自己決定。')}
  if(d.lives.length)sh.el(sh.body,'h3','過得不一樣的人　'+d.lives.length)
  const grid=sh.row('cards wide');for(const [i] of d.lives.slice().reverse()){const n=life(arch,i),was=folk().list[i],e=sh.card(grid,n.name+' · '+n.job,(n.job===was.job?'':'以前是'+was.job+'\n')+(n.home===was.home?'住在'+folk().districts[n.home]:'從'+folk().districts[was.home]+'搬到'+folk().districts[n.home]),()=>{box(0,0,96,48,'#dff0dc');box(0,38,96,10,'#a8d88a');Townsfolk.draw(i,48,45)},96,48);sh.button(e,'走過去',()=>{sh.close();Harbor.open();Harbor.goTo('folk'+i)})}
 }
 // The chronicle mixes what the town did with what the traveller did.
 function lines(a){
  const d=a.annals,out=d.log.map(([day,kind,i,v])=>[day,kind===3?'第 '+i+' 年的盛會落幕，你拿到 '+v+' 面金牌':kind===2?families[i].name+'一家從'+families[i].from+'搬進新村':kind?named(i)+'成為'+trades[v]:named(i)+'搬到'+folk().districts[v],kind])
  if(a.kin.wedding)out.push([a.kin.wedding,'你和'+Kin.cast[a.kin.partner][0]+'結婚了',4])
  a.album.days.forEach((day,k)=>{if(day)out.push([day,'收下徽章「'+Album.list[k][0]+'」',5])})
  return out.map((r,k)=>[...r,k]).sort((p,q)=>q[0]-p[0]||q[3]-p[3])
 }
 function history(sh){
  const all=lines(arch),pages=Math.max(1,Math.ceil(all.length/14)),at=Math.min(sh.state.page??0,pages-1)
  sh.el(sh.body,'p',all.length?'一共記下 '+all.length+' 件事。':'第一頁還是空白的。住下來，日子會自己寫。')
  const list=sh.el(sh.body,'ol','','chronicle');for(const [day,text,icon] of all.slice(at*14,at*14+14)){const e=sh.el(list,'li');sh.el(e,'i','遷職新獎囍章'[icon],'k'+icon);sh.el(e,'b','第 '+day+' 天');sh.el(e,'span',text)}
  if(pages>1){const row=sh.row();sh.button(row,'較新',()=>{sh.state.page=at-1;sh.draw()},{off:!at});sh.el(row,'span',(at+1)+' / '+pages);sh.button(row,'較早',()=>{sh.state.page=at+1;sh.draw()},{off:at>=pages-1})}
 }
 return {prizes,purse,trades,keepers,families,lots,start,valid,wake,act,theme,blessed,rivals,points,place,count,wish,life,room,waiting,chapter,people,yearOf,turnOf,crowd,mood,visit,draw,house,lanes,gate,stone,open,lines}
})()
if(typeof module!=='undefined')module.exports=Annals
