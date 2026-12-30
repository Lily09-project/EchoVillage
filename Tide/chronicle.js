'use strict'
// A neighbour keeps one personal memory. The master ledger stores dates and choices, never generated prose.
const Chronicle=(()=>{
 const node=typeof module!=='undefined'
 const T=node?require('./townsfolk.js'):Townsfolk,N=node?require('./annals.js'):Annals
 const hash=(...v)=>(node?require('./homestead.js'):Homestead).hash(...v)
 const life=`第一次替回港的船敲了十三下鐘|把第一把補好的傘送給了常淋雨的哨兵|養出了傍晚才開的花|在台下聽孩子講完自己的故事|在掃乾淨的街心畫出第一張跳格子圖
把失傳的茶譜藏進杯底|縫了一件能穿兩面的婚服|燒出一隻沒有裂痕的大缸|把雜貨櫃最矮的一格留給孩子|做了一顆吃完才會變色的糖
替最後一箱行李找到失散的主人|留下一張永遠有效的回程票|把祖父教的繩結打成了鞦韆|在大霧裡認出第一艘船|把舊船舵送給下一位船長
讓廢棄船板再次浮上水面|終於敢站在桅頂看日出|獨自釘好第一艘小船|找到讓船底一年不漏的油方|把斷錨打成新村的門鐘
收回荒田的第一把稻穗|讓老牛在新田邊退休|把自己種的豆子煮成一家人的晚餐|找回三十年前封存的種子|替總被拔掉的野花留了一畦
替迷路的小馬找回母親|剪出完整的一張羊毛毯|打出一對走路無聲的蹄鐵|帶領羊群穿過初雪的山口|閉著眼也能分辨每一隻羊的鈴聲
把農園鑰匙交給年輕人保管|替無名蕨畫下第一張圖鑑|把一冬落葉變成春泥|等到蜂后第一次飛回來|在圍籬下留了一道兔子門
決定種回砍過的第一棵松樹|雕了一尾會搖尾巴的木魚|照著鋸齒的節奏寫了首歌|發現雨後會發亮的小菇|找到失散多年的林間古道
把出坑的路標重新漆亮|鑿通一條聞得到海風的坑道|把兩半水晶做成一對耳環|載了最後一車石頭去築橋|在礦壁上發現貝殼的影子
擠出足夠全村喝一杯的牛奶|把牧場四季織進同一張毯子|開封等了整年的第一輪起司|教會小狗帶羊群平安回家|在草垛頂上看到了整片星空
第一次把船划到湖心過夜|替新星取了母親的名字|編出能載小貓過河的籃子|放走追了三年的大魚|在最吵的碼頭帶大家安靜了一分鐘
為無名的捐贈者留了一面牆|從殘碑拓出最後一個字|為整條街畫了長卷|拼回碎成百片的陶罐|用手勢帶完第一團客人
找到逾期二十年的借書人|把第一本詩集寄給遠方的朋友|替兩封錯過的家書補上地址|編了一個讓大人也睡著的故事|把散落的船誌重新裝訂
讓窗沿的玫瑰開過整個冬天|把最瘦弱的苗養成了樹|為新村的第一場婚禮紮花|調出雨剛停時的街道氣味|把一座松林種進淺盤裡
在菜單寫上父親的家常菜|把洗過萬次的碗擺進櫥窗|第一次獨自掌勺辦桌|讓冰甜點撐過了盛夏午後|記住每一桌客人的老位子
替會館掛上歡迎夜歸人的燈|讓吵了十年的兩家人坐在同一桌|織好送給新生兒的小襪子|替會館的夜班留了一張畫|搬來一架大家都可以彈的鋼琴
把珍藏的第一顆彈珠送給新手|教會小客人套中最大的熊|吹出能裝下自己的泡泡|把船笛聲編進祭典鼓點|親手讓潮水帶走一座沙城
在不需要值夜的晚上看了一次星星|搓出一根能燃到天亮的燈芯|準確報出暴雨停下的時刻|用霧號迎回迷途的船隊|替最後一級石階嵌入夜光石
讓磨坊在微風裡轉起來|烤出故鄉麥田的味道|修好停轉多年的西翼|畫出一條不必爬坡的送貨路|用紙做了一座會轉的小磨坊
把無名墓旁的花送回故鄉|在紀念碑背面刻下工匠的名字|決定把旅行的最後一站當成家|在水面找到缺少的第十三根柱子|在陰天也能聽潮報時`.split(/[|\r\n]+/)
 const story=[
  [1,'缺頁','港務簿裡有十三份燈油收據，海圖上卻只有十二座塔。于晴在最後一張背面畫了一個圈。','拓印油漬|請船長辨認|訪問敲鐘人'],
  [29,'退潮線','圈裡浮出一行鹽字。「第十三盞，會走路。」潮溝裡還拴著一截斷纜。','測量水道|撈起斷纜|沿岸問路'],
  [85,'沒有地址的信','守一翻開一本泡爛的值班簿。每一頁的簽名都不同，輪到最後一天，紙上竟有一個小手印。','比對墨跡|修補船誌|尋找孩子'],
  [113,'海平線以外','去年那些光點又來了。白天，它是十二艘漁船。夜裡，第十三道光從船與船之間升起。','畫下星位|出航追光|敲鐘回應'],
  [169,'輪值','老帆說，那年風暴沖走了塔基，漁民便輪流提燈引路。日子一久，人人只記得光，沒人記得塔。','立下潮標|重造燈船|召集守燈人'],
  [225,'下一班','第三年春天，霧裡又有船迷航。你把第一盞新燈交出去。過去兩年，誰接過最多次燈，誰就接下這一班。','交給潮汐站|交給船隊|交給街坊']
 ].map(([day,title,line,picks])=>({day,title,line,picks:picks.split('|')}))
 const endings=['星圖之港 · 潮標把航線留給每位旅人。','不沉的燈塔 · 燈船每夜駛向海平線。','百家燈火 · 每一扇窗都有人等船回來。']
 const industries=['潮汐研究所','夜航船隊','海街合作社']
 const sum=r=>r.reduce((a,b)=>a+b,0),year=N.yearOf,season=d=>Math.floor((d-1)/28),date=d=>(d-1)%112+1
 const guest=d=>(d-1)*37%100,birthday=i=>i*31%112+1
 const range=n=>Array.from({length:n},(_,i)=>i),num=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max
 const arr=(v,n,fn)=>Array.isArray(v)&&v.length===n&&Array.from(v).every(fn)
 const vec=(v,n,m)=>arr(v,n,x=>num(x,m)),rows=(v,n,fn)=>Array.isArray(v)&&v.length<=n&&Array.from(v).every((r,i)=>Array.isArray(r)&&fn(r,i))
 const start=()=>({last:0,wallet:range(100).map(i=>5+i%6),memory:Array(100).fill(0),visit:0,help:[0,0],birthday:0,party:0,
  book:[],routes:[0,0,0],votes:[],damage:0,repairs:0,shipped:0,market:0,festival:[],games:[[],[],[]],score:[0,0,0],years:[]})
 const keys=Object.keys(start())
 function valid(d,day=1e9){
  if(!d||typeof d!=='object'||Object.keys(d).length!==keys.length||!keys.every(k=>Object.hasOwn(d,k))||!num(day,1e9)||!day||!num(d.last,day))return false
  const t=d.last
  if(!vec(d.help,2,1e9)||d.help[0]>t||d.help[1]>99||!vec(d.wallet,100,40)||!arr(d.memory,100,(n,i)=>num(n,t)&&(!n||guest(n)===i))
    ||!['visit','birthday','party','market','shipped'].every(k=>num(d[k],t))||d.visit&&d.memory[guest(d.visit)]===0
    ||d.market%7||!num(d.damage,3)||!num(d.repairs,t)||d.repairs+d.damage>3*Math.floor((t+69)/112)||!vec(d.routes,3,season(t)+1)||sum(d.routes)>season(t)+1)return false
  if(!rows(d.book,story.length,(r,i)=>vec(r,2,1e9)&&r[0]>=story[i].day&&r[0]<=t&&r[1]<3&&(!i||r[0]>d.book[i-1][0])))return false
  if(!rows(d.votes,16,(r,i)=>vec(r,5,1e9)&&r[0]>0&&r[0]<=t&&(!i||season(r[0])>season(d.votes[i-1][0]))&&r[1]<3&&r[r[1]+2]>0&&sum(r.slice(2))===101))return false
  if(d.votes.length!==Math.min(16,sum(d.routes))||range(3).some(k=>d.votes.filter(r=>winner(r.slice(2),r[1])===k).length>d.routes[k]))return false
  if(d.memory.some(v=>v>d.visit)||d.shipped&&!sum(d.routes)||d.birthday&&!range(100).some(i=>birthday(i)===date(d.birthday)))return false
  if(!vec(d.score,3,336)||d.score[0]>Math.floor((date(t)+6)/28)||d.score[1]>date(t)||d.score[2]>date(t)*3
   ||Boolean(d.score[1])!==Boolean(d.visit&&year(d.visit)===year(t)))return false
  return arr(d.games,3,(r,k)=>moves(r,t)&&(!k?new Set(r).size===r.length:true))
    &&moves(d.festival,t)&&(!d.festival.length||(t-1)%28>=21)&&(d.festival.length<3||d.score[0]>0)
    &&rows(d.years,30,(r,i)=>vec(r,5,1e9)&&r[0]>0&&r[0]<year(t)&&r[1]<=4&&r[2]<=112&&r[3]<=336&&r[4]>=100&&r[4]<=112&&(!i||r[0]>d.years[i-1][0]))
 }
 const moves=(r,t)=>Array.isArray(r)&&r.length<=(t?3:0)&&vec(r,r.length,2)
 const winner=(counts,preferred)=>counts[preferred]===Math.max(...counts)?preferred:counts.indexOf(Math.max(...counts))
 function ending(d){
  if(d.book.length<story.length)return -1
  return winner(range(3).map(i=>d.book.filter(r=>r[1]===i).length),d.book.at(-1)[1])
 }
 const likes=['金麥','銀魚','松木','麵包'],hobbies=['採花','觀潮','下棋','踏青','讀詩','釣魚','唱歌','看星星']
 const rest=(day,i)=>day%7===i%7||birthday(i)===date(day)
 const spent=(day,i)=>1+hash(i,day,78)%5
 function profile(a,day,i){
  const p=N.life(a,i),d=a.chronicle,t=a.townsfolk,off=rest(day,i),h=hobbies[hash(i,22)%8],like=T.favourite(i),j=T.next(i)
  const friend=T.people[j].name,bond=T.bond(t,i,day),cash=d.wallet[i],prev=i-i%5+(i+4)%5
  const seen=d.visit===day&&[guest(day),T.next(guest(day))].includes(i)
  const helped=d.help[0]===day&&d.help[1]===i
  const need=helped?'心願已達成':seen?'想留張合照':!cash?'想吃點東西':bond<4?'想和'+friend+'和好':off?'想去'+h:'想找人聊聊'
  const mood=helped?'安心':seen||t.gift[i]===day?'雀躍':!cash?'疲倦':bond<4?'鬧彆扭':off?'自在':'專心'
  const rumour=T.rumour(t,i,day)?.text||(d.memory[prev]&&day>d.memory[prev]?T.people[prev].name+'說，你見證了這件事。'+life[prev]+'。':'')
  const work=p.job+'值班',schedule=off?['睡到自然醒',h,'拜訪'+friend]:i%3===0?[work,h,'回家']:i%3===1?['採買',work,'找'+friend]:[h,'採買',work]
  const best=!cash?0:bond<4?1:off?2:1
  return {...p,off,h,friend,bond,cash,need,mood,best,rumour,schedule,trait:['慢熟','活潑','細心','豪爽','好奇'][hash(i,91)%5],
   like:likes[like],avoid:likes[(like+2)%4],memory:d.memory[i]?'第 '+d.memory[i]+' 天，'+life[i]+'。':''}
 }
 function wake(a,s){
  const day=s.day,old=a.chronicle
  if(!valid(old,day))return false
  if(old.last===day)return true
  const d=structuredClone(old)
  if(old.last&&year(old.last)!==year(day)){
   d.years.push([year(old.last),...old.score,N.people(a)])
   d.years=d.years.slice(-30);d.score=[0,0,0]
  }
  if(!old.last||season(old.last)!==season(day))d.festival=[]
  d.games=[[],[],[]]
  d.last=day
  if(date(day)===43)d.damage=Math.max(d.damage,Math.max(1,3-d.routes[0]))
  for(let i=0;i<100;i++)d.wallet[i]=Math.max(0,Math.min(40,d.wallet[i]+(rest(day,i)?0:3+i%2)-spent(day,i)))
  if(!valid(d,day))return false
  a.chronicle=d
  return true
 }
 function ballot(a,day,k){
  const votes=[0,0,0]
  votes[k]++
  for(let i=0;i<100;i++){
   const preference=hash(i,season(day),N.life(a,i).home)%3
   votes[a.townsfolk.heart[i]+talent(a,2)>hash(day,i)%20?k:preference]++
  }
  return votes
 }
 // Generations bring their own trade to the harbour. Each talent stacks at most three times.
 const talent=(a,k)=>Math.min(3,a.heir.line.filter(row=>row[2]===k).length)
 const legacy=a=>talent(a,0)*2+talent(a,1)+talent(a,2)
 const cargo=a=>5+Math.min(25,sum(a.chronicle.routes)+2*a.chronicle.routes[1])+legacy(a)
 const target=(day,g,n)=>hash(g===3?season(day):day,g,n,209)%3
 const pattern=day=>range(3).map(i=>target(day,3,i))
 function exhibit(day,m){
  switch(season(day)%4){
   case 0:return new Set(m).size*2
   case 1:return m.reduce((n,x,i)=>n+(x===target(day,3,i)?2:0),0)
   case 2:return m.length<3?0:Math.max(0,6-2*Math.abs(sum(m)-3))
   case 3:return m.length<3?0:(m[0]===m[2]?4:0)+(m[1]!==m[0]?2:0)
  }
 }
 const points=(day,g,m)=>g===3?exhibit(day,m):m.reduce((n,x,i)=>{
  const rival=target(day,g,i)
  if(!g)return n+((x-rival+3)%3===1?2:x===rival?1:0)
  return n+(x===rival?2:g<3&&i&&m[i-1]===x?0:1)
 },0)
 function act(a,s,op,i=0,j=0){
  const day=s.day
  if(s.end!==-1||!valid(a.chronicle,day)||!num(i,99)||!num(j,2))return false
  const next={...a}
  if(!wake(next,s))return false
  const d=structuredClone(next.chronicle),t=structuredClone(a.townsfolk),bag=s.bag.slice()
  let energy=s.energy,money=a.home.coins
  const warm=(k,n)=>t.heart[k]=Math.min(20,t.heart[k]+n)
  switch(op){
   case 'visit':
    if(guest(day)!==i||d.visit===day)return false
    energy--;d.visit=day;d.memory[i] ||=day;d.score[1]++
    warm(i,2);warm(T.next(i),1);t.ties[i]=Math.min(4,t.ties[i]+1);d.wallet[i]=Math.min(40,d.wallet[i]+2)
    break
   case 'help':{
    if(d.help[0]===day)return false
    const p=profile(next,day,i)
    d.help=[day,i];energy--
    if(j===0)d.wallet[i]=Math.min(40,d.wallet[i]+3)
    if(j===1&&p.bond<4){t.ties[i]=Math.min(4,t.ties[i]+1);warm(T.next(i),1)}
    if(j===2&&p.off)d.wallet[i]=Math.min(40,d.wallet[i]+1)
    warm(i,j===p.best?2:1)
    break
   }
   case 'birthday':
    if(birthday(i)!==date(day)||d.birthday===day)return false
    d.birthday=day;warm(i,3);break
   case 'party':
    if(a.journey.birthday!==date(day)||d.party===day)return false
    d.party=day;money+=12;break
   case 'vote':{
    if(i>2||d.votes.length&&season(d.votes.at(-1)[0])===season(day))return false
    const v=ballot(a,day,i)
    d.routes[winner(v,i)]++;d.votes.push([day,i,...v]);d.votes=d.votes.slice(-16);break
   }
   case 'repair':
    if(!d.damage)return false
    energy--;d.damage--;d.repairs++;break
   case 'ship':
    if(d.damage||!sum(d.routes)||d.shipped===day)return false
    energy--;d.shipped=day;money+=cargo(next);break
   case 'chapter':
    if(i>2||d.book.length===story.length||story[d.book.length].day>day||d.book.at(-1)?.[0]===day)return false
    d.book.push([day,i]);break
   case 'market':
    if(day%7||d.market===day||i>2||!bag[i])return false
    bag[i]--;d.market=day;money+=12+Math.min(25,d.routes[2]*2)+talent(a,1);break
   case 'festival':
   case 'play':{
    const g=op==='festival'?3:i,x=g===3?i:j
    if(op==='play'&&i>2||x>2||g===3&&(day-1)%28<21)return false
    const m=g===3?d.festival:d.games[g]
    if(m.length>=3||!g&&m.includes(x))return false
    m.push(x)
    if(m.length===3){
     const score=points(day,g,m)
     if(g===3)d.score[0]++
     else if(score>=4)d.score[2]++
     money+=score*(g===3?5:2)
    }
    break
   }
   default:return false
  }
  if(!num(energy,6)||!num(money,1e12)||!valid(d,day)||!T.valid(t,day))return false
  a.chronicle=d;a.townsfolk=t;a.home={...a.home,coins:money};s.energy=energy;s.bag=bag
  return true
 }
 // The harbour and annual reel share the same small lantern tower.
 function beacon(x,y,stage,time,color){
  const edge='#43394b'
  for(let j=0;j<5;j++){
   const w=10-j
   box(x-w,y-5*j-5,w*2,5,edge);box(x-w+1,y-5*j-5,w*2-2,5,j%2?color:'#ffe8be')
   box(x+w-4,y-5*j-5,3,5,'#44385a55')
  }
  box(x-2,y-7,4,7,edge);box(x-9,y-27,18,3,edge)
  box(x-6,y-35,12,8,edge);box(x-4,y-34,8,7,stage?'#ffdc6d':'#74859a')
  if(stage){
   box(x-1,y-33,2,5,'#fffdec')
   for(let j=0;j<stage*3;j++)box(x+8+j*3,y-31+Math.round(Math.sin(time*2+j*.2)*j/8),2,2,'#fff5b3aa')
  }
  for(let j=0;j<5;j++)box(x-9+j*2,y-36-j*2,18-j*4,2,j===4?edge:color)
 }
 const roofs=['#2d8787','#cb5446','#a75e98']
 function draw(ox,oy,w,h,time){
  const d=arch.chronicle,x=134*16-ox,y=132*16-oy
  if(!d||x< -90||y<0||x>w+30||y>h+60||!(d.book.length||sum(d.routes)))return
  beacon(x,y,d.damage?0:d.book.length,time,roofs[Math.max(0,ending(d))])
  d.routes.forEach((n,i)=>{if(n)box(x-10+i*8,y+1,5,3,roofs[i])})
 }
 function scene(day,who,stage,time,k=season(day)%4){
  const sky=['#f4bac0','#263967','#f4b576','#7e9fc6'][k],land=['#a4cf77','#edc684','#da9046','#e3f5ff'][k]
  box(0,0,240,80,sky);oval(172,20,11,11,'#ffedbd')
  for(let j=0;j<240;j++){
   const y=Math.round(34+6*Math.sin(j*.06)+3*Math.cos(j*.16))
   box(j,y,1,50-y,'#53658b')
  }
  box(0,44,240,23,'#3983a4')
  for(let j=0;j<36;j++)box((hash(j)%240+Math.floor(time*6))%240,46+j%17,3+j%6,1,'#96d9d7')
  box(0,63,240,17,land)
  beacon(144,67,stage,time,roofs[k%3])
  T.draw(who,84,71,0,time,1,1)
  T.draw(T.next(who),110,71,0,time,-1,1)
  for(let j=0;j<18;j++){
   if(k===1){
    for(let q=0;q<3;q++){
     const r=5+((time+q*.3)%1.5)*10
     box(30+q*81+Math.round(r*Math.sin(j)),18+Math.round(r*Math.cos(j)),2,2,['#ffca66','#ff959d','#a7fcf9'][q])
    }
   }else if(k===3)box(j*14,Math.floor((time*12+hash(j)%64)%64),2,2,'#fff')
   else{
    const x=j*13+5,y=71+j%6
    if(x>70&&x<160)continue
    box(x,y-7,1,9,'#558848');box(x-2,y-9,5,4,k?'#f6d15c':'#ef779d');box(x,y-8,2,2,'#fff4ce')
   }
  }
 }
 const text=(sh,msg,cls)=>sh.el(sh.body,'p',msg,cls),title=(sh,msg)=>sh.el(sh.body,'h3',msg)
 const action=(sh,row,label,op,i=0,j=0,off=false,done='已記入年誌。')=>sh.button(row,label,()=>sh.act(()=>act(arch,s,op,i,j),done),{off,cls:off?'':'main'})
 const jump=(sh,row,name,fn)=>sh.button(row,name,()=>{sh.close();fn()})
 function neighbours(sh){
  const d=arch.chronicle,t=arch.townsfolk,g=guest(s.day),i=sh.state.who??g,p=profile(arch,s.day,i),done=d.visit===s.day
  title(sh,'今日來訪 · '+T.people[g].name)
  text(sh,'「我和'+T.people[T.next(g)].name+'約好一起去'+profile(arch,s.day,g).h+'。你要不要也來？」','say')
  const row=sh.row()
  action(sh,row,done?'今天已赴約':'接受邀約 · 1 體力','visit',g,0,done||!s.energy,()=>T.people[g].name+life[g]+'。兩位街坊的感情更好了。')
  sh.button(row,'看來訪者',()=>{sh.state.who=g;sh.draw()})
  const select=sh.el(row,'select');select.setAttribute('aria-label','街坊名冊')
  T.people.forEach(({name},k)=>{const o=sh.el(select,'option',name+(d.memory[k]?' ★':''));o.value=k;o.selected=k===i})
  select.onchange=()=>{sh.state.who=Number(select.value);sh.draw()}
  const hero=sh.row('hero')
  sh.canvas(hero,96,62,()=>{box(0,0,96,62,'#fae9bd');box(0,49,96,13,'#94bf83');T.draw(i,34,55,0,0,1,1);T.draw(T.next(i),62,55,0,0,-1,1)},p.name+'與'+p.friend)
  const side=sh.el(hero,'div','','side')
  sh.el(side,'strong',p.name+' · '+p.job+'　'+T.hearts(t.heart[i]))
  sh.el(side,'p',T.districts[p.home]+' · '+p.trait+'，愛'+p.h+'，喜歡'+p.like+'，不愛'+p.avoid+'。生日在年內第 '+birthday(i)+' 天。')
  text(sh,(p.off?'休假':'當班')+' · 早、中、晚　'+p.schedule.map((label,k)=>k===shift()?'【'+label+'】':label).join(' → '))
  text(sh,p.mood+' · '+p.need+'。今日採買預算 '+spent(s.day,i)+'，結餘 '+p.cash+' 貝幣。')
  text(sh,p.friend+'是我的'+T.tie(i)+'，默契 '+p.bond+'/10。'+(p.rumour||''),'say')
  text(sh,[p.memory,T.recall(t,i)].filter(Boolean).join('　')||'還沒有共同回憶。下一次來訪在第 '+(s.day+((i-g+100)*73%100||100))+' 天。')
  const help=sh.row()
  sh.el(help,'span',d.help[0]===s.day?'今天已陪伴街坊':'陪伴一人 · 1 體力')
  ;['一起煮飯',p.bond<4?'幫忙說和':'談心','一起'+p.h].forEach((label,j)=>action(sh,help,label,'help',i,j,d.help[0]===s.day||!s.energy,j===p.best?'正是今天需要的陪伴，好感增加 2。':'謝謝你留時間給我，好感增加 1。'))
  const links=sh.row()
  jump(sh,links,'拜訪'+p.name,()=>T.visit(i))
  jump(sh,links,'搬家與轉職',()=>N.open(2))
  jump(sh,links,'家庭變化',()=>Heir.open(0))
  if(p.bond<=3)sh.button(links,'陪兩人和好',()=>sh.act(()=>T.act(arch,s,'mend',i),'兩個人願意再聊聊了。'),{off:t.mend===s.day})
 }
 function tale(sh){
  const d=arch.chronicle,n=d.book.length,r=story[n]
  title(sh,'第二部 · 消失的第十三座燈塔　'+n+' / '+story.length)
  sh.canvas(sh.row('hero'),240,80,()=>scene(s.day,85,n,.65,1),'守一和阿芯在海邊守夜')
  if(r){
   title(sh,'第 '+(n+1)+' 章　'+r.title)
   if(s.day<r.day||d.book.at(-1)?.[0]===s.day)text(sh,'第 '+Math.max(s.day+1,r.day)+' 天再去收信。')
   else{
    text(sh,r.line,'say')
    const row=sh.row()
    r.picks.forEach((label,i)=>action(sh,row,label,'chapter',i))
   }
   text(sh,'從左至右分別支持潮汐站、船隊與街坊。最多次的選擇決定結局，同票時優先採用最後一票。')
  }else text(sh,endings[ending(d)]+' 你可以繼續自由生活。','say')
  d.book.forEach(([day,k],i)=>text(sh,'第 '+day+' 天 · '+story[i].title+'　'+story[i].picks[k]+'。'+story[i].line))
 }
 function council(sh){
  const d=arch.chronicle,r=d.votes.at(-1),voted=r&&season(r[0])===season(s.day)
  title(sh,'全鎮 '+N.people(arch)+' 位居民 · 第 '+year(s.day)+' 年'+ '春夏秋冬'[season(s.day)%4]+'季議案')
  text(sh,'每季提一案。百位街坊各投一票，越熟悉的人越可能支持你。你的提案另有一票，同票時優先。')
  const grid=sh.row('cards wide')
  industries.forEach((name,i)=>{
   const e=sh.card(grid,name+'　'+d.routes[i]+' 級',['減少風災損壞，最低一處','增加每日船運收入','提高週市集售價'][i],()=>{box(0,0,76,54,'#b6dee9');box(0,45,76,9,'#90ba77');beacon(25,47,d.routes[i]?3:0,0,roofs[i])},76,54)
   action(sh,e,'提案並投票','vote',i,0,!!voted)
  })
  if(r)text(sh,'第 '+r[0]+' 天 · '+r.slice(2).join(' / ')+' 票，'+industries[winner(r.slice(2),r[1])]+'動工。')
  title(sh,d.damage?'風災後停航 · 尚需修復 '+d.damage+' 處':'碼頭值班')
  text(sh,'每年第 43 天風暴來襲。建設通過後每天可護送一班船。家族交棒 '+arch.heir.line.length+' 次，每趟多收 '+legacy(arch)+' 貝幣。')
  text(sh,'家傳本領 · 航海每代多收 2 貝幣，農耕增加市集收益，讀書提高議案支持率。各計三代。')
  const row=sh.row()
  if(d.damage)action(sh,row,'重建 · 1 體力','repair',0,0,!s.energy)
  else action(sh,row,'護航 · 1 體力 ＋'+cargo(arch)+' 貝幣','ship',0,0,!s.energy||!sum(d.routes)||d.shipped===s.day)
  jump(sh,row,'迎接新住戶',()=>N.open(1));jump(sh,row,'家族傳承',()=>Heir.open(2))
 }
 const titles=['春日花卉展','夏夜煙火海灘派對','秋收豐收競賽','冬雪雕燈光節']
 const choices=[
  ['玫瑰','繡球','向日葵'],['紅焰','藍星','金雨'],['南瓜','蘋果','稻穗'],['雪兔','冰船','雪塔']
 ]
 const games=['船錨酒館 · 三色牌','草原賽馬','雙槳划船']
 function contest(sh,g){
  const d=arch.chronicle,k=season(s.day)%4,m=g===3?d.festival:d.games[g],n=m.length
  const options=g===3?choices[k]:[['浪','船','礁'],['內道','中道','外道'],['左槳','雙槳','右槳']][g]
  title(sh,(g===3?titles[k]:games[g])+'　'+n+' / 3')
  if(g===3&&(s.day-1)%28<21)return text(sh,'每季最後七天舉行，第 '+(season(s.day)*28+22)+' 天開放。')
  const score=points(s.day,g,m),rival=target(s.day,g,n)
  text(sh,['船乘浪、礁擋船、浪淹礁。各牌限一次，勝得 2 分，平手 1 分。',
   '選擇跑道，順風得 2 分，其他 1 分。逆風且連跑同道得 0 分。',
   '跟著水流划槳得 2 分，其他 1 分。逆流且連用同一招得 0 分。',
   ['插三枝花。每種不同的花得 2 分。','配合海灘樂隊的三拍，煙火顏色每對一次得 2 分。','裝滿 6 斤。南瓜 1 斤、蘋果 2 斤、稻穗 3 斤。誤差每斤扣 2 分。','雪雕排成一列。左右對稱得 4 分，中央與左側不同再得 2 分。'][k]][g])
  if(g===3){
   if(k===1)text(sh,'樂譜 · '+pattern(s.day).map(x=>options[x]).join(' → '))
   if(k===2)text(sh,'目前 '+(m.length+sum(m))+' / 6 斤')
   sh.canvas(sh.row('hero'),160,50,()=>{
    box(0,0,160,50,['#bce0d4','#263967','#ffe79c','#514975'][k]);box(0,40,160,10,['#71a368','#3f83ad','#af7150','#e1f4fb'][k])
    for(let z=0;z<3;z++){
     const x=30+z*50,v=m[z],tone=['#ee707e','#65afeb','#ffd560'][v]
     if(v===undefined){box(x-8,39,16,2,'#fff8da');continue}
     if(k===0){
      box(x-1,17,3,24,'#42855d');box(x+2,29,7,4,'#478758')
      for(let j=0;j<6;j++)oval(x+Math.round(6*Math.cos(j)),17+Math.round(6*Math.sin(j)),4,4,tone)
      oval(x,17,4,4,'#fff0aa')
     }else if(k===1){
      for(let j=0;j<18;j++)for(const r of [7,13,18])box(x+Math.round(Math.cos(j)*r),21+Math.round(Math.sin(j)*r),2,2,r===7?'#fff1bc':tone)
     }else if(k===2){
      for(let q=0;q<=v;q++){oval(x,35-q*10,11-q,6,['#ed9043','#e95f51','#dfad3b'][v]);box(x,27-q*10,3,4,'#608352')}
      box(x-14,37,28,7,'#94603c')
     }else{
      const ice='#f4fcff'
      if(!v){oval(x,32,10,9,ice);oval(x,20,7,7,ice);for(const dx of [-4,3]){box(x+dx,6,3,11,ice);box(x+dx,18,2,2,'#402953')}}
      else if(v===1){box(x-15,33,30,5,ice);box(x-11,37,22,4,ice);box(x,12,2,22,ice);for(let q=0;q<18;q++)box(x+3,13+q,1+Math.floor(q*.6),1,ice)}
      else{box(x-7,16,14,25,ice);box(x-10,13,20,4,ice);box(x-3,19,6,7,'#ffc568')}
      box(x-17,40,34,2,tone)
     }
    }
   },titles[k]+' · '+m.map(v=>options[v]).join('、'))
  }
  if(g===1||g===2)sh.canvas(sh.row('hero'),200,46,()=>{
   box(0,0,200,46,g===1?'#cba06d':'#458fb4')
   for(let j=0;j<20;j++)box(j*10,22,5,2,'#ffecc0')
   for(let j=0;j<8;j++)box(178,j*6,5,6,j%2?'#fff6d8':'#43394b')
   ;[score,Math.ceil(n*4/3)].forEach((v,i)=>{
    const x=10+v*27,y=14+i*22,color=i?'#752e43':'#ffe0a0'
    if(g===1){box(x-6,y-6,13,6,color);box(x+4,y-11,6,7,color);box(x-6,y,2,5,color);box(x+4,y,2,5,color);box(x-10,y-6,4,2,'#48302f')}
    else{box(x-9,y-3,19,4,color);box(x-6,y+1,13,2,color);box(x,y-8,2,14,'#f8e0bc')}
   })
  },'上方是你，下方是對手')
  if(n)text(sh,m.map((v,i)=>options[v]+(g?'':' 對 '+options[target(s.day,g,i)])).join(' → ')+'　'+score+' 分')
  if(n===3)return text(sh,(score>=4?'獲勝！':'完賽。')+'獲得 '+score*(g===3?5:2)+' 貝幣。'+(g===3?'下季再來。':'明天再來。'),'say')
  if(g!==3)text(sh,['對手亮牌','順風跑道','水流方向'][g]+' · '+options[rival])
  const row=sh.row()
  options.forEach((label,x)=>action(sh,row,label,g===3?'festival':'play',g===3?x:g,x,!g&&m.includes(x)))
 }
 function fair(sh){
  const d=arch.chronicle,b=range(100).find(i=>birthday(i)===date(s.day)),k=season(s.day)%4
  sh.canvas(sh.row('hero'),240,80,()=>scene(s.day,b??guest(s.day),d.book.length,.6),titles[k])
  if(b!==undefined||arch.journey.birthday===date(s.day)){
   title(sh,'驚喜生日派對')
   const row=sh.row()
   if(b!==undefined)action(sh,row,'為'+T.people[b].name+'唱生日歌','birthday',b,0,d.birthday===s.day,'壽星分了你一塊蛋糕，好感增加 3。')
   if(arch.journey.birthday===date(s.day))action(sh,row,'拆開街坊送的禮物','party',0,0,d.party===s.day,'生日快樂！收到 12 貝幣。')
  }
  title(sh,'週市集')
  if(s.day%7)text(sh,'下次開市在第 '+(s.day+7-s.day%7)+' 天。')
  else{
   text(sh,'每週賣一件特產，收入 '+(12+Math.min(25,d.routes[2]*2)+talent(arch,1))+' 貝幣。')
   const row=sh.row()
   likes.slice(0,3).forEach((label,i)=>action(sh,row,'賣出'+label,'market',i,0,!s.bag[i]||d.market===s.day))
  }
  contest(sh,3)
  const nav=sh.row(),g=sh.state.game??0
  games.forEach((label,i)=>sh.button(nav,label,()=>{sh.state.game=i;sh.draw()},{on:i===g}))
  sh.button(nav,'潮燈連線',()=>{sh.state.game=games.length;sh.draw()},{on:g===games.length})
  if(g===games.length)HarborLife.board(sh)
  else contest(sh,g)
 }
 function museum(sh){
  const d=arch.chronicle,idx=sh.state.reel??d.years.length-1,r=d.years[idx]
  title(sh,'回聲港紀念館 · '+d.memory.filter(Boolean).length+' / 100 段人生故事')
  text(sh,'今年參展 '+d.score[0]+' 次，赴約 '+d.score[1]+' 次，競賽勝利 '+d.score[2]+' 次。歷年修繕 '+d.repairs+' 處。')
  const row=sh.row()
  jump(sh,row,'年度頒獎',()=>N.open(0));jump(sh,row,'鎮史大事記',()=>N.open(3))
  if(r){
   title(sh,'第 '+r[0]+' 年 · 四季回顧')
   const reel=sh.row('hero'),view=sh.canvas(reel,240,80,()=>{},'本年度回顧影片'),caption=sh.el(sh.body,'p','','say')
   let frame=0
   function show(){
    const seasonIndex=Math.floor(frame/20),day=(r[0]-1)*112+1+seasonIndex*28
    const i=d.memory.findIndex(v=>v>=day&&v<day+28)
    Sheet.ink(view,()=>scene(day,i>=0?i:guest(day),d.book.filter(([x])=>x<day+28).length,frame*.12,seasonIndex))
    caption.textContent='春夏秋冬'[seasonIndex]+' · '+['完成 '+r[1]+' 次展演','與街坊赴約 '+r[2]+' 次','贏得 '+r[3]+' 場競賽','年末人口 '+r[4]+' 人'][seasonIndex]+(i<0?'。':'。'+T.people[i].name+life[i]+'。')
   }
   show()
   const controls=sh.row()
   for(const n of [-1,1])sh.button(controls,n<0?'上一年':'下一年',()=>{sh.state.reel=idx+n;sh.draw()},{off:!d.years[idx+n]})
   sh.button(controls,'下一幕',()=>{frame=(Math.floor(frame/20)*20+20)%80;show()})
   const play=sh.button(controls,'播放回顧',()=>{frame=0;show();play.disabled=true;sh.every(120,()=>{if(frame>=79){play.disabled=false;return}frame++;show()})})
  }else text(sh,'每年有 112 天，明年春天來看第一部回顧。')
  if(ending(d)>=0)text(sh,endings[ending(d)],'say')
  for(const [day,k,...v] of d.votes.slice().reverse())text(sh,'第 '+day+' 天 · 提案「'+industries[k]+'」，最終通過「'+industries[winner(v,k)]+'」。')
  for(const [i,v] of d.memory.entries())if(v)text(sh,'第 '+v+' 天 · '+T.people[i].name+life[i]+'。')
 }
 const open=(tab=0)=>Sheet.open({id:'chronicle',title:'回聲港年誌',tabs:['街坊','第十三座燈塔','村民大會','歲時祭','紀念館'],tab,paint:sh=>[neighbours,tale,council,fair,museum][sh.tab](sh)})

 return {start,valid,wake,act,life,profile,guest,birthday,story,ending,ballot,pattern,points,draw,open}
})()
if(typeof module!=='undefined')module.exports=Chronicle
